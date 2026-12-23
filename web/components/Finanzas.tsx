"use client";
import { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { useGym } from "@/lib/store";
import { diasPara, estadoMembresia, fecha, hoyISO, soles, sumarDias } from "@/lib/format";

type Periodo = "hoy" | "7" | "mes" | "30";
const periodos: [Periodo, string][] = [["hoy", "Hoy"], ["7", "7 días"], ["mes", "Este mes"], ["30", "30 días"]];
const IGV = 0.18; // los precios al público incluyen IGV

function enPeriodo(f: string, p: Periodo, hoy: string) {
  if (f > hoy) return false;
  if (p === "hoy") return f === hoy;
  if (p === "7") return f >= sumarDias(hoy, -6);
  if (p === "30") return f >= sumarDias(hoy, -29);
  return f.slice(0, 7) === hoy.slice(0, 7);
}
function diasDe(p: Periodo, hoy: string) {
  const n = p === "hoy" ? 1 : p === "7" ? 7 : p === "30" ? 30 : Number(hoy.slice(8));
  return Array.from({ length: n }, (_, i) => sumarDias(hoy, i - (n - 1)));
}
const dm = (iso: string) => `${iso.slice(8)}/${iso.slice(5, 7)}`;

function Kpi({ titulo, valor, nota }: { titulo: string; valor: string; nota?: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-on-surface-variant">{titulo}</p>
      <p className="text-3xl font-bold">{valor}</p>
      {nota && <p className="mt-1 text-xs text-on-surface-variant">{nota}</p>}
    </div>
  );
}
function Barras({ titulo, items }: { titulo: string; items: [string, number][] }) {
  const total = items.reduce((t, [, v]) => t + v, 0);
  const max = Math.max(...items.map(([, v]) => v), 1);
  return (
    <section className="card" aria-label={titulo}>
      <h2 className="mb-4 text-lg font-semibold">{titulo}</h2>
      {items.length === 0 && <p className="text-on-surface-variant">Sin movimientos en el período.</p>}
      <ul className="space-y-3">
        {items.map(([k, v]) => (
          <li key={k}>
            <div className="mb-1 flex justify-between text-sm"><span className="font-medium">{k}</span><span>{soles(v)} <span className="text-on-surface-variant">({Math.round((v / total) * 100)} %)</span></span></div>
            <div className="h-2 rounded-full bg-surface-container"><div className="h-2 rounded-full bg-brand-teal" style={{ width: `${(v / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Finanzas() {
  const c = useGym();
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [todos, setTodos] = useState(false);
  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;

  const hoy = hoyISO();
  const pagos = c.pagos.filter((p) => enPeriodo(p.fecha, periodo, hoy)).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id));
  const total = pagos.reduce((t, p) => t + p.monto, 0);
  const descuentos = pagos.reduce((t, p) => t + (p.descuento ?? 0), 0);
  const igv = total - total / (1 + IGV);
  const sumar = (clave: (p: (typeof pagos)[number]) => string) => {
    const m = new Map<string, number>();
    pagos.forEach((p) => m.set(clave(p), (m.get(clave(p)) ?? 0) + p.monto));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const porMetodo = sumar((p) => p.metodo);
  const porPlan = sumar((p) => c.planes.find((x) => x.id === p.planId)?.nombre ?? "Otro");

  const dias = diasDe(periodo, hoy);
  const porDia = dias.map((d) => pagos.filter((p) => p.fecha === d).reduce((t, p) => t + p.monto, 0));
  const maxDia = Math.max(...porDia, 1);

  // Ingresos por renovar: membresías que vencen en 7 días o ya vencidas.
  const activos = c.socios.filter((s) => s.estado === "activo");
  const precioDe = (planId?: string) => c.planes.find((p) => p.id === planId)?.precio ?? 0;
  const porVencer = activos.filter((s) => estadoMembresia(s.membresia?.vence) === "por_vencer").sort((a, b) => a.membresia!.vence.localeCompare(b.membresia!.vence));
  const vencidas = activos.filter((s) => estadoMembresia(s.membresia?.vence) === "vencida");
  const potencial = [...porVencer, ...vencidas].reduce((t, s) => t + precioDe(s.membresia?.planId), 0);
  const mrr = activos.filter((s) => ["vigente", "por_vencer"].includes(estadoMembresia(s.membresia?.vence)))
    .reduce((t, s) => { const p = c.planes.find((x) => x.id === s.membresia?.planId); return t + (p && p.dias > 0 ? (p.precio * 30) / p.dias : 0); }, 0);

  function exportar() {
    const filas: (string | number)[][] = [["Fecha", "Socio", "Documento", "Plan", "Precio lista", "Descuento", "Promoción", "Método", "Monto"]];
    pagos.forEach((p) => {
      const s = c.socios.find((x) => x.id === p.socioId);
      filas.push([p.fecha, s ? `${s.apellidos}, ${s.nombres}` : "", s?.nroDocumento ?? "", c.planes.find((x) => x.id === p.planId)?.nombre ?? "", p.listaPrecio ?? p.monto, p.descuento ?? 0, p.promocion ?? "", p.metodo, p.monto]);
    });
    const txt = "\ufeff" + filas.map((f) => f.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `finanzas_${periodo}_${hoy}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  const visibles = todos ? pagos : pagos.slice(0, 8);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Período">
          {periodos.map(([id, txt]) => (
            <button key={id} role="tab" aria-selected={periodo === id} onClick={() => { setPeriodo(id); setTodos(false); }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${periodo === id ? "bg-brand-navy text-white" : "border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"}`}>{txt}</button>
          ))}
        </div>
        <button onClick={exportar} disabled={pagos.length === 0} className="inline-flex items-center gap-2 rounded-lg border border-primary-container px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-fixed/40 disabled:opacity-50"><Download className="h-4 w-4" aria-hidden /> Exportar CSV</button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo="Ingresos" valor={soles(total)} nota={`Incluye IGV (18 %): ${soles(igv)}`} />
        <Kpi titulo="Ventas" valor={String(pagos.length)} nota="Membresías cobradas" />
        <Kpi titulo="Ticket promedio" valor={soles(pagos.length ? total / pagos.length : 0)} />
        <Kpi titulo="Descuentos otorgados" valor={soles(descuentos)} nota="Por promociones" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2" aria-label="Ingresos por día">
          <h2 className="mb-4 text-lg font-semibold">Ingresos por día</h2>
          {periodo === "hoy" ? (
            <p className="text-on-surface-variant">Elige "7 días", "Este mes" o "30 días" para ver la evolución.</p>
          ) : (
            <>
              <div className="flex h-44 items-end gap-1" role="img" aria-label={`Ingresos diarios, máximo ${soles(maxDia)}`}>
                {porDia.map((v, i) => (
                  <div key={dias[i]} title={`${dm(dias[i])}: ${soles(v)}`} className="flex-1 rounded-t bg-brand-teal" style={{ height: v > 0 ? `${Math.max(3, (v / maxDia) * 100)}%` : "2px", opacity: v > 0 ? 1 : 0.25 }} />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-on-surface-variant"><span>{dm(dias[0])}</span><span>{dm(dias[Math.floor(dias.length / 2)])}</span><span>{dm(dias[dias.length - 1])}</span></div>
            </>
          )}
        </section>
        <Barras titulo="Por método de pago" items={porMetodo} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Barras titulo="Por plan" items={porPlan} />
        <section className="card" aria-label="Por renovar">
          <h2 className="mb-1 text-lg font-semibold">Por renovar</h2>
          <p className="mb-4 text-sm text-on-surface-variant">Ingreso en juego si renuevan: <strong className="text-on-surface">{soles(potencial)}</strong> · {porVencer.length} por vencer, {vencidas.length} vencidas</p>
          {porVencer.length === 0 ? <p className="text-on-surface-variant">Nadie vence en los próximos 7 días.</p> : (
            <ul className="divide-y divide-[#EDF2F7]">
              {porVencer.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/socios/${s.id}`} className="font-medium hover:underline">{s.apellidos}, {s.nombres}</Link>
                  <span className="text-sm text-on-surface-variant">vence en {diasPara(s.membresia!.vence)} d · {soles(precioDe(s.membresia?.planId))}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 border-t border-[#EDF2F7] pt-3 text-sm text-on-surface-variant">Ingreso mensual estimado de membresías vigentes: <strong className="text-on-surface">{soles(mrr)}</strong></p>
        </section>
      </div>

      <section className="card" aria-label="Movimientos">
        <h2 className="mb-4 text-lg font-semibold">Movimientos <span className="text-base font-normal text-on-surface-variant">({pagos.length})</span></h2>
        {pagos.length === 0 && <p className="text-on-surface-variant">Sin cobros en el período.</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            {pagos.length > 0 && <thead><tr className="border-b border-outline-variant text-on-surface-variant"><th className="py-2 font-medium">Fecha</th><th className="font-medium">Socio</th><th className="font-medium">Plan</th><th className="font-medium">Método</th><th className="text-right font-medium">Monto</th></tr></thead>}
            <tbody className="divide-y divide-[#EDF2F7]">
              {visibles.map((p) => {
                const s = c.socios.find((x) => x.id === p.socioId);
                return (
                  <tr key={p.id}>
                    <td className="py-2.5">{fecha(p.fecha)}</td>
                    <td>{s ? `${s.apellidos}, ${s.nombres}` : "—"}</td>
                    <td>{c.planes.find((x) => x.id === p.planId)?.nombre ?? "—"}{p.promocion && <span className="ml-2 rounded-full bg-brand-amber/30 px-2 py-0.5 text-xs font-semibold text-[#6b4100]">Promo</span>}</td>
                    <td>{p.metodo}</td>
                    <td className="text-right font-semibold">{soles(p.monto)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {pagos.length > 8 && <button onClick={() => setTodos(!todos)} className="mt-3 text-sm font-semibold text-primary hover:underline">{todos ? "Ver menos" : `Ver todos (${pagos.length})`}</button>}
        <p className="mt-4 text-xs text-on-surface-variant">Boletas y facturas electrónicas (SUNAT): próxima fase.</p>
      </section>
    </div>
  );
}
