import Link from "next/link";
import { Plus } from "lucide-react";
import BotonPDF from "./BotonPDF";
import type { Rutina, Socio } from "@/lib/types";
import { fecha, vigente } from "@/lib/format";

export default function RutinasSocio({ rutinas, socio }: { rutinas: Rutina[]; socio: Socio }) {
  return (
    <section className="card" aria-labelledby="h-rut">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="h-rut" className="text-2xl font-semibold">Rutinas de entrenamiento</h2>
        <Link href={`/rutinas/nueva?socio=${socio.id}`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-brand-amber px-4 py-2 text-sm font-semibold text-brand-navy hover:bg-brand-orange">
          <Plus className="h-4 w-4" aria-hidden /> Nueva rutina
        </Link>
      </div>
      {rutinas.length === 0 && <p className="text-on-surface-variant">Aún no hay rutinas asignadas.</p>}
      <ul className="divide-y divide-[#EDF2F7]">
        {rutinas.map((r) => {
          const ok = vigente(r.vigenteHasta);
          const ejercicios = r.dias.reduce((t, d) => t + d.filas.length, 0);
          return (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold">{r.nombre}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ok ? "bg-brand-sky/40 text-brand-navy" : "bg-surface-container text-on-surface-variant"}`}>{ok ? "Vigente" : "Finalizada"}</span>
                </p>
                <p className="text-sm text-on-surface-variant">Asignada el {fecha(r.asignada)} · {r.dias.length} día(s) · {ejercicios} ejercicios · {r.entrenador}</p>
              </div>
              <BotonPDF rutina={r} socio={socio} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
