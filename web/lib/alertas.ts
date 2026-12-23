import type { Socio } from "./types";
import { diasPara, estadoMembresia, fecha } from "./format";

export type ItemAlerta = { id: string; texto: string; nivel: "critico" | "aviso" };

// Alertas de salud solo para quien puede verlas; la membresía es información administrativa.
export function alertasDeSocio(s: Socio, verSalud: boolean): ItemAlerta[] {
  const items: ItemAlerta[] = [];
  if (s.estado === "inactivo") items.push({ id: "baja", texto: "Socio dado de baja", nivel: "critico" });
  const est = estadoMembresia(s.membresia?.vence);
  if (est === "vencida") items.push({ id: "m", texto: `Membresía vencida el ${fecha(s.membresia!.vence)}`, nivel: "critico" });
  if (est === "sin_plan") items.push({ id: "m", texto: "Sin membresía activa", nivel: "critico" });
  if (est === "por_vencer") items.push({ id: "m", texto: `Membresía vence en ${diasPara(s.membresia!.vence)} día(s)`, nivel: "aviso" });
  if (verSalud) s.alertas.forEach((a) => items.push({ id: a.id, texto: a.descripcion, nivel: a.severidad === "media" ? "aviso" : "critico" }));
  return items;
}
