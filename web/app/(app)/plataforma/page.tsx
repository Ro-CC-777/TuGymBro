import { redirect } from "next/navigation";
import Plataforma from "@/components/Plataforma";
import { getUsuario } from "@/lib/sesion";

export default function PlataformaPage() {
  if (getUsuario().rol !== "superadmin") redirect("/inicio");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Gimnasios</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Clientes de la plataforma: planes, cobros y uso.</p>
      <Plataforma />
    </div>
  );
}
