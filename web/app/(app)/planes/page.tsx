import { redirect } from "next/navigation";
import PlanesYPromociones from "@/components/PlanesYPromociones";
import { getUsuario } from "@/lib/sesion";

export default function Planes() {
  if (getUsuario().rol !== "admin") redirect("/inicio");
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Planes y promociones</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Define lo que vendes y con qué descuentos. Recepción los usa al registrar y renovar socios.</p>
      <PlanesYPromociones />
    </div>
  );
}
