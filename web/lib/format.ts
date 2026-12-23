const f = new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", year: "numeric" });
export const fecha = (iso: string) => f.format(new Date(iso + "T00:00:00")).replace(/\./g, "");
export const aISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const hoyISO = () => aISO(new Date());
export const sumarDias = (iso: string, n: number) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return aISO(d); };
export const diasPara = (iso: string, hoy = hoyISO()) => Math.round((new Date(iso + "T00:00:00").getTime() - new Date(hoy + "T00:00:00").getTime()) / 86400000);
export const soles = (n: number) => `S/ ${n.toFixed(2)}`;
export function edad(iso: string, hoy = new Date()) {
  const n = new Date(iso + "T00:00:00");
  let e = hoy.getFullYear() - n.getFullYear();
  const m = hoy.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) e--;
  return e;
}
export const vigente = (hasta: string) => hasta >= hoyISO();

export type EstadoMembresia = "vigente" | "por_vencer" | "vencida" | "sin_plan";
export function estadoMembresia(vence?: string): EstadoMembresia {
  if (!vence) return "sin_plan";
  const d = diasPara(vence);
  return d < 0 ? "vencida" : d <= 7 ? "por_vencer" : "vigente";
}
