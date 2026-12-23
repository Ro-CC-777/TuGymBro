"use client";
import { useState } from "react";
import Link from "next/link";
import { useGym } from "@/lib/store";
import { objetivos } from "@/lib/ejercicios";
import { edad, soles } from "@/lib/format";
import { etiquetaDescuento, precioFinal, promosAplicables } from "@/lib/promos";
import ChipMembresia from "./ChipMembresia";

const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
const metodos = ["Efectivo", "Yape / Plin", "Tarjeta", "Transferencia"];
const vacio = { tipoDocumento: "DNI", nroDocumento: "", nombres: "", apellidos: "", fechaNacimiento: "", sexo: "", telefono: "", objetivo: objetivos[0], planId: "", promocionId: "", metodo: metodos[0], consentimiento: false, ingresarAhora: false };

export default function RegistroSocios() {
  const c = useGym();
  const [f, setF] = useState(vacio);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [q, setQ] = useState("");
  const [planRenov, setPlanRenov] = useState("");
  const [promoRenov, setPromoRenov] = useState("");
  const [bajas, setBajas] = useState(false);
  const [metodoRenov, setMetodoRenov] = useState(metodos[0]);
  const [okLista, setOkLista] = useState("");
  const planes = c.planes.filter((p) => p.activo);
  const planSel = planes.some((p) => p.id === f.planId) ? f.planId : planes[0]?.id ?? "";
  const renovSel = planes.some((p) => p.id === planRenov) ? planRenov : planes[0]?.id ?? "";
  const aplicables = promosAplicables(c.promociones, planSel, true);
  const promoSel = aplicables.some((p) => p.id === f.promocionId) ? f.promocionId : "";
  const planObj = planes.find((p) => p.id === planSel);
  const promoObj = aplicables.find((p) => p.id === promoSel);
  const total = planObj ? precioFinal(planObj.precio, promoObj) : 0;
  const renovAplic = promosAplicables(c.promociones, renovSel, false);
  const renovPromoSel = renovAplic.some((p) => p.id === promoRenov) ? promoRenov : "";
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  function enviar(e: React.FormEvent) {
    e.preventDefault(); setError(""); setOk("");
    if (f.tipoDocumento === "DNI" && !/^\d{8}$/.test(f.nroDocumento)) return setError("El DNI debe tener 8 dígitos.");
    if (f.tipoDocumento !== "DNI" && f.nroDocumento.trim().length < 5) return setError("Ingresa un número de documento válido.");
    if (!f.nombres.trim() || !f.apellidos.trim()) return setError("Ingresa nombres y apellidos.");
    if (!f.fechaNacimiento || new Date(f.fechaNacimiento) > new Date()) return setError("Ingresa una fecha de nacimiento válida.");
    if (!f.sexo) return setError("Selecciona el sexo.");
    if (!f.consentimiento) return setError("Se requiere el consentimiento de tratamiento de datos (Ley N.º 29733).");
    if (!planSel) return setError("No hay planes activos. Crea uno en Configuración.");
    const r = c.registrarSocio({
      tipoDocumento: f.tipoDocumento, nroDocumento: f.nroDocumento.trim(), nombres: f.nombres.trim(), apellidos: f.apellidos.trim(),
      fechaNacimiento: f.fechaNacimiento, sexo: f.sexo as "M" | "F" | "O", telefono: f.telefono.trim() || "—", objetivo: f.objetivo,
    }, { planId: planSel, metodo: f.metodo, promocionId: promoSel || undefined });
    if (!r.ok) return setError(r.error);
    let msg = `Socio ${r.socio.nombres} ${r.socio.apellidos} registrado con plan ${planes.find((p) => p.id === planSel)?.nombre}.`;
    if (f.ingresarAhora) {
      const a = c.registrarIngreso({ socioId: r.socio.id, entrenadorId: "libre" });
      msg += a.ok ? " Ingreso registrado." : ` No se pudo registrar el ingreso: ${a.error}`;
    }
    setOk(msg); setF(vacio);
  }

  function renovar(id: string) {
    setOkLista("");
    const r = c.renovar(id, renovSel, metodoRenov, renovPromoSel || undefined);
    setOkLista(r.ok ? `Membresía de ${r.socio.nombres} ${r.socio.apellidos} renovada.` : r.error);
  }

  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;
  const lista = [...c.socios]
    .filter((s) => bajas || s.estado === "activo")
    .sort((a, b) => (b.registradoEn ?? "").localeCompare(a.registradoEn ?? ""))
    .filter((s) => `${s.nombres} ${s.apellidos} ${s.nroDocumento}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={enviar} noValidate className="card space-y-4" aria-label="Registrar socio nuevo">
        <h2 className="text-xl font-semibold">Registrar socio nuevo</h2>
        <div className="grid grid-cols-3 gap-3">
          <div><label htmlFor="td" className="mb-1.5 block text-sm font-medium">Documento</label>
            <select id="td" value={f.tipoDocumento} onChange={set("tipoDocumento")} className={campo}><option>DNI</option><option>CE</option><option>PASAPORTE</option></select></div>
          <div className="col-span-2"><label htmlFor="nd" className="mb-1.5 block text-sm font-medium">Número <span className="text-garnet">*</span></label>
            <input id="nd" value={f.nroDocumento} onChange={set("nroDocumento")} inputMode="numeric" className={campo} /></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="nom" className="mb-1.5 block text-sm font-medium">Nombres <span className="text-garnet">*</span></label><input id="nom" value={f.nombres} onChange={set("nombres")} className={campo} /></div>
          <div><label htmlFor="ape" className="mb-1.5 block text-sm font-medium">Apellidos <span className="text-garnet">*</span></label><input id="ape" value={f.apellidos} onChange={set("apellidos")} className={campo} /></div>
          <div><label htmlFor="fn" className="mb-1.5 block text-sm font-medium">Fecha de nacimiento <span className="text-garnet">*</span></label><input id="fn" type="date" value={f.fechaNacimiento} onChange={set("fechaNacimiento")} className={campo} /></div>
          <div><label htmlFor="sx" className="mb-1.5 block text-sm font-medium">Sexo <span className="text-garnet">*</span></label>
            <select id="sx" value={f.sexo} onChange={set("sexo")} className={campo}><option value="">Selecciona…</option><option value="F">Femenino</option><option value="M">Masculino</option><option value="O">Otro</option></select></div>
          <div><label htmlFor="tel" className="mb-1.5 block text-sm font-medium">Teléfono</label><input id="tel" type="tel" value={f.telefono} onChange={set("telefono")} className={campo} /></div>
          <div><label htmlFor="obj" className="mb-1.5 block text-sm font-medium">Objetivo</label>
            <select id="obj" value={f.objetivo} onChange={set("objetivo")} className={campo}>{objetivos.map((o) => <option key={o}>{o}</option>)}</select></div>
        </div>
        <div className="rounded-lg bg-surface-container-low p-4">
          <p className="mb-3 text-sm font-medium">Membresía y pago</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={planSel} onChange={set("planId")} aria-label="Plan" className={campo}>{planes.map((p) => <option key={p.id} value={p.id}>{p.nombre} — {soles(p.precio)}</option>)}</select>
            <select value={f.metodo} onChange={set("metodo")} aria-label="Método de pago" className={campo}>{metodos.map((m) => <option key={m}>{m}</option>)}</select>
          </div>
          <select value={promoSel} onChange={set("promocionId")} aria-label="Promoción" className={`${campo} mt-3`}>
            <option value="">{aplicables.length ? "Sin promoción (hay promociones disponibles)" : "Sin promoción"}</option>
            {aplicables.map((p) => <option key={p.id} value={p.id}>{p.nombre} ({etiquetaDescuento(p)})</option>)}
          </select>
          <p className="mt-3 text-sm">Total a cobrar: <strong className="text-lg">{soles(total)}</strong>{promoObj && planObj && <span className="text-on-surface-variant"> (precio de lista {soles(planObj.precio)})</span>}</p>
          <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={f.ingresarAhora} onChange={(e) => setF({ ...f, ingresarAhora: e.target.checked })} className="h-4 w-4" /> Registrar su ingreso ahora (entrenamiento libre)</label>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={f.consentimiento} onChange={(e) => setF({ ...f, consentimiento: e.target.checked })} className="mt-1 h-4 w-4" />
          <span>El socio autoriza el tratamiento de sus datos personales y de salud (Ley N.º 29733). <span className="text-garnet">*</span></span>
        </label>
        {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
        {ok && <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok}</p>}
        <button type="submit" className="rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange">Registrar y cobrar</button>
      </form>

      <section className="card" aria-labelledby="h-reg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="h-reg" className="text-xl font-semibold">Socios <span className="text-base font-normal text-on-surface-variant">({c.socios.length})</span></h2>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nombre o DNI" aria-label="Buscar socio" className={`${campo} max-w-[14rem] py-2`} />
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-surface-container-low p-3 text-sm">
          <span className="font-medium">Renovar con:</span>
          <select value={renovSel} onChange={(e) => setPlanRenov(e.target.value)} aria-label="Plan de renovación" className="rounded-lg border border-outline-variant bg-white px-3 py-1.5">{planes.map((p) => <option key={p.id} value={p.id}>{p.nombre} ({soles(p.precio)})</option>)}</select>
          <select value={renovPromoSel} onChange={(e) => setPromoRenov(e.target.value)} aria-label="Promoción de renovación" className="rounded-lg border border-outline-variant bg-white px-3 py-1.5">
            <option value="">Sin promoción</option>
            {renovAplic.map((p) => <option key={p.id} value={p.id}>{p.nombre} ({etiquetaDescuento(p)})</option>)}
          </select>
          <select value={metodoRenov} onChange={(e) => setMetodoRenov(e.target.value)} aria-label="Método de pago" className="rounded-lg border border-outline-variant bg-white px-3 py-1.5">{metodos.map((m) => <option key={m}>{m}</option>)}</select>
        </div>
        <label className="mb-3 flex items-center gap-2 text-sm text-on-surface-variant"><input type="checkbox" checked={bajas} onChange={(e) => setBajas(e.target.checked)} className="h-4 w-4" /> Mostrar socios de baja</label>
        {okLista && <p role="status" className="mb-3 rounded-lg bg-brand-sky/40 px-4 py-2 text-sm font-medium text-brand-navy">{okLista}</p>}
        <ul className="divide-y divide-[#EDF2F7]">
          {lista.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <Link href={`/socios/${s.id}`} className="font-semibold hover:underline">{s.apellidos}, {s.nombres}</Link>
                <p className="text-sm text-on-surface-variant">{s.tipoDocumento} {s.nroDocumento} · {edad(s.fechaNacimiento)} años</p>
              </div>
              <div className="flex items-center gap-2">
                {s.registradoEn && <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-xs font-semibold text-primary">Nuevo</span>}
                <ChipMembresia vence={s.membresia?.vence} baja={s.estado === "inactivo"} />
                <Link href={`/socios/${s.id}/editar`} className="rounded-lg px-3 py-1 text-sm font-semibold text-primary hover:underline">Editar</Link>
                <button onClick={() => renovar(s.id)} disabled={s.estado === "inactivo"} className="rounded-lg border border-primary-container px-3 py-1 text-sm font-semibold text-primary hover:bg-primary-fixed/40 disabled:opacity-40">Renovar</button>
              </div>
            </li>
          ))}
          {lista.length === 0 && <li className="py-3 text-on-surface-variant">Sin resultados.</li>}
        </ul>
      </section>
    </div>
  );
}
