-- =====================================================================
-- Tu Gym Bro: SaaS multi-gimnasio (PostgreSQL 15+, Aurora/RDS sa-east-1)
-- Aislamiento por gimnasio: columna gimnasio_id + Row-Level Security
-- =====================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    CREATE ROLE app_user NOLOGIN NOBYPASSRLS;
  END IF;
END $$;

-- Contexto por transacción: set_config('app.gimnasio_id', ..., true) y app.usuario_id
CREATE OR REPLACE FUNCTION app_gimnasio_id() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT NULLIF(current_setting('app.gimnasio_id', true), '')::uuid $$;
CREATE OR REPLACE FUNCTION app_usuario_id() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT NULLIF(current_setting('app.usuario_id', true), '')::uuid $$;

-- 1. Plataforma: planes SaaS y gimnasios (tenants) ---------------------
CREATE TABLE planes_saas (
  id smallserial PRIMARY KEY, codigo text UNIQUE NOT NULL, nombre text NOT NULL,
  precio_mensual numeric(10,2) NOT NULL, max_usuarios int NOT NULL, max_socios int NOT NULL,
  max_almacenamiento_gb int NOT NULL
);
CREATE TABLE gimnasios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL, ruc varchar(11) UNIQUE, logo_s3_key text, color_primario varchar(7) DEFAULT '#0077C8',
  aforo_maximo int, plan_saas_id smallint REFERENCES planes_saas(id),
  estado text NOT NULL DEFAULT 'prueba' CHECK (estado IN ('prueba','activa','morosa','suspendida','cancelada')),
  prueba_hasta date, creado_en timestamptz NOT NULL DEFAULT now()
);

-- 2. Usuarios (login ÚNICO) y membresías de personal -------------------
CREATE TABLE usuarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), cognito_sub text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL, nombres text NOT NULL, apellidos text NOT NULL,
  activo boolean NOT NULL DEFAULT true, creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE TYPE rol_gimnasio AS ENUM ('admin','entrenador','recepcion');
CREATE TABLE personal (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id) ON DELETE CASCADE,
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  rol rol_gimnasio NOT NULL, especialidad text, activo boolean NOT NULL DEFAULT true,
  disponible boolean NOT NULL DEFAULT false,            -- "entrenador activo" del turno
  UNIQUE (gimnasio_id, usuario_id)
);

-- 3. Socios, planes de membresía y pagos ------------------------------
CREATE TABLE socios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  nro_socio text NOT NULL, tipo_documento text NOT NULL DEFAULT 'DNI' CHECK (tipo_documento IN ('DNI','CE','PASAPORTE','OTRO')),
  nro_documento text NOT NULL, nombres text NOT NULL, apellidos text NOT NULL,
  fecha_nacimiento date NOT NULL, sexo text CHECK (sexo IN ('M','F','O')),
  telefono text, email text, objetivo text, qr_token text UNIQUE,   -- para control de acceso
  consentimiento_datos_en timestamptz,                               -- Ley 29733
  estado text NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo','inactivo')), baja_en timestamptz,
  creado_por uuid REFERENCES usuarios(id), creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gimnasio_id, tipo_documento, nro_documento), UNIQUE (gimnasio_id, nro_socio)
);
CREATE INDEX socios_busqueda_idx ON socios USING gin ((nombres || ' ' || apellidos) gin_trgm_ops);

CREATE TABLE planes_membresia (                    -- los define cada gimnasio
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  nombre text NOT NULL, dias int NOT NULL CHECK (dias >= 0), precio numeric(10,2) NOT NULL, activo boolean NOT NULL DEFAULT true
);
CREATE TABLE membresias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES planes_membresia(id),
  inicio date NOT NULL, vence date NOT NULL, creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX membresias_socio_idx ON membresias (socio_id, vence DESC);
CREATE TABLE promociones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  nombre text NOT NULL, tipo text NOT NULL CHECK (tipo IN ('porcentaje','monto')),
  valor numeric(10,2) NOT NULL CHECK (valor > 0), desde date NOT NULL, hasta date NOT NULL CHECK (hasta >= desde),
  aplica_a text NOT NULL DEFAULT 'nuevos' CHECK (aplica_a IN ('nuevos','todos')),
  activa boolean NOT NULL DEFAULT true, creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE promocion_planes (                      -- sin filas = aplica a todos los planes
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  promocion_id uuid NOT NULL REFERENCES promociones(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES planes_membresia(id),
  PRIMARY KEY (promocion_id, plan_id)
);
CREATE TABLE pagos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id),
  membresia_id uuid REFERENCES membresias(id),
  monto numeric(10,2) NOT NULL,                  -- cobrado (con IGV incluido)
  precio_lista numeric(10,2), descuento numeric(10,2) NOT NULL DEFAULT 0, promocion_id uuid REFERENCES promociones(id), promocion_nombre text,
  metodo text NOT NULL CHECK (metodo IN ('efectivo','yape_plin','tarjeta','transferencia')),
  comprobante_tipo text, comprobante_nro text,                         -- boleta/factura electrónica (SUNAT)
  registrado_por uuid REFERENCES usuarios(id), pagado_en timestamptz NOT NULL DEFAULT now()
);

-- 4. Salud, ingresos (control de acceso y cola), evaluaciones ---------
CREATE TABLE alertas_salud (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('lesion','enfermedad_cronica','medicacion','restriccion','otro')),
  descripcion text NOT NULL, severidad text NOT NULL DEFAULT 'alta' CHECK (severidad IN ('baja','media','alta','critica')),
  activa boolean NOT NULL DEFAULT true, creada_por uuid REFERENCES usuarios(id), creada_en timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ingresos (                             -- check-in / check-out y cola con entrenador
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id),
  entrenador_id uuid REFERENCES usuarios(id),       -- NULL = entrenamiento libre
  turno int NOT NULL, estado text NOT NULL DEFAULT 'espera' CHECK (estado IN ('espera','atendiendo','atendido')),
  nota text, entrada timestamptz NOT NULL DEFAULT now(), salida timestamptz
);
CREATE INDEX ingresos_dia_idx ON ingresos (gimnasio_id, entrada DESC);

CREATE TABLE evaluaciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id),
  entrenador_id uuid NOT NULL REFERENCES usuarios(id),
  motivo text NOT NULL, objetivo text, antecedentes_salud text,
  medidas jsonb,                                    -- {peso, talla, grasa, fc, pa_sis, pa_dia, cintura, cadera, pecho, brazo, muslo}
  observaciones text, proxima_evaluacion date,
  estado text NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador','guardada','anulada')),
  fecha timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX evaluaciones_socio_idx ON evaluaciones (socio_id, fecha DESC);

CREATE TABLE ejercicios (                           -- catálogo (gimnasio_id NULL = catálogo global)
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), gimnasio_id uuid REFERENCES gimnasios(id),
  nombre text NOT NULL, grupo_muscular text, video_url text
);
CREATE TABLE rutinas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id), evaluacion_id uuid REFERENCES evaluaciones(id),
  entrenador_id uuid NOT NULL REFERENCES usuarios(id),
  nombre text NOT NULL, objetivo text, observaciones text, dias_semana smallint, nivel text, semanas smallint,
  asignada_en date NOT NULL DEFAULT current_date, vigente_hasta date NOT NULL, pdf_s3_key text
);
CREATE TABLE rutina_ejercicios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  rutina_id uuid NOT NULL REFERENCES rutinas(id) ON DELETE CASCADE,
  ejercicio_id uuid REFERENCES ejercicios(id), ejercicio_texto text NOT NULL,       -- catálogo o texto libre
  dia smallint NOT NULL DEFAULT 1, dia_nombre text, dia_foco text, orden smallint NOT NULL,
  series text NOT NULL, repeticiones text NOT NULL, carga text, descanso_seg smallint, nota text
);

-- 5. Fotos de progreso (archivos en S3, solo metadatos) ---------------
CREATE TABLE archivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  socio_id uuid NOT NULL REFERENCES socios(id), evaluacion_id uuid REFERENCES evaluaciones(id),
  categoria text NOT NULL CHECK (categoria IN ('foto_progreso','examen_medico','otro')),
  titulo text NOT NULL, formato text NOT NULL,
  s3_key text NOT NULL,                              -- gimnasios/{gimnasio_id}/socios/{id}/...
  tamano_bytes bigint NOT NULL, sha256 text NOT NULL,
  subido_por uuid REFERENCES usuarios(id), subido_en timestamptz NOT NULL DEFAULT now()
);

-- 6. Auditoría (solo inserción) ---------------------------------------
CREATE TABLE auditoria (
  id bigserial PRIMARY KEY, gimnasio_id uuid, usuario_id uuid,
  accion text NOT NULL CHECK (accion IN ('crear','editar','eliminar','ver','exportar','login','logout')),
  entidad text NOT NULL, entidad_id uuid, socio_id uuid, detalle jsonb, ip inet, user_agent text,
  ocurrio_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auditoria_gym_fecha_idx ON auditoria (gimnasio_id, ocurrio_en DESC);

CREATE OR REPLACE FUNCTION fn_auditar() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE v jsonb := to_jsonb(COALESCE(NEW, OLD));
BEGIN
  INSERT INTO auditoria (gimnasio_id, usuario_id, accion, entidad, entidad_id, socio_id, detalle)
  VALUES ((v->>'gimnasio_id')::uuid, app_usuario_id(),
    CASE TG_OP WHEN 'INSERT' THEN 'crear' WHEN 'UPDATE' THEN 'editar' ELSE 'eliminar' END,
    TG_TABLE_NAME, (v->>'id')::uuid,
    COALESCE((v->>'socio_id')::uuid, CASE WHEN TG_TABLE_NAME = 'socios' THEN (v->>'id')::uuid END),
    CASE TG_OP WHEN 'UPDATE' THEN jsonb_build_object('antes', to_jsonb(OLD), 'despues', to_jsonb(NEW))
               WHEN 'INSERT' THEN jsonb_build_object('despues', to_jsonb(NEW))
               ELSE jsonb_build_object('antes', to_jsonb(OLD)) END);
  RETURN COALESCE(NEW, OLD);
END $$;

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['socios','membresias','pagos','alertas_salud','ingresos','evaluaciones','rutinas','rutina_ejercicios','archivos'] LOOP
    EXECUTE format('CREATE TRIGGER trg_auditar_%1$s AFTER INSERT OR UPDATE OR DELETE ON %1$s FOR EACH ROW EXECUTE FUNCTION fn_auditar()', t);
  END LOOP;
END $$;

-- 7. Row-Level Security ------------------------------------------------
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['personal','socios','planes_membresia','promociones','promocion_planes','membresias','pagos','alertas_salud','ingresos','evaluaciones','rutinas','rutina_ejercicios','archivos'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format($p$CREATE POLICY aislamiento_gimnasio ON %I USING (gimnasio_id = app_gimnasio_id()) WITH CHECK (gimnasio_id = app_gimnasio_id())$p$, t);
  END LOOP;
END $$;
-- Catálogo de ejercicios: global (NULL) o propio del gimnasio
ALTER TABLE ejercicios ENABLE ROW LEVEL SECURITY; ALTER TABLE ejercicios FORCE ROW LEVEL SECURITY;
CREATE POLICY ejercicios_lectura ON ejercicios FOR SELECT USING (gimnasio_id IS NULL OR gimnasio_id = app_gimnasio_id());
CREATE POLICY ejercicios_escritura ON ejercicios FOR ALL USING (gimnasio_id = app_gimnasio_id()) WITH CHECK (gimnasio_id = app_gimnasio_id());
-- Auditoría: cada gimnasio solo LEE la suya; nadie edita ni borra
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY; ALTER TABLE auditoria FORCE ROW LEVEL SECURITY;
CREATE POLICY auditoria_lectura ON auditoria FOR SELECT USING (gimnasio_id = app_gimnasio_id());
CREATE POLICY auditoria_insercion ON auditoria FOR INSERT WITH CHECK (gimnasio_id = app_gimnasio_id());

-- 8. Privilegios -------------------------------------------------------
GRANT SELECT, INSERT, UPDATE, DELETE ON personal, socios, planes_membresia, promociones, promocion_planes, membresias, pagos, alertas_salud, ingresos,
  evaluaciones, ejercicios, rutinas, rutina_ejercicios, archivos TO app_user;
GRANT SELECT ON gimnasios, planes_saas, usuarios TO app_user;
GRANT SELECT, INSERT ON auditoria TO app_user;
GRANT USAGE ON SEQUENCE auditoria_id_seq TO app_user;

INSERT INTO planes_saas (codigo, nombre, precio_mensual, max_usuarios, max_socios, max_almacenamiento_gb) VALUES
  ('basico','Básico',0,5,300,10), ('profesional','Profesional',0,15,1500,50), ('premium','Premium',0,60,10000,300); -- precios: por definir

-- 9. Plataforma (superadministrador) -----------------------------------
-- El superadministrador usa un rol de base de datos propio que SOLO ve tablas de plataforma y la
-- vista de uso agregada. No tiene permisos sobre socios, salud, evaluaciones, rutinas ni archivos.
ALTER TABLE gimnasios
  ADD COLUMN IF NOT EXISTS ciudad text, ADD COLUMN IF NOT EXISTS contacto_email text, ADD COLUMN IF NOT EXISTS proximo_cobro date;
CREATE TABLE pagos_plataforma (                       -- cobros de la suscripción de cada gimnasio
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  plan_saas_id smallint NOT NULL REFERENCES planes_saas(id), monto numeric(10,2) NOT NULL,
  periodo_desde date NOT NULL, periodo_hasta date NOT NULL,
  comprobante_nro text, pagado_en timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE accesos_soporte (                        -- acceso temporal autorizado por el gimnasio (nunca por defecto)
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), gimnasio_id uuid NOT NULL REFERENCES gimnasios(id),
  superadmin_id uuid NOT NULL REFERENCES usuarios(id), motivo text NOT NULL,
  autorizado_por uuid NOT NULL REFERENCES usuarios(id), inicio timestamptz NOT NULL DEFAULT now(), expira timestamptz NOT NULL,
  CHECK (expira <= inicio + interval '24 hours')
);
-- Solo cifras: cuántos socios, usuarios y GB usa cada gimnasio (sin ningún dato personal).
CREATE VIEW uso_por_gimnasio AS
  SELECT g.id AS gimnasio_id,
         (SELECT count(*) FROM socios s WHERE s.gimnasio_id = g.id AND s.estado = 'activo')   AS socios_activos,
         (SELECT count(*) FROM personal p WHERE p.gimnasio_id = g.id AND p.activo)             AS usuarios,
         COALESCE((SELECT sum(a.tamano_bytes) FROM archivos a WHERE a.gimnasio_id = g.id), 0) AS bytes_usados
  FROM gimnasios g;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'platform_admin') THEN CREATE ROLE platform_admin NOLOGIN NOBYPASSRLS; END IF;
END $$;
GRANT SELECT, INSERT, UPDATE ON gimnasios, planes_saas, pagos_plataforma TO platform_admin;
GRANT SELECT, INSERT ON accesos_soporte TO platform_admin;
GRANT SELECT ON uso_por_gimnasio TO platform_admin;
