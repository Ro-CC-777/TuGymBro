import { cookies } from "next/headers";
import { usuarios } from "./mock-data";
import { esRol } from "./roles";

// DEMO: el rol viene de una cookie puesta por el "acceso rápido".
// Fase 1b: se reemplaza por la sesión real de Cognito + membresías de gimnasio.
export function getUsuario() {
  const v = cookies().get("rol")?.value;
  return usuarios[esRol(v) ? v : "admin"];
}
