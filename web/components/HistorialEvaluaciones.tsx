import Link from "next/link";
import type { Evaluacion } from "@/lib/types";
import { fecha } from "@/lib/format";

export default function HistorialEvaluaciones({ evaluaciones }: { evaluaciones: Evaluacion[] }) {
  return (
    <section className="card" aria-labelledby="h-eval">
      <div className="mb-6 flex items-center justify-between">
        <h2 id="h-eval" className="text-2xl font-semibold">Historial de evaluaciones</h2>
        <Link href="#" className="text-sm font-semibold text-primary hover:underline">Ver todo</Link>
      </div>
      {evaluaciones.length === 0 && <p className="text-on-surface-variant">Aún no hay evaluaciones registradas.</p>}
      <ol className={`space-y-8 ${evaluaciones.length ? "border-l-2 border-outline-variant pl-6" : ""}`}>
        {evaluaciones.map((e, i) => (
          <li key={e.id} className="relative">
            <span className={`absolute -left-[33px] top-1.5 h-3 w-3 rounded-full ${i === 0 ? "bg-primary" : "bg-outline-variant"}`} />
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-semibold">{fecha(e.fecha)} · {e.titulo}</h3>
              <p className="text-sm text-on-surface-variant">{e.entrenador}</p>
            </div>
            <p className="mt-1 max-w-prose text-on-surface-variant">{e.resumen}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
