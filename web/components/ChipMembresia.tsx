import { estadoMembresia } from "@/lib/format";

const estilos = {
  vigente: ["Vigente", "bg-brand-sky/40 text-brand-navy"],
  por_vencer: ["Por vencer", "bg-brand-amber/30 text-[#6b4100]"],
  vencida: ["Vencida", "bg-garnet-tint text-garnet"],
  sin_plan: ["Sin plan", "bg-surface-container text-on-surface-variant"],
} as const;

export default function ChipMembresia({ vence, baja }: { vence?: string; baja?: boolean }) {
  if (baja) return <span className="rounded-full bg-garnet-tint px-2.5 py-0.5 text-xs font-semibold text-garnet">De baja</span>;
  const [txt, cls] = estilos[estadoMembresia(vence)];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{txt}</span>;
}
