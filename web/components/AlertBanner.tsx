import { TriangleAlert } from "lucide-react";
import type { ItemAlerta } from "@/lib/alertas";

// Banner fijo: avisos de salud (lesiones, condiciones) y estado de la membresía.
// Crítico: granate (peligro). Aviso: ámbar de la marca con texto azul marino.
export default function AlertBanner({ items }: { items: ItemAlerta[] }) {
  if (items.length === 0) return null;
  const critico = items.some((i) => i.nivel === "critico");
  return (
    <div role="alert" className={`sticky top-20 z-10 px-4 py-3 shadow-modal lg:px-10 ${critico ? "bg-garnet text-white" : "bg-brand-amber text-brand-navy"}`}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2">
        <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
        <p className="text-sm font-bold tracking-wide">ALERTAS</p>
        {items.map((a) => (<span key={a.id + a.texto} className={`rounded-full px-3 py-1 text-sm font-semibold ${critico ? "bg-white/15" : "bg-brand-navy/10"}`}>{a.texto}</span>))}
      </div>
    </div>
  );
}
