// Datos de ejemplo. Se reemplazan por la API/BD en la Fase 1b.
import type { Entrenador, Evaluacion, FilaRutina, Foto, Pago, Perfil, Plan, Promocion, Rol, Rutina, Socio } from "./types";
import { hoyISO, sumarDias } from "./format";

const d = (n: number) => sumarDias(hoyISO(), n);

// Login único: antes de ingresar no se sabe a qué gimnasio pertenece el usuario.
export const plataforma = { nombre: "Tu Gym Bro" };
export const gimnasio = { nombre: "Life Fitness Gym", tipo: "Gimnasio" };

export const usuarios: Record<Rol, Perfil> = {
  superadmin: { id: "u99", nombre: "Equipo Tu Gym Bro", rol: "superadmin", detalle: "Plataforma" },
  admin: { id: "u0", nombre: "Marcos Villanueva", rol: "admin", detalle: "Administración" },
  entrenador: { id: "u1", nombre: "Carlos Ramírez", rol: "entrenador", detalle: "Fuerza y acondicionamiento" },
  recepcion: { id: "u3", nombre: "Ana Rojas", rol: "recepcion", detalle: "Atención y cobros" },
};

export const planes: Plan[] = [
  { id: "diario", nombre: "Pase diario", dias: 0, precio: 15, activo: true },
  { id: "mensual", nombre: "Mensual", dias: 30, precio: 120, activo: true },
  { id: "trimestral", nombre: "Trimestral", dias: 90, precio: 300, activo: true },
  { id: "semestral", nombre: "Semestral", dias: 180, precio: 540, activo: true },
  { id: "anual", nombre: "Anual", dias: 365, precio: 960, activo: true },
];

export const promociones: Promocion[] = [
  { id: "pr1", nombre: "Trimestral a mitad de precio (lanzamiento)", planIds: ["trimestral"], tipo: "porcentaje", valor: 50, desde: d(-5), hasta: d(25), aplicaA: "nuevos", activa: true },
  { id: "pr2", nombre: "Renueva y ahorra 10 %", planIds: [], tipo: "porcentaje", valor: 10, desde: d(-30), hasta: d(60), aplicaA: "todos", activa: true },
];

// Historial de cobros de ejemplo (últimos 30 días) para que Finanzas no aparezca vacío.
const metodosSeed = ["Yape / Plin", "Efectivo", "Yape / Plin", "Tarjeta", "Efectivo", "Transferencia"];
const planesSeed = [1, 1, 2, 1, 4, 1, 3, 0, 1, 2];
export const pagos: Pago[] = Array.from({ length: 36 }, (_, i) => {
  const plan = planes[planesSeed[i % 10]];
  const conPromo = i % 7 === 3;
  const descuento = conPromo ? Math.round(plan.precio * 0.1 * 100) / 100 : 0;
  return {
    id: `pg-seed-${i}`, socioId: ["demo", "s2", "s3", "s4", "s5"][i % 5], planId: plan.id, listaPrecio: plan.precio, descuento,
    promocion: conPromo ? "Renueva y ahorra 10 %" : undefined, monto: plan.precio - descuento, metodo: metodosSeed[i % 6], fecha: d(-((i * 7) % 30)),
  };
});

export const entrenadores: Entrenador[] = [
  { id: "libre", nombre: "Entrenamiento libre", especialidad: "Sin entrenador asignado", activo: true, fijo: true },
  { id: "u1", nombre: "Carlos Ramírez", especialidad: "Fuerza y acondicionamiento", activo: true },
  { id: "u4", nombre: "Lucía Mendoza", especialidad: "Funcional y cardio", activo: true },
  { id: "u5", nombre: "Diego Espinoza", especialidad: "Crossfit", activo: false },
];

export const socios: Socio[] = [
  { id: "demo", nombres: "Juan", apellidos: "Pérez García", tipoDocumento: "DNI", nroDocumento: "48293102", fechaNacimiento: "1984-03-12",
    telefono: "+51 987 654 321", objetivo: "Hipertrofia", estado: "activo", ultimaVisita: d(-2),
    membresia: { planId: "mensual", inicio: d(-10), vence: d(20) },
    alertas: [{ id: "a1", descripcion: "Lesión de rodilla izquierda: evitar sentadilla profunda", severidad: "alta" }] },
  { id: "s2", nombres: "María", apellidos: "Quispe Huamán", tipoDocumento: "DNI", nroDocumento: "41238765", fechaNacimiento: "1991-07-22",
    telefono: "+51 955 112 233", objetivo: "Pérdida de grasa", estado: "activo", membresia: { planId: "trimestral", inicio: d(-87), vence: d(3) }, alertas: [] },
  { id: "s3", nombres: "Luis", apellidos: "Torres Ríos", tipoDocumento: "DNI", nroDocumento: "70215543", fechaNacimiento: "2002-11-05",
    telefono: "+51 944 556 120", objetivo: "Rendimiento deportivo", estado: "activo", membresia: { planId: "mensual", inicio: d(-35), vence: d(-5) }, alertas: [] },
  { id: "s4", nombres: "Carmen", apellidos: "Salas Vega", tipoDocumento: "DNI", nroDocumento: "09876123", fechaNacimiento: "1958-02-14",
    telefono: "+51 933 780 411", objetivo: "Movilidad y salud", estado: "activo", membresia: { planId: "anual", inicio: d(-165), vence: d(200) },
    alertas: [{ id: "a2", descripcion: "Hipertensión controlada: monitorear esfuerzo", severidad: "media" }] },
  { id: "s5", nombres: "Pedro", apellidos: "Rojas León", tipoDocumento: "DNI", nroDocumento: "45120987", fechaNacimiento: "1979-09-30",
    telefono: "+51 922 334 765", objetivo: "Fuerza", estado: "activo", membresia: { planId: "semestral", inicio: d(-90), vence: d(90) }, alertas: [] },
];

// Historial del socio de demostración
export const evaluaciones: Evaluacion[] = [
  { id: "e1", fecha: "2026-11-20", titulo: "Evaluación mensual", entrenador: "Carlos Ramírez",
    resumen: "Peso 82,4 kg (−1,2 kg) y 21 % de grasa. Mejora de fuerza en press de banca. Se mantiene la restricción de sentadilla profunda por la rodilla." },
  { id: "e2", fecha: "2026-10-20", titulo: "Evaluación inicial", entrenador: "Lucía Mendoza",
    resumen: "Peso 83,6 kg, IMC 26,1. Objetivo: hipertrofia, 4 días por semana. Lesión previa de rodilla izquierda sin dolor actual." },
];
const f = (ejercicio: string, series: string, reps: string, carga = "", descanso = "60", nota = ""): FilaRutina => ({ ejercicio, series, reps, carga, descanso, nota });
export const rutinas: Rutina[] = [
  { id: "r1", socioId: "demo", nombre: "Hipertrofia - Torso/Pierna (4 días)", objetivo: "Hipertrofia", nivel: "Intermedio", semanas: 8,
    asignada: "2026-11-20", vigenteHasta: "2099-12-31", entrenador: "Carlos Ramírez",
    observaciones: "Evitar sentadilla profunda por la rodilla izquierda: usar prensa hasta 90 grados. Calentar 10 minutos antes de cada sesión.",
    dias: [
      { nombre: "Día 1", foco: "Torso A (empuje)", filas: [f("Press de banca", "4", "8", "40", "90"), f("Press militar", "3", "10", "20", "90"), f("Extensión de tríceps", "3", "12", "15", "60"), f("Plancha frontal", "3", "40 s", "", "45")] },
      { nombre: "Día 2", foco: "Pierna A", filas: [f("Prensa de piernas (hasta 90°)", "4", "10", "80", "90", "Sin bloquear rodillas"), f("Peso muerto rumano", "3", "10", "40", "90"), f("Hip thrust", "3", "12", "50", "60")] },
      { nombre: "Día 3", foco: "Torso B (tirón)", filas: [f("Jalón al pecho", "4", "10", "45", "75"), f("Remo con barra", "3", "10", "35", "90"), f("Curl de bíceps", "3", "12", "12", "60")] },
      { nombre: "Día 4", foco: "Pierna B", filas: [f("Sentadilla goblet", "3", "10", "16", "75", "Profundidad media"), f("Zancadas caminando", "3", "10", "10", "75", "Solo si no hay dolor"), f("Bicicleta estática (cardio)", "1", "15 min", "", "0")] },
    ] },
  { id: "r2", socioId: "demo", nombre: "Adaptación anatómica (3 días)", objetivo: "Hipertrofia", nivel: "Principiante", semanas: 4,
    asignada: "2026-10-20", vigenteHasta: "2026-11-19", entrenador: "Lucía Mendoza",
    dias: [{ nombre: "Día 1", foco: "Cuerpo completo", filas: [f("Sentadilla goblet", "2", "12", "10"), f("Press de banca", "2", "12", "20"), f("Remo con barra", "2", "12", "20"), f("Plancha frontal", "2", "30 s", "", "45")] }] },
];
export const fotos: Foto[] = [
  { id: "f1", titulo: "Frontal · Actual", fecha: "2026-11-20" },
  { id: "f2", titulo: "Frontal · Inicio", fecha: "2026-10-20" },
];
