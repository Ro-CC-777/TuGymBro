"use client";
import { useState } from "react";
import Link from "next/link";
import { useGym } from "@/lib/store";
import { edad } from "@/lib/format";
import ChipMembresia from "./ChipMembresia";

export default function ListaSocios() {
  const { listo, socios } = useGym();
  const [q, setQ] = useState("");
  const [bajas, setBajas] = useState(false);
  if (!listo) return <p className="text-on-surface-variant">Cargando…</p>;
  const lista = socios.filter((s) => (bajas || s.estado === "activo") && `${s.nombres} ${s.apellidos} ${s.nroDocumento}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o DNI…" aria-label="Buscar socio"
        className="mb-4 w-full rounded-full border border-outline-variant bg-white px-5 py-3 focus:border-primary-container focus:outline-none" />
      <label className="mb-3 flex items-center gap-2 text-sm text-on-surface-variant"><input type="checkbox" checked={bajas} onChange={(e) => setBajas(e.target.checked)} className="h-4 w-4" /> Mostrar socios de baja</label>
      <ul className="card divide-y divide-[#EDF2F7] p-2">
        {lista.map((s) => (
          <li key={s.id}>
            <Link href={`/socios/${s.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-4 hover:bg-surface-container-low">
              <span className="font-semibold">{s.nombres} {s.apellidos}</span>
              <span className="flex items-center gap-3 text-sm text-on-surface-variant">{s.tipoDocumento} {s.nroDocumento} · {edad(s.fechaNacimiento)} años <ChipMembresia vence={s.membresia?.vence} baja={s.estado === "inactivo"} /></span>
            </Link>
          </li>
        ))}
        {lista.length === 0 && <li className="px-4 py-4 text-on-surface-variant">Sin resultados.</li>}
      </ul>
    </>
  );
}
