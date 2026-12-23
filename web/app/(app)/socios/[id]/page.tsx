import FichaSocio from "@/components/FichaSocio";
import { evaluaciones, fotos } from "@/lib/mock-data";
import { getUsuario } from "@/lib/sesion";

export default function Ficha({ params }: { params: { id: string } }) {
  const u = getUsuario();
  // Solo el socio de demostración trae historial de ejemplo.
  const datos = params.id === "demo" ? { evaluaciones, fotos } : { evaluaciones: [], fotos: [] };
  return <FichaSocio id={params.id} rol={u.rol} datos={datos} />;
}
