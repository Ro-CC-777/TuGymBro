# Tu Gym Bro: Sistema integral de gestión de gimnasios en la nube

SaaS multi-gimnasio por suscripción mensual. Adaptación del proyecto clínico (misma arquitectura).

## Qué cambió respecto a la clínica

| Clínica | Gimnasio |
|---|---|
| Clínica (tenant) | Gimnasio (tenant) |
| Médico / Enfermería / Recepción | **Administrador / Entrenador / Recepción** |
| Paciente | **Socio**, con membresía (plan, vencimiento) |
| Alertas médicas (alergias) | Alertas de salud (lesiones, condiciones) **+ estado de membresía** |
| Cola de pacientes por médico activo | **Control de acceso**: ingreso a sala, cola por entrenador activo o "entrenamiento libre" |
| Historia clínica (CIE-10) | **Evaluación física** (medidas, IMC) y **rutina** (ejercicios, series y repeticiones) |
| Recetas PDF | Rutinas PDF |
| Radiografías | Fotos de progreso |
| Registro de pacientes | Registro de socios **con plan y cobro**, y renovaciones |
| (no existía) | Pagos, aforo y KPI del día (administrador) |

## Marca y colores (Life Fitness Gym)
- Logo: `web/public/logo-banner.png` (recorte del logo original) y `web/app/icon.png` (ícono de la pestaña).
- Paleta en `web/tailwind.config.ts`: `brand-navy #023047`, `brand-teal #219ebc`, `brand-sky #8ecae6`, `brand-amber #ffb703`, `brand-orange #fb8500`, y `brand-ink #102d4b` (fondo exacto del logo).
- Uso: botones principales en ámbar con texto azul marino (alto contraste); azul marino para textos y enlaces; turquesa para bordes, foco e indicadores; celeste para fondos suaves y estados "vigente"; naranja para el hover y el indicador del menú. El granate se conserva solo para alertas críticas (lesiones, membresía vencida).
- En producción cada gimnasio sube su logo (`gimnasios.logo_s3_key`) y su color.

## Gestión de socios y configuración
- **Alertas de salud:** se añaden y quitan desde la ficha (Entrenador y Administrador), con alertas frecuentes de un clic. Siempre se ven en la barra fija: granate si es alta o crítica, ámbar si es media.
- **Editar y dar de baja:** desde la ficha (Recepción y Administrador). Una baja bloquea el ingreso, conserva el historial y se puede reactivar. Los socios de baja se ocultan de las listas por defecto.
- **Planes y promociones (solo Administrador, menú izquierdo):** crea y edita planes, y promociones (porcentaje o monto fijo, por plan o para todos, con fechas, para socios nuevos o también renovaciones). Al registrar o renovar, Recepción elige la promoción y ve el total a cobrar; el pago guarda el precio de lista, el descuento y el nombre de la promoción.
- **Finanzas (solo Administrador):** ingresos, ventas, ticket promedio y descuentos por período; ingresos por día, por método de pago y por plan; membresías por renovar con el dinero en juego; movimientos con exportación a CSV. Los precios incluyen IGV (18 %).
- **Números:** pesos, medidas, precios y duraciones no aceptan negativos (ni con la rueda del mouse).
- Guion de demostración y preguntas de feedback: `DEMO.md`.

## Panel de plataforma (superadministrador)
- Entrada: acceso rápido del login, "Entrar como equipo Tu Gym Bro". Solo ve su panel `/plataforma`.
- **Gimnasios:** resumen (activos, en prueba, con problemas, MRR de la plataforma), lista "Requiere atención" (pagos vencidos, pruebas por terminar, planes al límite), y tabla con plan, estado, cobro y uso de socios, usuarios y GB. Acciones: cambiar plan, registrar pago, suspender y reactivar. Alta de gimnasio con 14 días de prueba.
- **Planes de plataforma:** precios y límites de lo que vendes.
- Si suspendes "Life Fitness Gym", sus usuarios ven el aviso de cuenta suspendida (en producción el sistema pasa a solo lectura).
- **Privacidad:** el superadministrador no ve socios, salud ni fotos, solo cifras. En la base de datos usa un rol propio (`platform_admin`) sin permisos sobre las tablas del gimnasio. El soporte con acceso temporal requiere autorización del gimnasio y queda registrado (`accesos_soporte`).

## Rutinas en PDF
- `/rutinas/nueva`: cuadro editable tipo Excel por día (ejercicio, series, reps, carga, descanso, notas). Enter baja de fila, se puede pegar desde Excel, y se pueden añadir, duplicar y quitar días.
- Descarga un PDF horizontal A4 con el logo, datos del socio, un cuadro por día y columnas "Sem 1 a 4" vacías para anotar el progreso (`web/lib/pdf-rutina.ts`).
- Se llega desde la ficha del socio ("Nueva rutina") o desde el menú Rutinas. Solo Entrenador y Administrador.

## Reglas de negocio ya implementadas (demo)
- No se permite el ingreso con membresía vencida o sin plan; si vence en 7 días o menos, se avisa.
- Renovar extiende desde el vencimiento si la membresía sigue vigente; si no, desde hoy.
- Recepción no ve evaluaciones ni alertas de salud (Ley 29733), solo la membresía.
- El entrenador finaliza la sesión al guardar la evaluación y el socio sale de su cola.
- El pase diario vence el mismo día.

## Arquitectura (igual que la clínica)
Amazon Cognito (login único + MFA) · Aurora PostgreSQL con RLS por gimnasio · S3 cifrado con URLs firmadas ·
CloudFront + WAF · Next.js en App Runner/ECS · CloudTrail + CloudWatch. Región `sa-east-1`.

## Normativa (Perú)
- **Ley N.º 29733**: sigue aplicando. Los datos de salud y las fotos corporales son datos sensibles; requiere consentimiento explícito, banco de datos inscrito y el gimnasio como titular (tú, encargado del tratamiento).
- **NTS N.º 139-MINSA**: **ya no aplica** (no es historia clínica).
- **SUNAT**: boletas y facturas electrónicas por cada cobro (se integra con un proveedor OSE/PSE).

## Ejecutar la web
```bash
cd web
npm install
npm run dev     # http://localhost:3000
```
Usa el **acceso rápido** del login. Menú de usuario → "Restablecer datos de demo" limpia lo guardado en el navegador.
Nombres de plataforma y gimnasio: `lib/mock-data.ts` (`plataforma`, `gimnasio`).

## Hoja de ruta
| Fase | Contenido | Estado |
|---|---|---|
| 0 | Modelo de datos (`db/001_schema.sql`) | Listo |
| 1a | Web: login, control de acceso, registro y cobro, ficha, evaluación | Listo (demo con datos locales) |
| 1b | Login real con Cognito, multi-gimnasio, RBAC en servidor | Pendiente |
| 1c | API + BD, guardado real, subida de fotos a S3, auditoría visible | Pendiente |
| 2 | Pasarela de pago y cobro recurrente, boletas SUNAT, panel super-admin | Pendiente |
| 3 | QR/torniquete, reserva de clases, app del socio, rutinas en PDF, reportes | Pendiente |
