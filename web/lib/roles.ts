import type { Rol } from "./types";
export const ROL_LABEL: Record<Rol, string> = { superadmin: "Superadministrador", admin: "Administrador", entrenador: "Entrenador", recepcion: "Recepción" };
export const esRol = (v?: string): v is Rol => v === "superadmin" || v === "admin" || v === "entrenador" || v === "recepcion";
// Los datos de salud son sensibles (Ley 29733): solo los ven Administrador y Entrenador.
// El Superadministrador (plataforma) nunca ve datos de socios, solo cifras de uso.
export const puedeVerSalud = (r: Rol) => r === "admin" || r === "entrenador";
// Recepción y Administrador operan accesos, registro y cobros.
export const puedeOperar = (r: Rol) => r === "admin" || r === "recepcion";
