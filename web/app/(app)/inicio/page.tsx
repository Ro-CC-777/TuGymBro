import { redirect } from "next/navigation";
import ControlAcceso from "@/components/ControlAcceso";
import { getUsuario } from "@/lib/sesion";

const titulos = { superadmin: "", admin: "Panel del gimnasio", recepcion: "Control de acceso", entrenador: "Mis socios en cola" };
const subtitulos = {
  superadmin: "",
  admin: "Resumen del día, ingresos y entrenadores activos.",
  recepcion: "Registra ingresos y revisa quién está en sala, por entrenador y en orden de llegada.",
  entrenador: "Tus socios en orden de llegada.",
};

export default function Inicio() {
  const u = getUsuario();
  if (u.rol === "superadmin") redirect("/plataforma");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">{titulos[u.rol]}</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">{subtitulos[u.rol]}</p>
      <ControlAcceso modo={u.rol} entrenadorId={u.id} />
    </div>
  );
}
