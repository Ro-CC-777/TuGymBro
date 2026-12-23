import { redirect } from "next/navigation";
import ConstructorRutina from "@/components/ConstructorRutina";
import { getUsuario } from "@/lib/sesion";
import { puedeVerSalud } from "@/lib/roles";

export default function NuevaRutina({ searchParams }: { searchParams: { socio?: string } }) {
  const u = getUsuario();
  if (!puedeVerSalud(u.rol)) redirect("/inicio");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Nueva rutina</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Arma la rutina en el cuadro, como en una hoja de Excel, y descárgala en PDF.</p>
      <ConstructorRutina socioInicial={searchParams.socio} entrenador={u.nombre} />
    </div>
  );
}
