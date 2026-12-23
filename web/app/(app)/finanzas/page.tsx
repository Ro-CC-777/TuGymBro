import { redirect } from "next/navigation";
import Finanzas from "@/components/Finanzas";
import { getUsuario } from "@/lib/sesion";

export default function FinanzasPage() {
  if (getUsuario().rol !== "admin") redirect("/inicio");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Finanzas</h1>
      <p className="mb-6 mt-2 text-on-surface-variant">Cuánto entra, por dónde y qué ingresos están por renovarse.</p>
      <Finanzas />
    </div>
  );
}
