"use client";
import { useState } from "react";
import { useGym } from "@/lib/store";
import NumInput from "./NumInput";
import { soles } from "@/lib/format";

const campo = "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
const duraciones = [["Pase del día", 0], ["1 mes", 30], ["3 meses", 90], ["6 meses", 180], ["1 año", 365]] as const;
const duracion = (d: number) => (d === 0 ? "Pase del día" : `${d} días`);
type F = { nombre: string; dias: string; precio: string };

export default function ConfigPlanes() {
  const c = useGym();
  const [nuevo, setNuevo] = useState<F>({ nombre: "", dias: "30", precio: "" });
  const [edit, setEdit] = useState<string | null>(null);
  const [ef, setEf] = useState<F>({ nombre: "", dias: "", precio: "" });
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;

  function crear(e: React.FormEvent) {
    e.preventDefault(); setError(""); setOk("");
    const r = c.guardarPlan({ nombre: nuevo.nombre, dias: Number(nuevo.dias), precio: Number(nuevo.precio) });
    if (!r.ok) return setError(r.error);
    setOk(`Plan "${r.plan.nombre}" creado.`); setNuevo({ nombre: "", dias: "30", precio: "" });
  }
  function guardarEdicion(id: string) {
    setError(""); setOk("");
    const r = c.guardarPlan({ id, nombre: ef.nombre, dias: Number(ef.dias), precio: Number(ef.precio) });
    if (!r.ok) return setError(r.error);
    setOk(`Plan "${r.plan.nombre}" actualizado.`); setEdit(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={crear} className="card space-y-4" aria-label="Crear plan">
        <h2 className="text-xl font-semibold">Nuevo plan de membresía</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label htmlFor="pn" className="mb-1.5 block text-sm font-medium">Nombre</label><input id="pn" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} placeholder="Ej. Plan estudiante" className={campo} /></div>
          <div><label htmlFor="pd" className="mb-1.5 block text-sm font-medium">Duración (días)</label><NumInput id="pd" type="number" min={0} value={nuevo.dias} onChange={(e) => setNuevo({ ...nuevo, dias: e.target.value })} className={campo} /></div>
          <div><label htmlFor="pp" className="mb-1.5 block text-sm font-medium">Precio (S/)</label><NumInput id="pp" type="number" min={0} step="0.01" value={nuevo.precio} onChange={(e) => setNuevo({ ...nuevo, precio: e.target.value })} className={campo} /></div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-on-surface-variant">Duración rápida:</span>
          {duraciones.map(([t, d]) => <button key={t} type="button" onClick={() => setNuevo({ ...nuevo, dias: String(d) })} className="rounded-full border border-outline-variant px-3 py-1 hover:bg-surface-container-low">{t}</button>)}
        </div>
        <button type="submit" className="rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange">Crear plan</button>
      </form>

      {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
      {ok && <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok}</p>}

      <section className="card" aria-labelledby="h-planes">
        <h2 id="h-planes" className="mb-4 text-xl font-semibold">Planes <span className="text-base font-normal text-on-surface-variant">({c.planes.length})</span></h2>
        <ul className="divide-y divide-[#EDF2F7]">
          {c.planes.map((p) => (
            <li key={p.id} className={`py-3 ${p.activo ? "" : "opacity-60"}`}>
              {edit === p.id ? (
                <div className="flex flex-wrap items-end gap-2">
                  <input value={ef.nombre} onChange={(e) => setEf({ ...ef, nombre: e.target.value })} aria-label="Nombre" className={`${campo} min-w-0 flex-1`} />
                  <NumInput type="number" min={0} value={ef.dias} onChange={(e) => setEf({ ...ef, dias: e.target.value })} aria-label="Duración en días" className={`${campo} w-28`} />
                  <NumInput type="number" min={0} step="0.01" value={ef.precio} onChange={(e) => setEf({ ...ef, precio: e.target.value })} aria-label="Precio" className={`${campo} w-28`} />
                  <button onClick={() => guardarEdicion(p.id)} className="rounded-lg bg-brand-amber px-4 py-2.5 font-semibold text-brand-navy hover:bg-brand-orange">Guardar</button>
                  <button onClick={() => setEdit(null)} className="rounded-lg border border-outline-variant px-4 py-2.5 font-semibold hover:bg-surface-container-low">Cancelar</button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{p.nombre} {!p.activo && <span className="ml-2 rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">Desactivado</span>}</p>
                    <p className="text-sm text-on-surface-variant">{duracion(p.dias)} · {soles(p.precio)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEdit(p.id); setEf({ nombre: p.nombre, dias: String(p.dias), precio: String(p.precio) }); setError(""); setOk(""); }} className="rounded-lg border border-primary-container px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-fixed/40">Editar</button>
                    <button onClick={() => c.togglePlan(p.id)} className="rounded-lg border border-outline-variant px-3 py-1.5 text-sm font-semibold hover:bg-surface-container-low">{p.activo ? "Desactivar" : "Activar"}</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-on-surface-variant">Los cambios de precio o duración se aplican a las próximas ventas; no modifican membresías ya cobradas. Un plan desactivado no aparece al registrar ni renovar, pero se conserva en el historial.</p>
      </section>
    </div>
  );
}
