"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { hoyISO, sumarDias } from "./format";
import type { Resultado } from "./store";

// DEMO: datos de la plataforma (todos los gimnasios clientes). En producción viven en tablas
// de plataforma, separadas de los datos de cada gimnasio, con un rol de base de datos propio.
export type PlanSaas = { id: string; nombre: string; precio: number; maxUsuarios: number; maxSocios: number; maxGB: number };
export type EstadoGym = "prueba" | "activa" | "morosa" | "suspendida";
export type GimnasioSaas = {
  id: string; nombre: string; ruc: string; ciudad: string; contacto: string; planId: string; estado: EstadoGym;
  pruebaHasta?: string; proximoCobro: string; usuarios: number; socios: number; almacenamientoGB: number; creado: string;
};
type Datos = { planes: PlanSaas[]; gimnasios: GimnasioSaas[] };
type Ctx = Datos & {
  crearGimnasio: (x: { nombre: string; ruc: string; ciudad: string; contacto: string; planId: string }) => Resultado<{ gimnasio: GimnasioSaas }>;
  cambiarPlan: (id: string, planId: string) => void;
  cambiarEstado: (id: string, estado: EstadoGym) => void;
  registrarPago: (id: string) => void;
  guardarPlan: (id: string, x: Omit<PlanSaas, "id" | "nombre">) => Resultado<object>;
};

const d = (n: number) => sumarDias(hoyISO(), n);
const KEY = "gym-plataforma-v1";
const inicial = (): Datos => ({
  planes: [
    { id: "basico", nombre: "Básico", precio: 99, maxUsuarios: 5, maxSocios: 300, maxGB: 10 },
    { id: "profesional", nombre: "Profesional", precio: 199, maxUsuarios: 15, maxSocios: 1500, maxGB: 50 },
    { id: "premium", nombre: "Premium", precio: 399, maxUsuarios: 60, maxSocios: 10000, maxGB: 300 },
  ],
  gimnasios: [
    { id: "g1", nombre: "Life Fitness Gym", ruc: "20601234567", ciudad: "Lima", contacto: "admin@lifefitness.pe", planId: "profesional", estado: "activa", proximoCobro: d(12), usuarios: 4, socios: 5, almacenamientoGB: 0.1, creado: d(-40) },
    { id: "g2", nombre: "Gimnasio Aurora", ruc: "20509876543", ciudad: "Arequipa", contacto: "contacto@aurora.pe", planId: "basico", estado: "prueba", pruebaHasta: d(9), proximoCobro: d(9), usuarios: 3, socios: 87, almacenamientoGB: 1.2, creado: d(-5) },
    { id: "g3", nombre: "Centro Fitness Norte", ruc: "20457712345", ciudad: "Trujillo", contacto: "gerencia@cfnorte.pe", planId: "basico", estado: "activa", proximoCobro: d(5), usuarios: 5, socios: 281, almacenamientoGB: 8.4, creado: d(-210) },
    { id: "g4", nombre: "Sport Club Lima", ruc: "20332211009", ciudad: "Lima", contacto: "admin@sportclub.pe", planId: "profesional", estado: "morosa", proximoCobro: d(-6), usuarios: 11, socios: 610, almacenamientoGB: 22, creado: d(-320) },
    { id: "g5", nombre: "Zona Fuerte", ruc: "20611122334", ciudad: "Piura", contacto: "zonafuerte@correo.pe", planId: "basico", estado: "suspendida", proximoCobro: d(-40), usuarios: 2, socios: 64, almacenamientoGB: 0.9, creado: d(-150) },
    { id: "g6", nombre: "Fit House Premium", ruc: "20144455667", ciudad: "Lima", contacto: "ti@fithouse.pe", planId: "premium", estado: "activa", proximoCobro: d(20), usuarios: 34, socios: 2300, almacenamientoGB: 140, creado: d(-500) },
  ],
});

const Contexto = createContext<Ctx | null>(null);

export function PlataformaProvider({ children }: { children: React.ReactNode }) {
  const [datos, setDatos] = useState<Datos>(inicial);
  const [listo, setListo] = useState(false);
  const ref = useRef(datos);
  const poner = (n: Datos) => { ref.current = n; setDatos(n); };

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) poner(JSON.parse(raw) as Datos); } catch { /* semilla */ }
    setListo(true);
  }, []);
  useEffect(() => { if (listo) try { localStorage.setItem(KEY, JSON.stringify(datos)); } catch { /* nada */ } }, [datos, listo]);

  const actualizar = (id: string, fn: (g: GimnasioSaas) => GimnasioSaas) => { const n = ref.current; poner({ ...n, gimnasios: n.gimnasios.map((g) => (g.id === id ? fn(g) : g)) }); };

  const valor: Ctx = {
    ...datos,
    crearGimnasio(x) {
      const n = ref.current;
      if (!x.nombre.trim()) return { ok: false, error: "Ingresa el nombre del gimnasio." };
      if (!/^\d{11}$/.test(x.ruc)) return { ok: false, error: "El RUC debe tener 11 dígitos." };
      if (n.gimnasios.some((g) => g.ruc === x.ruc)) return { ok: false, error: "Ya existe un gimnasio con ese RUC." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.contacto)) return { ok: false, error: "Ingresa un correo válido para el administrador." };
      if (!n.planes.some((p) => p.id === x.planId)) return { ok: false, error: "Elige un plan." };
      const g: GimnasioSaas = { id: `g-${Date.now().toString(36)}`, nombre: x.nombre.trim(), ruc: x.ruc, ciudad: x.ciudad.trim() || "—", contacto: x.contacto.trim(), planId: x.planId, estado: "prueba", pruebaHasta: d(14), proximoCobro: d(14), usuarios: 1, socios: 0, almacenamientoGB: 0, creado: hoyISO() };
      poner({ ...n, gimnasios: [g, ...n.gimnasios] });
      return { ok: true, gimnasio: g };
    },
    cambiarPlan(id, planId) { actualizar(id, (g) => ({ ...g, planId })); },
    cambiarEstado(id, estado) { actualizar(id, (g) => ({ ...g, estado })); },
    registrarPago(id) { actualizar(id, (g) => ({ ...g, estado: "activa", pruebaHasta: undefined, proximoCobro: sumarDias(g.proximoCobro > hoyISO() ? g.proximoCobro : hoyISO(), 30) })); },
    guardarPlan(id, x) {
      const n = ref.current;
      if (!(x.precio >= 0) || !(x.maxUsuarios > 0) || !(x.maxSocios > 0) || !(x.maxGB > 0)) return { ok: false, error: "Revisa los valores: deben ser mayores que 0." };
      poner({ ...n, planes: n.planes.map((p) => (p.id === id ? { ...p, ...x } : p)) });
      return { ok: true };
    },
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePlataforma() {
  const c = useContext(Contexto);
  if (!c) throw new Error("usePlataforma debe usarse dentro de PlataformaProvider");
  return c;
}
