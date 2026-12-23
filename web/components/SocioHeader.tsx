"use client";
import type { Socio } from "@/lib/types";
import { useGym } from "@/lib/store";
import { edad, fecha } from "@/lib/format";
import ChipMembresia from "./ChipMembresia";

export default function SocioHeader({ s, acciones }: { s: Socio; acciones?: React.ReactNode }) {
  const { planes } = useGym();
  const plan = planes.find((p) => p.id === s.membresia?.planId);
  const datos = [
    { k: "Plan", v: plan?.nombre ?? "—" },
    { k: "Vence", v: s.membresia ? fecha(s.membresia.vence) : "—" },
    { k: "Teléfono", v: s.telefono },
    { k: "Última visita", v: s.ultimaVisita ? fecha(s.ultimaVisita) : "—" },
  ];
  return (
    <section className="card" aria-label="Datos del socio">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{s.nombres} {s.apellidos}</h1>
        {acciones}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="chip">{s.tipoDocumento}: {s.nroDocumento}</span>
        <span className="chip">Edad: {edad(s.fechaNacimiento)} años</span>
        <span className="chip">Objetivo: {s.objetivo}</span>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {datos.map((d) => (<div key={d.k}><dt className="text-sm text-on-surface-variant">{d.k}</dt><dd className="font-semibold">{d.v}</dd></div>))}
        <div><dt className="text-sm text-on-surface-variant">Membresía</dt><dd><ChipMembresia vence={s.membresia?.vence} baja={s.estado === "inactivo"} /></dd></div>
      </dl>
    </section>
  );
}
