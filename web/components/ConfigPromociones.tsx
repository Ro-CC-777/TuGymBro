"use client";
import { useState } from "react";
import { useGym } from "@/lib/store";
import NumInput from "./NumInput";
import { estadoPromo, etiquetaDescuento, precioFinal, type EstadoPromo } from "@/lib/promos";
import { fecha, hoyISO, soles, sumarDias } from "@/lib/format";
import type { Promocion } from "@/lib/types";

const campo = "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
const chip: Record<EstadoPromo, [string, string]> = {
  vigente: ["Vigente", "bg-brand-sky/40 text-brand-navy"],
  programada: ["Programada", "bg-brand-amber/30 text-[#6b4100]"],
  vencida: ["Vencida", "bg-surface-container text-on-surface-variant"],
  desactivada: ["Desactivada", "bg-surface-container text-on-surface-variant"],
};
const vacio = () => ({ nombre: "", todos: true, sel: [] as string[], tipo: "porcentaje" as Promocion["tipo"], valor: "50", desde: hoyISO(), hasta: sumarDias(hoyISO(), 30), aplicaA: "nuevos" as Promocion["aplicaA"] });

export default function ConfigPromociones() {
  const c = useGym();
  const [f, setF] = useState(vacio);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;

  const activos = c.planes.filter((p) => p.activo);
  const ejemplo = (f.todos ? activos : activos.filter((p) => f.sel.includes(p.id)))[0];
  const nombrePlanes = (p: Promocion) => (p.planIds.length === 0 ? "Todos los planes" : p.planIds.map((id) => c.planes.find((x) => x.id === id)?.nombre ?? "—").join(", "));

  function crear(e: React.FormEvent) {
    e.preventDefault(); setError(""); setOk("");
    if (!f.todos && f.sel.length === 0) return setError("Elige al menos un plan o marca \"Todos los planes\".");
    const r = c.guardarPromocion({ nombre: f.nombre, planIds: f.todos ? [] : f.sel, tipo: f.tipo, valor: Number(f.valor), desde: f.desde, hasta: f.hasta, aplicaA: f.aplicaA });
    if (!r.ok) return setError(r.error);
    setOk(`Promoción "${r.promo.nombre}" creada. Ya aparece al registrar socios.`); setF(vacio());
  }
  const togglePlan = (id: string) => setF({ ...f, sel: f.sel.includes(id) ? f.sel.filter((x) => x !== id) : [...f.sel, id] });

  return (
    <div className="space-y-6">
      <form onSubmit={crear} className="card space-y-4" aria-label="Crear promoción">
        <h2 className="text-xl font-semibold">Nueva promoción</h2>
        <div><label htmlFor="prn" className="mb-1.5 block text-sm font-medium">Nombre</label>
          <input id="prn" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} placeholder="Ej. Trimestral a mitad de precio" className={campo} /></div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">¿A qué plan aplica?</legend>
          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-2 rounded-full border border-outline-variant px-3 py-1.5 text-sm"><input type="checkbox" checked={f.todos} onChange={(e) => setF({ ...f, todos: e.target.checked, sel: [] })} className="h-4 w-4" /> Todos los planes</label>
            {!f.todos && activos.map((p) => (
              <label key={p.id} className="flex items-center gap-2 rounded-full border border-outline-variant px-3 py-1.5 text-sm"><input type="checkbox" checked={f.sel.includes(p.id)} onChange={() => togglePlan(p.id)} className="h-4 w-4" /> {p.nombre}</label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-3">
          <div><label htmlFor="prt" className="mb-1.5 block text-sm font-medium">Tipo de descuento</label>
            <select id="prt" value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value as Promocion["tipo"] })} className={campo}><option value="porcentaje">Porcentaje (%)</option><option value="monto">Monto fijo (S/)</option></select></div>
          <div><label htmlFor="prv" className="mb-1.5 block text-sm font-medium">Descuento</label>
            <NumInput id="prv" min={0} max={f.tipo === "porcentaje" ? 100 : undefined} step="0.01" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value })} className={campo} /></div>
          <div><label htmlFor="pra" className="mb-1.5 block text-sm font-medium">Aplica a</label>
            <select id="pra" value={f.aplicaA} onChange={(e) => setF({ ...f, aplicaA: e.target.value as Promocion["aplicaA"] })} className={campo}><option value="nuevos">Solo socios nuevos</option><option value="todos">Nuevos y renovaciones</option></select></div>
        </div>
        {f.tipo === "porcentaje" && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-on-surface-variant">Rápido:</span>
            {[50, 30, 20, 10].map((n) => <button key={n} type="button" onClick={() => setF({ ...f, valor: String(n) })} className="rounded-full border border-outline-variant px-3 py-1 hover:bg-surface-container-low">{n} %{n === 50 ? " (mitad de precio)" : ""}</button>)}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="prd" className="mb-1.5 block text-sm font-medium">Desde</label><input id="prd" type="date" value={f.desde} onChange={(e) => setF({ ...f, desde: e.target.value })} className={campo} /></div>
          <div><label htmlFor="prh" className="mb-1.5 block text-sm font-medium">Hasta</label><input id="prh" type="date" value={f.hasta} onChange={(e) => setF({ ...f, hasta: e.target.value })} className={campo} /></div>
        </div>
        {ejemplo && Number(f.valor) > 0 && (
          <p className="rounded-lg bg-surface-container-low px-4 py-3 text-sm">
            Ejemplo: <strong>{ejemplo.nombre}</strong> {soles(ejemplo.precio)} → <strong>{soles(precioFinal(ejemplo.precio, { id: "", nombre: "", planIds: [], tipo: f.tipo, valor: Number(f.valor), desde: "", hasta: "", aplicaA: f.aplicaA, activa: true }))}</strong>
          </p>
        )}
        {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
        {ok && <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok}</p>}
        <button type="submit" className="rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange">Crear promoción</button>
      </form>

      <section className="card" aria-labelledby="h-promos">
        <h2 id="h-promos" className="mb-4 text-xl font-semibold">Promociones <span className="text-base font-normal text-on-surface-variant">({c.promociones.length})</span></h2>
        {c.promociones.length === 0 && <p className="text-on-surface-variant">Aún no hay promociones.</p>}
        <ul className="divide-y divide-[#EDF2F7]">
          {c.promociones.map((p) => {
            const [txt, cls] = chip[estadoPromo(p)];
            return (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-semibold">{p.nombre}
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{txt}</span>
                    <span className="rounded-full bg-brand-amber/30 px-2.5 py-0.5 text-xs font-semibold text-[#6b4100]">{etiquetaDescuento(p)}</span>
                  </p>
                  <p className="text-sm text-on-surface-variant">{nombrePlanes(p)} · {fecha(p.desde)} al {fecha(p.hasta)} · {p.aplicaA === "nuevos" ? "Solo socios nuevos" : "Nuevos y renovaciones"}</p>
                </div>
                <button onClick={() => c.togglePromocion(p.id)} className="rounded-lg border border-outline-variant px-3 py-1.5 text-sm font-semibold hover:bg-surface-container-low">{p.activa ? "Desactivar" : "Activar"}</button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
