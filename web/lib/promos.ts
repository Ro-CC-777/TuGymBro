import type { Promocion } from "./types";
import { hoyISO } from "./format";

export type EstadoPromo = "vigente" | "programada" | "vencida" | "desactivada";
export function estadoPromo(p: Promocion, hoy = hoyISO()): EstadoPromo {
  if (!p.activa) return "desactivada";
  if (hoy < p.desde) return "programada";
  if (hoy > p.hasta) return "vencida";
  return "vigente";
}
export const aplicaAlPlan = (p: Promocion, planId: string) => p.planIds.length === 0 || p.planIds.includes(planId);
// Promociones usables hoy para un plan. "nuevos" solo en el alta; "todos" también en renovaciones.
export const promosAplicables = (promos: Promocion[], planId: string, esNuevo: boolean) =>
  promos.filter((p) => estadoPromo(p) === "vigente" && aplicaAlPlan(p, planId) && (esNuevo || p.aplicaA === "todos"));
export function precioFinal(precio: number, p?: Promocion) {
  if (!p) return precio;
  const v = p.tipo === "porcentaje" ? precio * (1 - p.valor / 100) : precio - p.valor;
  return Math.max(0, Math.round(v * 100) / 100);
}
export const etiquetaDescuento = (p: Promocion) => (p.tipo === "porcentaje" ? `${p.valor} % dto.` : `S/ ${p.valor} dto.`);
