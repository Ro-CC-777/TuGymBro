"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { entrenadores as seedEntrenadores, pagos as seedPagos, planes as seedPlanes, promociones as seedPromos, rutinas as seedRutinas, socios as seedSocios } from "./mock-data";
import { precioFinal, promosAplicables } from "./promos";
import { diasPara, estadoMembresia, fecha, hoyISO, sumarDias } from "./format";
import type { Alerta, Entrenador, Ingreso, Pago, Plan, Promocion, Rutina, Socio } from "./types";

// DEMO: estado en el navegador (localStorage). Fase 1c: se reemplaza por la API + base de datos.
type Datos = { socios: Socio[]; entrenadores: Entrenador[]; ingresos: Ingreso[]; pagos: Pago[]; rutinas: Rutina[]; planes: Plan[]; promociones: Promocion[]; ticket: number };
export type Resultado<T> = ({ ok: true } & T) | { ok: false; error: string };
export type DatosSocio = Pick<Socio, "tipoDocumento" | "nroDocumento" | "nombres" | "apellidos" | "fechaNacimiento" | "telefono" | "objetivo"> & { sexo?: "M" | "F" | "O" };
export type NuevoSocio = DatosSocio;
export type DatosPlan = { id?: string; nombre: string; dias: number; precio: number };
export type DatosPromo = Omit<Promocion, "id" | "activa">;

type Ctx = Datos & {
  listo: boolean;
  registrarSocio: (x: NuevoSocio, pago?: { planId: string; metodo: string; promocionId?: string }) => Resultado<{ socio: Socio }>;
  actualizarSocio: (id: string, x: DatosSocio) => Resultado<{ socio: Socio }>;
  cambiarEstadoSocio: (id: string, estado: Socio["estado"]) => void;
  agregarAlerta: (socioId: string, descripcion: string, severidad: Alerta["severidad"]) => void;
  quitarAlerta: (socioId: string, alertaId: string) => void;
  renovar: (socioId: string, planId: string, metodo: string, promocionId?: string) => Resultado<{ socio: Socio }>;
  registrarIngreso: (x: { socioId: string; entrenadorId: string; nota?: string }) => Resultado<{ ingreso: Ingreso; aviso?: string }>;
  setEstado: (id: string, estado: Ingreso["estado"]) => void;
  quitar: (id: string) => void;
  toggleEntrenador: (id: string) => void;
  finalizarSesion: (socioId: string, entrenadorId: string) => void;
  guardarRutina: (x: Omit<Rutina, "id">) => Rutina;
  guardarPlan: (x: DatosPlan) => Resultado<{ plan: Plan }>;
  togglePlan: (id: string) => void;
  guardarPromocion: (x: DatosPromo) => Resultado<{ promo: Promocion }>;
  togglePromocion: (id: string) => void;
  reiniciar: () => void;
};

const KEY = "gym-demo-v4";
const Contexto = createContext<Ctx | null>(null);
const esHoy = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
const inicial = (): Datos => ({ socios: seedSocios, entrenadores: seedEntrenadores, ingresos: [], pagos: seedPagos, rutinas: seedRutinas, planes: seedPlanes, promociones: seedPromos, ticket: 0 });
// Valida que la promoción elegida siga vigente y aplique a ese plan.
function resolverPromo(d: Datos, planId: string, promocionId: string | undefined, esNuevo: boolean): Resultado<{ promo?: Promocion }> {
  if (!promocionId) return { ok: true, promo: undefined };
  const p = d.promociones.find((x) => x.id === promocionId);
  if (!p || promosAplicables([p], planId, esNuevo).length === 0) return { ok: false, error: "La promoción elegida no aplica a este plan o ya no está vigente." };
  return { ok: true, promo: p };
}
const slug = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "plan";

// Aplica un plan: si la membresía sigue vigente, la extiende desde su vencimiento.
function aplicarPlan(d: Datos, socioId: string, planId: string, metodo: string, promo?: Promocion): Datos {
  const plan = d.planes.find((p) => p.id === planId)!;
  const s = d.socios.find((x) => x.id === socioId)!;
  const hoy = hoyISO();
  const vigenteAun = !!s.membresia && s.membresia.vence >= hoy;
  const base = vigenteAun ? s.membresia!.vence : hoy;
  const membresia = { planId, inicio: vigenteAun ? s.membresia!.inicio : hoy, vence: sumarDias(base, plan.dias) };
  const monto = precioFinal(plan.precio, promo);
  const pago: Pago = { id: `pg-${Date.now().toString(36)}`, socioId, planId, monto, metodo, fecha: hoy, listaPrecio: plan.precio, descuento: Math.round((plan.precio - monto) * 100) / 100, promocion: promo?.nombre };
  return { ...d, socios: d.socios.map((x) => (x.id === socioId ? { ...x, membresia } : x)), pagos: [...d.pagos, pago] };
}

export function GymProvider({ children }: { children: React.ReactNode }) {
  const [datos, setDatos] = useState<Datos>(inicial);
  const [listo, setListo] = useState(false);
  const ref = useRef(datos);
  const poner = (d: Datos) => { ref.current = d; setDatos(d); };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const g = JSON.parse(raw) as Datos;
        const ingresos = g.ingresos.filter((i) => esHoy(i.llegada)); // los ingresos son del día
        poner({ ...g, ingresos, rutinas: g.rutinas ?? seedRutinas, planes: g.planes ?? seedPlanes, promociones: g.promociones ?? seedPromos, pagos: g.pagos ?? seedPagos, ticket: ingresos.length ? g.ticket : 0 });
      }
    } catch { /* datos corruptos: se usa la semilla */ }
    setListo(true);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try { localStorage.setItem(KEY, JSON.stringify(datos)); } catch { /* sin almacenamiento */ }
  }, [datos, listo]);

  const duplicado = (d: Datos, x: DatosSocio, idPropio?: string) =>
    d.socios.some((s) => s.id !== idPropio && s.tipoDocumento === x.tipoDocumento && s.nroDocumento === x.nroDocumento);

  const valor: Ctx = {
    ...datos,
    listo,
    registrarSocio(x, pago) {
      let d = ref.current;
      if (duplicado(d, x)) return { ok: false, error: "Ya existe un socio registrado con ese documento." };
      const socio: Socio = { ...x, id: `s-${Date.now().toString(36)}`, estado: "activo", alertas: [], registradoEn: new Date().toISOString() };
      let promo: Promocion | undefined;
      if (pago) {
        const plan = d.planes.find((p) => p.id === pago.planId);
        if (!plan || !plan.activo) return { ok: false, error: "El plan elegido no está disponible." };
        const pr = resolverPromo(d, pago.planId, pago.promocionId, true);
        if (!pr.ok) return pr;
        promo = pr.promo;
      }
      d = { ...d, socios: [socio, ...d.socios] };
      if (pago) d = aplicarPlan(d, socio.id, pago.planId, pago.metodo, promo);
      poner(d);
      return { ok: true, socio: d.socios.find((s) => s.id === socio.id)! };
    },
    actualizarSocio(id, x) {
      const d = ref.current;
      const s = d.socios.find((y) => y.id === id);
      if (!s) return { ok: false, error: "Socio no encontrado." };
      if (duplicado(d, x, id)) return { ok: false, error: "Ya existe otro socio con ese documento." };
      const socio: Socio = { ...s, ...x, sexo: x.sexo ?? s.sexo };
      poner({ ...d, socios: d.socios.map((y) => (y.id === id ? socio : y)) });
      return { ok: true, socio };
    },
    cambiarEstadoSocio(id, estado) {
      const d = ref.current;
      poner({
        ...d,
        socios: d.socios.map((s) => (s.id === id ? { ...s, estado } : s)),
        // Una baja libera su lugar en sala o en cola.
        ingresos: estado === "inactivo" ? d.ingresos.map((i) => (i.socioId === id && i.estado !== "atendido" ? { ...i, estado: "atendido" } : i)) : d.ingresos,
      });
    },
    agregarAlerta(socioId, descripcion, severidad) {
      const d = ref.current;
      const alerta: Alerta = { id: `a-${Date.now().toString(36)}`, descripcion: descripcion.trim(), severidad };
      poner({ ...d, socios: d.socios.map((s) => (s.id === socioId ? { ...s, alertas: [...s.alertas, alerta] } : s)) });
    },
    quitarAlerta(socioId, alertaId) {
      const d = ref.current;
      poner({ ...d, socios: d.socios.map((s) => (s.id === socioId ? { ...s, alertas: s.alertas.filter((a) => a.id !== alertaId) } : s)) });
    },
    renovar(socioId, planId, metodo, promocionId) {
      const d = ref.current;
      const plan = d.planes.find((p) => p.id === planId);
      if (!d.socios.some((s) => s.id === socioId) || !plan) return { ok: false, error: "Socio o plan no válido." };
      if (!plan.activo) return { ok: false, error: "Ese plan está desactivado." };
      const pr = resolverPromo(d, planId, promocionId, false);
      if (!pr.ok) return pr;
      const n = aplicarPlan(d, socioId, planId, metodo, pr.promo);
      poner(n);
      return { ok: true, socio: n.socios.find((s) => s.id === socioId)! };
    },
    registrarIngreso(x) {
      const d = ref.current;
      const s = d.socios.find((s) => s.id === x.socioId);
      const e = d.entrenadores.find((e) => e.id === x.entrenadorId);
      if (!s) return { ok: false, error: "Socio no encontrado." };
      if (s.estado === "inactivo") return { ok: false, error: "El socio está dado de baja. Reactívalo para permitir el ingreso." };
      if (!e || !e.activo) return { ok: false, error: "El entrenador elegido no está activo." };
      const est = estadoMembresia(s.membresia?.vence);
      if (est === "sin_plan") return { ok: false, error: "El socio no tiene membresía. Regístrala en Registro de socios." };
      if (est === "vencida") return { ok: false, error: `Membresía vencida el ${fecha(s.membresia!.vence)}. Renuévala para permitir el ingreso.` };
      if (d.ingresos.some((i) => i.socioId === s.id && i.estado !== "atendido")) return { ok: false, error: "El socio ya está dentro del gimnasio." };
      const ticket = d.ticket + 1;
      const libre = e.fijo === true;
      const ingreso: Ingreso = { id: `i-${Date.now().toString(36)}-${ticket}`, socioId: s.id, entrenadorId: e.id, llegada: new Date().toISOString(), ticket, estado: libre ? "atendiendo" : "espera", nota: x.nota };
      poner({ ...d, ticket, ingresos: [...d.ingresos, ingreso], socios: d.socios.map((y) => (y.id === s.id ? { ...y, ultimaVisita: hoyISO() } : y)) });
      return { ok: true, ingreso, aviso: est === "por_vencer" ? `Su membresía vence en ${diasPara(s.membresia!.vence)} día(s).` : undefined };
    },
    setEstado(id, estado) { const d = ref.current; poner({ ...d, ingresos: d.ingresos.map((i) => (i.id === id ? { ...i, estado } : i)) }); },
    quitar(id) { const d = ref.current; poner({ ...d, ingresos: d.ingresos.filter((i) => i.id !== id) }); },
    toggleEntrenador(id) { const d = ref.current; poner({ ...d, entrenadores: d.entrenadores.map((e) => (e.id === id && !e.fijo ? { ...e, activo: !e.activo } : e)) }); },
    finalizarSesion(socioId, entrenadorId) {
      const d = ref.current;
      poner({ ...d, ingresos: d.ingresos.map((i) => (i.socioId === socioId && i.entrenadorId === entrenadorId && i.estado !== "atendido" ? { ...i, estado: "atendido" } : i)) });
    },
    guardarRutina(x) {
      const d = ref.current;
      const rutina: Rutina = { ...x, id: `r-${Date.now().toString(36)}` };
      poner({ ...d, rutinas: [rutina, ...d.rutinas] });
      return rutina;
    },
    guardarPlan(x) {
      const d = ref.current;
      const nombre = x.nombre.trim();
      if (!nombre) return { ok: false, error: "Ponle un nombre al plan." };
      if (!Number.isInteger(x.dias) || x.dias < 0) return { ok: false, error: "La duración debe ser un número entero de días (0 = pase del día)." };
      if (!(x.precio >= 0)) return { ok: false, error: "Ingresa un precio válido." };
      if (d.planes.some((p) => p.id !== x.id && p.nombre.toLowerCase() === nombre.toLowerCase())) return { ok: false, error: "Ya existe un plan con ese nombre." };
      if (x.id) {
        const actual = d.planes.find((p) => p.id === x.id);
        if (!actual) return { ok: false, error: "Plan no encontrado." };
        const plan = { ...actual, nombre, dias: x.dias, precio: x.precio };
        poner({ ...d, planes: d.planes.map((p) => (p.id === x.id ? plan : p)) });
        return { ok: true, plan };
      }
      const plan: Plan = { id: `${slug(nombre)}-${Date.now().toString(36)}`, nombre, dias: x.dias, precio: x.precio, activo: true };
      poner({ ...d, planes: [...d.planes, plan] });
      return { ok: true, plan };
    },
    togglePlan(id) { const d = ref.current; poner({ ...d, planes: d.planes.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p)) }); },
    guardarPromocion(x) {
      const d = ref.current;
      const nombre = x.nombre.trim();
      if (!nombre) return { ok: false, error: "Ponle un nombre a la promoción." };
      if (!(x.valor > 0)) return { ok: false, error: "El descuento debe ser mayor que 0." };
      if (x.tipo === "porcentaje" && x.valor > 100) return { ok: false, error: "El porcentaje no puede superar 100." };
      if (!x.desde || !x.hasta || x.hasta < x.desde) return { ok: false, error: "Revisa las fechas: el fin debe ser igual o posterior al inicio." };
      if (x.planIds.some((id) => !d.planes.some((p) => p.id === id))) return { ok: false, error: "Alguno de los planes elegidos no existe." };
      const promo: Promocion = { ...x, nombre, id: `pr-${Date.now().toString(36)}`, activa: true };
      poner({ ...d, promociones: [promo, ...d.promociones] });
      return { ok: true, promo };
    },
    togglePromocion(id) { const d = ref.current; poner({ ...d, promociones: d.promociones.map((p) => (p.id === id ? { ...p, activa: !p.activa } : p)) }); },
    reiniciar() { try { localStorage.removeItem(KEY); localStorage.removeItem("gym-plataforma-v1"); } catch { /* nada */ } location.reload(); },
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useGym() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useGym debe usarse dentro de GymProvider");
  return c;
}
