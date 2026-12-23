"use client";
import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useGym } from "@/lib/store";
import { fecha, vigente } from "@/lib/format";
import BotonPDF from "./BotonPDF";

export default function ListaRutinas() {
  const { listo, rutinas, socios } = useGym();
  const [q, setQ] = useState("");
  if (!listo) return <p className="text-on-surface-variant">Cargando…</p>;
  const filas = rutinas
    .map((r) => ({ r, s: socios.find((x) => x.id === r.socioId) }))
    .filter((x) => x.s && `${x.r.nombre} ${x.s.nombres} ${x.s.apellidos}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por rutina o socio…" aria-label="Buscar rutina"
          className="min-w-0 flex-1 rounded-full border border-outline-variant bg-white px-5 py-3 focus:border-primary-container focus:outline-none" />
        <Link href="/rutinas/nueva" className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange"><Plus className="h-4 w-4" aria-hidden /> Nueva rutina</Link>
      </div>
      <ul className="card divide-y divide-[#EDF2F7] p-2">
        {filas.map(({ r, s }) => {
          const ok = vigente(r.vigenteHasta);
          return (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold">{r.nombre}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ok ? "bg-brand-sky/40 text-brand-navy" : "bg-surface-container text-on-surface-variant"}`}>{ok ? "Vigente" : "Finalizada"}</span>
                </p>
                <p className="text-sm text-on-surface-variant">
                  <Link href={`/socios/${s!.id}`} className="hover:underline">{s!.apellidos}, {s!.nombres}</Link> · {r.entrenador} · {fecha(r.asignada)} · {r.dias.length} día(s)
                </p>
              </div>
              <BotonPDF rutina={r} socio={s!} />
            </li>
          );
        })}
        {filas.length === 0 && <li className="px-4 py-4 text-on-surface-variant">No hay rutinas que coincidan.</li>}
      </ul>
    </>
  );
}
