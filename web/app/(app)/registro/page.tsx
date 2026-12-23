import { redirect } from "next/navigation";
import RegistroSocios from "@/components/RegistroSocios";
import { getUsuario } from "@/lib/sesion";
import { puedeOperar } from "@/lib/roles";

export default function Registro() {
  if (!puedeOperar(getUsuario().rol)) redirect("/inicio");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Registro de socios</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Alta de socios nuevos con su plan y cobro, y renovación de membresías.</p>
      <RegistroSocios />
    </div>
  );
}
