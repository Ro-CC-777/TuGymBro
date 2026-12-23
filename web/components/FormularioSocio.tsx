"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useGym } from "@/lib/store";
import { objetivos } from "@/lib/ejercicios";

const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
type Form = { tipoDocumento: string; nroDocumento: string; nombres: string; apellidos: string; fechaNacimiento: string; sexo: string; telefono: string; objetivo: string };

export default function FormularioSocio({ id }: { id: string }) {
  const c = useGym();
  const s = c.socios.find((x) => x.id === id);
  const [f, setF] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [confirmar, setConfirmar] = useState(false);

  useEffect(() => {
    if (s && !f) setF({ tipoDocumento: s.tipoDocumento, nroDocumento: s.nroDocumento, nombres: s.nombres, apellidos: s.apellidos, fechaNacimiento: s.fechaNacimiento, sexo: s.sexo ?? "", telefono: s.telefono === "—" ? "" : s.telefono, objetivo: s.objetivo });
  }, [s, f]);

  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;
  if (!s) return <p>Socio no encontrado. <Link href="/socios" className="font-semibold text-primary">Volver</Link></p>;
  if (!f) return null;
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const baja = s.estado === "inactivo";

  function guardar(e: React.FormEvent) {
    e.preventDefault(); setError(""); setOk("");
    if (!f) return;
    if (f.tipoDocumento === "DNI" && !/^\d{8}$/.test(f.nroDocumento)) return setError("El DNI debe tener 8 dígitos.");
    if (f.tipoDocumento !== "DNI" && f.nroDocumento.trim().length < 5) return setError("Ingresa un número de documento válido.");
    if (!f.nombres.trim() || !f.apellidos.trim()) return setError("Ingresa nombres y apellidos.");
    if (!f.fechaNacimiento || new Date(f.fechaNacimiento) > new Date()) return setError("Ingresa una fecha de nacimiento válida.");
    const r = c.actualizarSocio(id, {
      tipoDocumento: f.tipoDocumento, nroDocumento: f.nroDocumento.trim(), nombres: f.nombres.trim(), apellidos: f.apellidos.trim(),
      fechaNacimiento: f.fechaNacimiento, sexo: (f.sexo || undefined) as "M" | "F" | "O" | undefined, telefono: f.telefono.trim() || "—", objetivo: f.objetivo,
    });
    setOk(r.ok ? "Cambios guardados." : ""); if (!r.ok) setError(r.error);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={guardar} noValidate className="card space-y-4" aria-label="Editar socio">
        <div className="grid grid-cols-3 gap-3">
          <div><label htmlFor="td" className="mb-1.5 block text-sm font-medium">Documento</label>
            <select id="td" value={f.tipoDocumento} onChange={set("tipoDocumento")} className={campo}><option>DNI</option><option>CE</option><option>PASAPORTE</option></select></div>
          <div className="col-span-2"><label htmlFor="nd" className="mb-1.5 block text-sm font-medium">Número</label>
            <input id="nd" value={f.nroDocumento} onChange={set("nroDocumento")} inputMode="numeric" className={campo} /></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="nom" className="mb-1.5 block text-sm font-medium">Nombres</label><input id="nom" value={f.nombres} onChange={set("nombres")} className={campo} /></div>
          <div><label htmlFor="ape" className="mb-1.5 block text-sm font-medium">Apellidos</label><input id="ape" value={f.apellidos} onChange={set("apellidos")} className={campo} /></div>
          <div><label htmlFor="fn" className="mb-1.5 block text-sm font-medium">Fecha de nacimiento</label><input id="fn" type="date" value={f.fechaNacimiento} onChange={set("fechaNacimiento")} className={campo} /></div>
          <div><label htmlFor="sx" className="mb-1.5 block text-sm font-medium">Sexo</label>
            <select id="sx" value={f.sexo} onChange={set("sexo")} className={campo}><option value="">Sin indicar</option><option value="F">Femenino</option><option value="M">Masculino</option><option value="O">Otro</option></select></div>
          <div><label htmlFor="tel" className="mb-1.5 block text-sm font-medium">Teléfono</label><input id="tel" type="tel" value={f.telefono} onChange={set("telefono")} className={campo} /></div>
          <div><label htmlFor="obj" className="mb-1.5 block text-sm font-medium">Objetivo</label>
            <select id="obj" value={f.objetivo} onChange={set("objetivo")} className={campo}>{objetivos.map((o) => <option key={o}>{o}</option>)}</select></div>
        </div>
        {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
        {ok && <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok} <Link href={`/socios/${id}`} className="inline-flex items-center gap-1 font-semibold underline"><ArrowLeft className="h-3 w-3" aria-hidden /> Volver a la ficha</Link></p>}
        <button type="submit" className="rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange">Guardar cambios</button>
      </form>

      <section className="card" aria-labelledby="h-baja">
        <h2 id="h-baja" className="text-xl font-semibold">{baja ? "Socio dado de baja" : "Dar de baja"}</h2>
        <p className="mb-4 mt-1 text-sm text-on-surface-variant">
          {baja ? "No puede ingresar al gimnasio hasta que lo reactives. Su historial se conserva."
                : "El socio deja de poder ingresar, pero su historial, pagos y rutinas se conservan. Puedes reactivarlo cuando quieras."}
        </p>
        {!confirmar ? (
          <button onClick={() => setConfirmar(true)} className={`rounded-lg border px-4 py-2.5 font-semibold ${baja ? "border-primary-container text-primary hover:bg-primary-fixed/40" : "border-garnet text-garnet hover:bg-garnet-tint"}`}>
            {baja ? "Reactivar socio" : "Dar de baja"}
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium">¿Confirmas {baja ? "reactivar" : "la baja de"} a {s.nombres} {s.apellidos}?</span>
            <button onClick={() => { c.cambiarEstadoSocio(id, baja ? "activo" : "inactivo"); setConfirmar(false); }} className="rounded-lg bg-garnet px-4 py-2 font-semibold text-white hover:opacity-90">Sí, confirmar</button>
            <button onClick={() => setConfirmar(false)} className="rounded-lg border border-outline-variant px-4 py-2 font-semibold hover:bg-surface-container-low">Cancelar</button>
          </div>
        )}
      </section>
    </div>
  );
}
