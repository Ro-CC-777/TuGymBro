"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import { useGym } from "@/lib/store";
import { estadoMembresia, hoyISO, soles } from "@/lib/format";
import { puedeOperar } from "@/lib/roles";
import type { Ingreso, Rol } from "@/lib/types";

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
const chip: Record<Ingreso["estado"], string> = { espera: "bg-primary-fixed text-primary", atendiendo: "bg-brand-sky/40 text-brand-navy", atendido: "bg-surface-container text-on-surface-variant" };
const etiqueta = (libre: boolean): Record<Ingreso["estado"], string> =>
  libre ? { espera: "En sala", atendiendo: "En sala", atendido: "Salió" } : { espera: "Esperando entrenador", atendiendo: "Con entrenador", atendido: "Finalizó" };
const btn = "rounded-lg border border-primary-container px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-fixed/40";

function Kpi({ titulo, valor, alerta }: { titulo: string; valor: string | number; alerta?: boolean }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-on-surface-variant">{titulo}</p>
      <p className={`text-3xl font-bold ${alerta ? "text-garnet" : ""}`}>{valor}</p>
    </div>
  );
}

export default function ControlAcceso({ modo, entrenadorId }: { modo: Rol; entrenadorId?: string }) {
  const c = useGym();
  const router = useRouter();
  const operador = puedeOperar(modo);
  const [ahora, setAhora] = useState(() => Date.now());
  const [texto, setTexto] = useState("");
  const [entrenador, setEntrenador] = useState("libre");
  const [nota, setNota] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 30000); return () => clearInterval(t); }, []);
  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;

  const visibles = operador ? c.entrenadores : c.entrenadores.filter((e) => e.id === entrenadorId);
  const activos = c.entrenadores.filter((e) => e.activo);
  const dentro = (id: string) => c.ingresos.filter((i) => i.entrenadorId === id && i.estado !== "atendido").length;
  const enSala = c.ingresos.filter((i) => i.estado !== "atendido").length;
  const porVencer = c.socios.filter((s) => s.estado === "activo" && estadoMembresia(s.membresia?.vence) === "por_vencer").length;
  const vencidas = c.socios.filter((s) => s.estado === "activo" && estadoMembresia(s.membresia?.vence) === "vencida").length;
  const cobrosHoy = c.pagos.filter((p) => p.fecha === hoyISO()).reduce((t, p) => t + p.monto, 0);

  function registrar(e: React.FormEvent) {
    e.preventDefault(); setOk(""); setError("");
    const doc = texto.split("—")[0].trim();
    const s = c.socios.find((x) => x.nroDocumento === doc);
    if (!s) return setError("Elige un socio de la lista. Si es nuevo, regístralo primero.");
    const r = c.registrarIngreso({ socioId: s.id, entrenadorId: entrenador, nota: nota.trim() || undefined });
    if (!r.ok) return setError(r.error);
    setOk(`Ingreso de ${s.nombres} ${s.apellidos} registrado (turno ${String(r.ingreso.ticket).padStart(3, "0")}).${r.aviso ? " " + r.aviso : ""}`);
    setTexto(""); setNota("");
  }

  return (
    <div className="space-y-6">
      {operador && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <Kpi titulo="En sala ahora" valor={enSala} />
          <Kpi titulo="Ingresos de hoy" valor={c.ingresos.length} />
          <Kpi titulo="Por vencer (7 días)" valor={porVencer} />
          <Kpi titulo="Membresías vencidas" valor={vencidas} alerta={vencidas > 0} />
          {modo === "admin" && <Kpi titulo="Cobros de hoy" valor={soles(cobrosHoy)} />}
        </div>
      )}

      {operador && (
        <section className="card" aria-labelledby="h-ingreso">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="h-ingreso" className="text-xl font-semibold">Registrar ingreso</h2>
            <Link href="/registro" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><UserPlus className="h-4 w-4" aria-hidden /> ¿Socio nuevo o renovación? Ir a Registro</Link>
          </div>
          <form onSubmit={registrar} className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="soc" className="mb-1.5 block text-sm font-medium">Socio (DNI o nombre)</label>
              <input id="soc" list="lista-soc" value={texto} onChange={(e) => setTexto(e.target.value)} className={campo} placeholder="Ej. 48293102" />
              <datalist id="lista-soc">{c.socios.filter((s) => s.estado === "activo").map((s) => <option key={s.id} value={`${s.nroDocumento} — ${s.apellidos}, ${s.nombres}`} />)}</datalist>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="ent" className="mb-1.5 block text-sm font-medium">Entrenador</label>
              <select id="ent" value={entrenador} onChange={(e) => setEntrenador(e.target.value)} className={campo}>
                {activos.map((e) => <option key={e.id} value={e.id}>{e.fijo ? e.nombre : `${e.nombre} (${dentro(e.id)} en cola)`}</option>)}
              </select>
            </div>
            <div className="md:col-span-4">
              <label htmlFor="nota" className="mb-1.5 block text-sm font-medium">Nota (opcional)</label>
              <input id="nota" value={nota} onChange={(e) => setNota(e.target.value)} className={campo} placeholder="Ej. primera sesión" />
            </div>
            <div className="md:col-span-12"><button type="submit" className="rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange">Registrar ingreso</button></div>
          </form>
          {error && <p role="alert" className="mt-4 rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
          {ok && <p role="status" className="mt-4 rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok}</p>}
        </section>
      )}

      <div className={`grid gap-6 ${operador ? "lg:grid-cols-2 xl:grid-cols-3" : ""}`}>
        {visibles.map((en) => {
          const libre = en.fijo === true;
          const lista = c.ingresos.filter((i) => i.entrenadorId === en.id).sort((a, b) => a.llegada.localeCompare(b.llegada));
          const activas = lista.filter((i) => i.estado !== "atendido");
          const hechos = lista.length - activas.length;
          const puedeCambiar = !libre && (operador || en.id === entrenadorId);
          return (
            <section key={en.id} className={`card ${en.activo ? "" : "opacity-70"}`} aria-label={`Cola de ${en.nombre}`}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{en.nombre}</h2>
                  <p className="text-sm text-on-surface-variant">{en.especialidad} · {activas.length} {libre ? "en sala" : "en cola"}</p>
                </div>
                {puedeCambiar ? (
                  <button role="switch" aria-checked={en.activo} onClick={() => c.toggleEntrenador(en.id)} className="flex items-center gap-2 text-sm font-medium">
                    <span className={`relative h-6 w-11 rounded-full transition-colors ${en.activo ? "bg-brand-teal" : "bg-outline-variant"}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${en.activo ? "left-[22px]" : "left-0.5"}`} />
                    </span>
                    {en.activo ? "Activo" : "No disponible"}
                  </button>
                ) : (
                  <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${en.activo ? "bg-brand-sky/40 text-brand-navy" : "bg-surface-container text-on-surface-variant"}`}>{en.activo ? "Activo" : "No disponible"}</span>
                )}
              </div>

              {activas.length === 0 ? (
                <p className="py-4 text-on-surface-variant">{libre ? "Nadie en sala." : "Sin socios en espera."}</p>
              ) : (
                <ol className="divide-y divide-[#EDF2F7]">
                  {activas.map((l, i) => {
                    const s = c.socios.find((x) => x.id === l.socioId);
                    const min = Math.max(0, Math.floor((ahora - new Date(l.llegada).getTime()) / 60000));
                    return (
                      <li key={l.id} className="flex flex-wrap items-center gap-3 py-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-fixed text-sm font-bold text-primary">{i + 1}</span>
                        <div className="min-w-0 flex-1">
                          <Link href={`/socios/${l.socioId}`} className="block truncate font-semibold hover:underline">{s ? `${s.apellidos}, ${s.nombres}` : "Socio"}</Link>
                          <p className="text-xs text-on-surface-variant">T-{String(l.ticket).padStart(3, "0")} · ingresó {hora(l.llegada)} · {min} min{l.nota ? ` · ${l.nota}` : ""}</p>
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${chip[l.estado]}`}>{etiqueta(libre)[l.estado]}</span>
                        {operador && libre && <button className={btn} onClick={() => c.setEstado(l.id, "atendido")}>Registrar salida</button>}
                        {operador && !libre && l.estado === "espera" && (
                          <button onClick={() => c.quitar(l.id)} aria-label="Quitar de la cola" className="rounded p-1 text-outline hover:text-garnet"><X className="h-4 w-4" /></button>
                        )}
                        {!operador && l.estado === "espera" && (
                          <button className={btn} onClick={() => { c.setEstado(l.id, "atendiendo"); router.push(`/socios/${l.socioId}`); }}>Atender</button>
                        )}
                        {!operador && l.estado === "atendiendo" && (
                          <>
                            <Link className={btn} href={`/socios/${l.socioId}`}>Abrir ficha</Link>
                            <button className={btn} onClick={() => c.setEstado(l.id, "atendido")}>Finalizar</button>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
              {hechos > 0 && <p className="mt-3 text-sm text-on-surface-variant">{libre ? "Salidas de hoy" : "Atendidos hoy"}: {hechos}</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
