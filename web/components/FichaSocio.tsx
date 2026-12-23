"use client";
import Link from "next/link";
import { ClipboardPlus, Lock, Pencil } from "lucide-react";
import AlertBanner from "./AlertBanner";
import AlertasSalud from "./AlertasSalud";
import SocioHeader from "./SocioHeader";
import HistorialEvaluaciones from "./HistorialEvaluaciones";
import RutinasSocio from "./RutinasSocio";
import FotosProgreso from "./FotosProgreso";
import { useGym } from "@/lib/store";
import { puedeOperar, puedeVerSalud } from "@/lib/roles";
import { alertasDeSocio } from "@/lib/alertas";
import type { Evaluacion, Foto, Rol } from "@/lib/types";

type Datos = { evaluaciones: Evaluacion[]; fotos: Foto[] };

export default function FichaSocio({ id, rol, datos }: { id: string; rol: Rol; datos: Datos }) {
  const { listo, socios, rutinas } = useGym();
  if (!listo) return <p className="px-4 py-8 text-on-surface-variant lg:px-10">Cargando…</p>;
  const s = socios.find((x) => x.id === id);
  if (!s) return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Socio no encontrado</h1>
      <Link href="/socios" className="mt-3 inline-block font-semibold text-primary hover:underline">Volver a la lista</Link>
    </div>
  );
  const verSalud = puedeVerSalud(rol);
  const alertas = <AlertBanner items={alertasDeSocio(s, verSalud)} />;
  const editar = puedeOperar(rol) && (
    <Link href={`/socios/${s.id}/editar`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-primary-container px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary-fixed/40">
      <Pencil className="h-4 w-4" aria-hidden /> Editar socio
    </Link>
  );

  if (!verSalud) return (
    <>
      {alertas}
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 lg:px-10">
        <SocioHeader s={s} acciones={editar} />
        <div className="card flex items-center gap-3 text-on-surface-variant">
          <Lock className="h-5 w-5 shrink-0" aria-hidden />
          <p>Tu perfil (Recepción) no tiene acceso a la información de salud ni a las evaluaciones del socio.</p>
        </div>
      </div>
    </>
  );

  const acciones = (
    <div className="flex flex-wrap gap-2">
      {editar}
      <Link href={`/socios/${s.id}/evaluacion/nueva`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-brand-amber px-4 py-2.5 text-sm font-semibold text-brand-navy hover:bg-brand-orange">
        <ClipboardPlus className="h-4 w-4" aria-hidden /> Añadir evaluación
      </Link>
    </div>
  );
  return (
    <>
      {alertas}
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-12 lg:px-10">
        <div className="space-y-6 lg:col-span-8">
          <SocioHeader s={s} acciones={acciones} />
          <AlertasSalud socio={s} />
          <HistorialEvaluaciones evaluaciones={datos.evaluaciones} />
          <RutinasSocio rutinas={rutinas.filter((r) => r.socioId === s.id)} socio={s} />
        </div>
        <div className="lg:col-span-4"><FotosProgreso fotos={datos.fotos} /></div>
      </div>
    </>
  );
}
