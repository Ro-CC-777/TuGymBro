import { redirect } from "next/navigation";
import ListaRutinas from "@/components/ListaRutinas";
import { getUsuario } from "@/lib/sesion";
import { puedeVerSalud } from "@/lib/roles";

export default function Rutinas() {
  if (!puedeVerSalud(getUsuario().rol)) redirect("/inicio");
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Rutinas</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Rutinas creadas por los entrenadores, listas para descargar en PDF.</p>
      <ListaRutinas />
    </div>
  );
}
