"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import NumInput from "./NumInput";
import { usePlataforma, type EstadoGym, type GimnasioSaas, type PlanSaas } from "@/lib/plataforma";
import { diasPara, fecha, soles } from "@/lib/format";

const campo = "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
const chipEstado: Record<EstadoGym, [string, string]> = {
  activa: ["Activa", "bg-brand-sky/40 text-brand-navy"],
  prueba: ["En prueba", "bg-brand-amber/30 text-[#6b4100]"],
  morosa: ["Pago pendiente", "bg-brand-orange/25 text-[#7a3b00]"],
  suspendida: ["Suspendida", "bg-garnet-tint text-garnet"],
};

function Kpi({ titulo, valor, nota, alerta }: { titulo: string; valor: string | number; nota?: string; alerta?: boolean }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-on-surface-variant">{titulo}</p>
      <p className={`text-3xl font-bold ${alerta ? "text-garnet" : ""}`}>{valor}</p>
      {nota && <p className="mt-1 text-xs text-on-surface-variant">{nota}</p>}
    </div>
  );
}
function Uso({ valor, max, unidad = "" }: { valor: number; max: number; unidad?: string }) {
  const pct = Math.min(100, (valor / max) * 100);
  const color = pct >= 90 ? "bg-garnet" : pct >= 75 ? "bg-brand-amber" : "bg-brand-teal";
  return (
    <div className="min-w-[110px]">
      <p className="text-sm">{valor.toLocaleString("es-PE")}{unidad} <span className="text-on-surface-variant">/ {max.toLocaleString("es-PE")}{unidad}</span></p>
      <div className="mt-1 h-1.5 rounded-full bg-surface-container"><div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export default function Plataforma() {
  const p = usePlataforma();
  const [tab, setTab] = useState<"gimnasios" | "planes">("gimnasios");
  const [crear, setCrear] = useState(false);
  const [f, setF] = useState({ nombre: "", ruc: "", ciudad: "", contacto: "", planId: "basico" });
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [ef, setEf] = useState({ precio: "", maxUsuarios: "", maxSocios: "", maxGB: "" });

  const plan = (id: string) => p.planes.find((x) => x.id === id)!;
  const activas = p.gimnasios.filter((g) => g.estado === "activa");
  const mrr = activas.reduce((t, g) => t + plan(g.planId).precio, 0);
  const enRiesgo = p.gimnasios.filter((g) => g.estado === "morosa").reduce((t, g) => t + plan(g.planId).precio, 0);
  const problemas = p.gimnasios.filter((g) => g.estado === "morosa" || g.estado === "suspendida").length;

  // Lo que requiere atención ahora, sin tener que revisar la tabla completa.
  const atencion: { id: string; texto: string }[] = [];
  p.gimnasios.forEach((g) => {
    const pl = plan(g.planId);
    if (g.estado === "morosa") atencion.push({ id: g.id + "m", texto: `${g.nombre}: cobro vencido hace ${-diasPara(g.proximoCobro)} días` });
    if (g.estado === "prueba" && g.pruebaHasta && diasPara(g.pruebaHasta) <= 5) atencion.push({ id: g.id + "p", texto: `${g.nombre}: la prueba termina en ${Math.max(0, diasPara(g.pruebaHasta))} días` });
    if (g.estado !== "suspendida" && (g.socios / pl.maxSocios >= 0.9 || g.usuarios / pl.maxUsuarios >= 1)) atencion.push({ id: g.id + "u", texto: `${g.nombre}: está llegando al límite de su plan ${pl.nombre}` });
  });

  function enviar(e: React.FormEvent) {
    e.preventDefault(); setError(""); setOk("");
    const r = p.crearGimnasio(f);
    if (!r.ok) return setError(r.error);
    setOk(`"${r.gimnasio.nombre}" creado con 14 días de prueba. Se enviaría la invitación a ${r.gimnasio.contacto} (simulado).`);
    setF({ nombre: "", ruc: "", ciudad: "", contacto: "", planId: "basico" }); setCrear(false);
  }
  function guardarPlan(id: string) {
    const r = p.guardarPlan(id, { precio: Number(ef.precio), maxUsuarios: Number(ef.maxUsuarios), maxSocios: Number(ef.maxSocios), maxGB: Number(ef.maxGB) });
    if (!r.ok) return setError(r.error);
    setError(""); setEdit(null);
  }
  const fila = (g: GimnasioSaas) => {
    const pl = plan(g.planId);
    const [txt, cls] = chipEstado[g.estado];
    return (
      <tr key={g.id} className="align-top">
        <td className="py-3 pr-3">
          <p className="font-semibold">{g.nombre}</p>
          <p className="text-xs text-on-surface-variant">{g.ciudad} · RUC {g.ruc}</p>
        </td>
        <td className="pr-3">
          <select aria-label={`Plan de ${g.nombre}`} value={g.planId} onChange={(e) => p.cambiarPlan(g.id, e.target.value)} className="rounded-lg border border-outline-variant bg-white px-2 py-1.5 text-sm">
            {p.planes.map((x) => <option key={x.id} value={x.id}>{x.nombre} · {soles(x.precio)}</option>)}
          </select>
        </td>
        <td className="pr-3">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{txt}</span>
          <p className="mt-1 text-xs text-on-surface-variant">{g.estado === "prueba" && g.pruebaHasta ? `Prueba hasta ${fecha(g.pruebaHasta)}` : `Próximo cobro ${fecha(g.proximoCobro)}`}</p>
        </td>
        <td className="pr-3"><Uso valor={g.socios} max={pl.maxSocios} /></td>
        <td className="pr-3"><Uso valor={g.usuarios} max={pl.maxUsuarios} /></td>
        <td className="pr-3"><Uso valor={g.almacenamientoGB} max={pl.maxGB} unidad=" GB" /></td>
        <td>
          <div className="flex flex-wrap gap-2">
            {g.estado !== "activa" && g.estado !== "suspendida" && <button onClick={() => p.registrarPago(g.id)} className="rounded-lg bg-brand-amber px-3 py-1.5 text-sm font-semibold text-brand-navy hover:bg-brand-orange">Registrar pago</button>}
            {g.estado === "activa" && <button onClick={() => p.registrarPago(g.id)} className="rounded-lg border border-primary-container px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-fixed/40">Registrar pago</button>}
            {g.estado === "suspendida"
              ? <button onClick={() => p.registrarPago(g.id)} className="rounded-lg bg-brand-amber px-3 py-1.5 text-sm font-semibold text-brand-navy hover:bg-brand-orange">Reactivar con pago</button>
              : <button onClick={() => p.cambiarEstado(g.id, "suspendida")} className="rounded-lg border border-garnet px-3 py-1.5 text-sm font-semibold text-garnet hover:bg-garnet-tint">Suspender</button>}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo="Gimnasios activos" valor={activas.length} nota={`${p.gimnasios.length} en total`} />
        <Kpi titulo="En prueba" valor={p.gimnasios.filter((g) => g.estado === "prueba").length} nota="14 días gratis" />
        <Kpi titulo="Con problemas" valor={problemas} nota="Pago pendiente o suspendidos" alerta={problemas > 0} />
        <Kpi titulo="Ingreso mensual (MRR)" valor={soles(mrr)} nota={enRiesgo > 0 ? `${soles(enRiesgo)} en riesgo por pagos pendientes` : "Sin pagos pendientes"} />
      </div>

      {atencion.length > 0 && (
        <section className="card" aria-label="Requiere atención">
          <h2 className="mb-3 text-lg font-semibold">Requiere atención</h2>
          <ul className="space-y-1.5 text-sm">{atencion.slice(0, 5).map((a) => <li key={a.id} className="flex gap-2"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-orange" aria-hidden />{a.texto}</li>)}</ul>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Plataforma">
          {([["gimnasios", "Gimnasios"], ["planes", "Planes de plataforma"]] as const).map(([id, txt]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-lg px-5 py-2.5 font-semibold ${tab === id ? "bg-brand-navy text-white" : "border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"}`}>{txt}</button>
          ))}
        </div>
        {tab === "gimnasios" && <button onClick={() => { setCrear(!crear); setError(""); setOk(""); }} className="rounded-lg bg-brand-amber px-5 py-2.5 font-semibold text-brand-navy hover:bg-brand-orange">{crear ? "Cancelar" : "Nuevo gimnasio"}</button>}
      </div>

      {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
      {ok && <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok}</p>}

      {tab === "gimnasios" && crear && (
        <form onSubmit={enviar} className="card space-y-4" aria-label="Nuevo gimnasio">
          <h2 className="text-xl font-semibold">Alta de gimnasio</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="gn" className="mb-1.5 block text-sm font-medium">Nombre <span className="text-garnet">*</span></label><input id="gn" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} className={campo} /></div>
            <div><label htmlFor="gr" className="mb-1.5 block text-sm font-medium">RUC <span className="text-garnet">*</span></label><input id="gr" inputMode="numeric" maxLength={11} value={f.ruc} onChange={(e) => setF({ ...f, ruc: e.target.value.replace(/\D/g, "") })} className={campo} /></div>
            <div><label htmlFor="gc" className="mb-1.5 block text-sm font-medium">Ciudad</label><input id="gc" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} className={campo} /></div>
            <div><label htmlFor="ge" className="mb-1.5 block text-sm font-medium">Correo del administrador <span className="text-garnet">*</span></label><input id="ge" type="email" value={f.contacto} onChange={(e) => setF({ ...f, contacto: e.target.value })} className={campo} /></div>
            <div><label htmlFor="gp" className="mb-1.5 block text-sm font-medium">Plan</label>
              <select id="gp" value={f.planId} onChange={(e) => setF({ ...f, planId: e.target.value })} className={campo}>{p.planes.map((x) => <option key={x.id} value={x.id}>{x.nombre} · {soles(x.precio)}/mes</option>)}</select></div>
          </div>
          <p className="text-sm text-on-surface-variant">Empieza con 14 días de prueba. El administrador recibe una invitación para crear su contraseña y configurar sus planes de membresía.</p>
          <button type="submit" className="rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange">Crear gimnasio</button>
        </form>
      )}

      {tab === "gimnasios" ? (
        <section className="card" aria-label="Gimnasios">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead><tr className="border-b border-outline-variant text-on-surface-variant"><th className="py-2 font-medium">Gimnasio</th><th className="font-medium">Plan</th><th className="font-medium">Estado</th><th className="font-medium">Socios</th><th className="font-medium">Usuarios</th><th className="font-medium">Almacenamiento</th><th className="font-medium">Acciones</th></tr></thead>
              <tbody className="divide-y divide-[#EDF2F7]">{p.gimnasios.map(fila)}</tbody>
            </table>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-on-surface-variant"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> Privacidad: este panel solo muestra cifras de uso. Nunca da acceso a socios, salud, evaluaciones ni fotos. Para dar soporte, el gimnasio debe autorizar un acceso temporal que queda en su bitácora (próxima fase).</p>
        </section>
      ) : (
        <section className="card" aria-label="Planes de plataforma">
          <h2 className="mb-4 text-xl font-semibold">Planes que vendes a los gimnasios</h2>
          <ul className="divide-y divide-[#EDF2F7]">
            {p.planes.map((x: PlanSaas) => (
              <li key={x.id} className="py-3">
                {edit === x.id ? (
                  <div className="flex flex-wrap items-end gap-2">
                    <span className="w-28 font-semibold">{x.nombre}</span>
                    {([["precio", "Precio S/"], ["maxUsuarios", "Usuarios"], ["maxSocios", "Socios"], ["maxGB", "GB"]] as const).map(([k, l]) => (
                      <label key={k} className="text-xs text-on-surface-variant">{l}<NumInput min={0} value={ef[k]} onChange={(e) => setEf({ ...ef, [k]: e.target.value })} className={`${campo} w-28`} /></label>
                    ))}
                    <button onClick={() => guardarPlan(x.id)} className="rounded-lg bg-brand-amber px-4 py-2.5 font-semibold text-brand-navy hover:bg-brand-orange">Guardar</button>
                    <button onClick={() => setEdit(null)} className="rounded-lg border border-outline-variant px-4 py-2.5 font-semibold hover:bg-surface-container-low">Cancelar</button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{x.nombre} <span className="font-normal text-on-surface-variant">· {soles(x.precio)} al mes</span></p>
                      <p className="text-sm text-on-surface-variant">Hasta {x.maxUsuarios} usuarios · {x.maxSocios.toLocaleString("es-PE")} socios · {x.maxGB} GB</p>
                    </div>
                    <button onClick={() => { setEdit(x.id); setEf({ precio: String(x.precio), maxUsuarios: String(x.maxUsuarios), maxSocios: String(x.maxSocios), maxGB: String(x.maxGB) }); setError(""); }} className="rounded-lg border border-primary-container px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-fixed/40">Editar</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-on-surface-variant">Los precios son provisionales. Los límites se aplican por gimnasio; al acercarse al tope aparece en "Requiere atención".</p>
        </section>
      )}
    </div>
  );
}
