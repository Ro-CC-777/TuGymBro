"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AlertBanner from "./AlertBanner";
import FormularioEvaluacion from "./FormularioEvaluacion";
import { useGym } from "@/lib/store";
import { alertasDeSocio } from "@/lib/alertas";
import { edad } from "@/lib/format";
import type { Perfil } from "@/lib/types";

export default function NuevaEvaluacionVista({ id, usuario }: { id: string; usuario: Perfil }) {
  const { listo, socios } = useGym();
  if (!listo) return <p className="px-4 py-8 text-on-surface-variant lg:px-10">Cargando…</p>;
  const s = socios.find((x) => x.id === id);
  if (!s) return <p className="px-4 py-8 lg:px-10">Socio no encontrado. <Link href="/socios" className="font-semibold text-primary">Volver</Link></p>;
  return (
    <>
      <AlertBanner items={alertasDeSocio(s, true)} />
      <div className="mx-auto max-w-4xl px-4 py-8 lg:px-10">
        <Link href={`/socios/${s.id}`} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a la ficha
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Nueva evaluación</h1>
        <p className="mb-6 mt-2 text-on-surface-variant">{s.nombres} {s.apellidos} · {s.tipoDocumento} {s.nroDocumento} · {edad(s.fechaNacimiento)} años · Objetivo: {s.objetivo} · Registra: {usuario.nombre}</p>
        <FormularioEvaluacion socioId={s.id} usuarioId={usuario.id} objetivoActual={s.objetivo} />
      </div>
    </>
  );
}
