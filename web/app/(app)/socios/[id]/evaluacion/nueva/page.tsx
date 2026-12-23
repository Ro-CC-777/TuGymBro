import { redirect } from "next/navigation";
import NuevaEvaluacionVista from "@/components/NuevaEvaluacionVista";
import { getUsuario } from "@/lib/sesion";
import { puedeVerSalud } from "@/lib/roles";

export default function NuevaEvaluacion({ params }: { params: { id: string } }) {
  const u = getUsuario();
  if (!puedeVerSalud(u.rol)) redirect(`/socios/${params.id}`);
  return <NuevaEvaluacionVista id={params.id} usuario={u} />;
}
