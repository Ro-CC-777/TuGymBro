import { redirect } from "next/navigation";
import FormularioSocio from "@/components/FormularioSocio";
import { getUsuario } from "@/lib/sesion";
import { puedeOperar } from "@/lib/roles";

export default function EditarSocio({ params }: { params: { id: string } }) {
  if (!puedeOperar(getUsuario().rol)) redirect(`/socios/${params.id}`);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Editar socio</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Actualiza los datos del socio o dalo de baja.</p>
      <FormularioSocio id={params.id} />
    </div>
  );
}
