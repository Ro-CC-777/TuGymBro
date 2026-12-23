"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Copy, Download, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { useGym } from "@/lib/store";
import NumInput from "./NumInput";
import { ejercicios, objetivos } from "@/lib/ejercicios";
import { hoyISO, sumarDias } from "@/lib/format";
import { descargarRutina } from "@/lib/pdf-rutina";
import { gimnasio } from "@/lib/mock-data";
import type { DiaRutina, FilaRutina, Rutina, Socio } from "@/lib/types";

const COLS: { k: keyof FilaRutina; label: string; ancho: string; num?: boolean }[] = [
  { k: "ejercicio", label: "Ejercicio", ancho: "w-[34%]" },
  { k: "series", label: "Series", ancho: "w-[9%]", num: true },
  { k: "reps", label: "Reps", ancho: "w-[10%]" },
  { k: "carga", label: "Carga (kg)", ancho: "w-[11%]", num: true },
  { k: "descanso", label: "Descanso (s)", ancho: "w-[12%]", num: true },
  { k: "nota", label: "Notas", ancho: "w-[24%]" },
];
const vacia = (): FilaRutina => ({ ejercicio: "", series: "3", reps: "10", carga: "", descanso: "60", nota: "" });
const nuevoDia = (n: number): DiaRutina => ({ nombre: `Día ${n}`, foco: "", filas: Array.from({ length: 6 }, vacia) });
const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
const btnSec = "inline-flex items-center gap-2 rounded-lg border border-primary-container px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-fixed/40";

export default function ConstructorRutina({ socioInicial, entrenador }: { socioInicial?: string; entrenador: string }) {
  const c = useGym();
  const tabla = useRef<HTMLTableElement>(null);
  const [texto, setTexto] = useState("");
  const [nombre, setNombre] = useState("");
  const [objetivo, setObjetivo] = useState(objetivos[1]);
  const [nivel, setNivel] = useState("Intermedio");
  const [semanas, setSemanas] = useState(8);
  const [vigenteHasta, setVigenteHasta] = useState(() => sumarDias(hoyISO(), 56));
  const [observaciones, setObservaciones] = useState("");
  const [dias, setDias] = useState<DiaRutina[]>([nuevoDia(1)]);
  const [activo, setActivo] = useState(0);
  const [error, setError] = useState("");
  const [ok, setOk] = useState<{ socioId: string } | null>(null);
  const [generando, setGenerando] = useState(false);

  // Si llega desde la ficha de un socio, lo deja elegido.
  useEffect(() => {
    if (!c.listo || !socioInicial || texto) return;
    const s = c.socios.find((x) => x.id === socioInicial);
    if (s) { setTexto(`${s.nroDocumento} — ${s.apellidos}, ${s.nombres}`); setObjetivo(s.objetivo); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.listo]);

  const dia = dias[activo];
  const cambiarDia = (fn: (d: DiaRutina) => DiaRutina) => setDias((p) => p.map((d, i) => (i === activo ? fn(d) : d)));
  const soloNum = (v: string) => v.replace(/[^\d.,]/g, "");
  const esNum = (k: keyof FilaRutina) => k === "series" || k === "carga" || k === "descanso";
  const celda = (r: number, k: keyof FilaRutina, v: string) => cambiarDia((d) => ({ ...d, filas: d.filas.map((f, i) => (i === r ? { ...f, [k]: esNum(k) ? soloNum(v) : v } : f)) }));
  const agregarFila = () => cambiarDia((d) => ({ ...d, filas: [...d.filas, vacia()] }));
  const quitarFila = (r: number) => cambiarDia((d) => ({ ...d, filas: d.filas.length > 1 ? d.filas.filter((_, i) => i !== r) : [vacia()] }));
  const agregarDia = () => { setDias([...dias, nuevoDia(dias.length + 1)]); setActivo(dias.length); };
  const duplicarDia = () => { setDias([...dias, { ...dia, nombre: `Día ${dias.length + 1}`, filas: dia.filas.map((f) => ({ ...f })) }]); setActivo(dias.length); };
  const quitarDia = () => { if (dias.length < 2) return; setDias(dias.filter((_, i) => i !== activo)); setActivo(Math.max(0, activo - 1)); };

  // Navegación tipo Excel: Enter / flechas mueven entre filas.
  function tecla(e: React.KeyboardEvent<HTMLInputElement>, r: number, ci: number) {
    const mover = (dr: number) => {
      const el = tabla.current?.querySelector<HTMLInputElement>(`[data-cell="${r + dr}-${ci}"]`);
      if (el) { el.focus(); el.select(); return true; }
      return false;
    };
    const esEjercicio = ci === 0; // en esa columna las flechas eligen sugerencias del catálogo
    if (e.key === "Enter" || (!esEjercicio && e.key === "ArrowDown")) {
      e.preventDefault();
      if (!mover(1) && e.key === "Enter") { agregarFila(); setTimeout(() => mover(1), 0); }
    } else if (!esEjercicio && e.key === "ArrowUp") { e.preventDefault(); mover(-1); }
  }

  // Pegar desde Excel: varias filas y columnas a la vez.
  function pegar(e: React.ClipboardEvent<HTMLInputElement>, r: number, ci: number) {
    const t = e.clipboardData.getData("text");
    if (!/[\t\n]/.test(t.trim())) return; // pegado normal de una celda
    e.preventDefault();
    const datos = t.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map((l) => l.split("\t"));
    cambiarDia((d) => {
      const filas = d.filas.map((f) => ({ ...f }));
      datos.forEach((fila, i) => {
        while (filas.length <= r + i) filas.push(vacia());
        fila.forEach((v, j) => { const col = COLS[ci + j]; if (col) filas[r + i][col.k] = esNum(col.k) ? soloNum(v.trim()) : v.trim(); });
      });
      return { ...d, filas };
    });
  }

  function armar(): { rutina: Omit<Rutina, "id">; socio: Socio } | string {
    const doc = texto.split("—")[0].trim();
    const socio = c.socios.find((x) => x.nroDocumento === doc);
    if (!socio) return "Elige un socio de la lista (escribe su DNI o nombre).";
    if (!nombre.trim()) return "Ponle un nombre a la rutina.";
    const limpias = dias
      .map((d) => ({ nombre: d.nombre.trim() || "Día", foco: d.foco.trim(), filas: d.filas.filter((f) => f.ejercicio.trim()).map((f) => ({ ...f, ejercicio: f.ejercicio.trim(), nota: f.nota.trim() })) }))
      .filter((d) => d.filas.length > 0);
    if (limpias.length === 0) return "Agrega al menos un ejercicio.";
    if (!vigenteHasta || vigenteHasta < hoyISO()) return "La vigencia debe ser hoy o una fecha posterior.";
    return { socio, rutina: { socioId: socio.id, nombre: nombre.trim(), objetivo, nivel, semanas, asignada: hoyISO(), vigenteHasta, entrenador, observaciones: observaciones.trim() || undefined, dias: limpias } };
  }

  async function pdf() {
    setError(""); setOk(null);
    const r = armar();
    if (typeof r === "string") return setError(r);
    setGenerando(true);
    try { await descargarRutina({ ...r.rutina, id: "borrador" }, r.socio, gimnasio.nombre); }
    catch { setError("No se pudo generar el PDF."); }
    finally { setGenerando(false); }
  }

  function guardar() {
    setError("");
    const r = armar();
    if (typeof r === "string") return setError(r);
    c.guardarRutina(r.rutina);
    setOk({ socioId: r.socio.id });
  }

  if (!c.listo) return <p className="text-on-surface-variant">Cargando…</p>;
  const series = dia.filas.filter((f) => f.ejercicio.trim()).reduce((t, f) => t + (Number(f.series) || 0), 0);
  const nEj = dia.filas.filter((f) => f.ejercicio.trim()).length;

  return (
    <div className="space-y-6">
      <section className="card space-y-4" aria-label="Datos de la rutina">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="soc" className="mb-1.5 block text-sm font-medium">Socio (DNI o nombre) <span className="text-garnet">*</span></label>
            <input id="soc" list="lista-soc" value={texto} onChange={(e) => setTexto(e.target.value)} className={campo} placeholder="Ej. 48293102" />
            <datalist id="lista-soc">{c.socios.map((s) => <option key={s.id} value={`${s.nroDocumento} — ${s.apellidos}, ${s.nombres}`} />)}</datalist>
          </div>
          <div>
            <label htmlFor="nom" className="mb-1.5 block text-sm font-medium">Nombre de la rutina <span className="text-garnet">*</span></label>
            <input id="nom" value={nombre} onChange={(e) => setNombre(e.target.value)} className={campo} placeholder="Ej. Hipertrofia - Torso/Pierna (4 días)" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label htmlFor="obj" className="mb-1.5 block text-sm font-medium">Objetivo</label>
            <select id="obj" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} className={campo}>{objetivos.map((o) => <option key={o}>{o}</option>)}</select></div>
          <div><label htmlFor="niv" className="mb-1.5 block text-sm font-medium">Nivel</label>
            <select id="niv" value={nivel} onChange={(e) => setNivel(e.target.value)} className={campo}><option>Principiante</option><option>Intermedio</option><option>Avanzado</option></select></div>
          <div><label htmlFor="sem" className="mb-1.5 block text-sm font-medium">Duración (semanas)</label>
            <NumInput id="sem" type="number" min={1} value={semanas} onChange={(e) => { const n = Math.max(1, Number(e.target.value) || 1); setSemanas(n); setVigenteHasta(sumarDias(hoyISO(), n * 7)); }} className={campo} /></div>
          <div><label htmlFor="vig" className="mb-1.5 block text-sm font-medium">Vigente hasta</label>
            <input id="vig" type="date" value={vigenteHasta} onChange={(e) => setVigenteHasta(e.target.value)} className={campo} /></div>
        </div>
      </section>

      <section className="card space-y-4" aria-label="Cuadro de la rutina">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Días de la rutina">
          {dias.map((d, i) => (
            <button key={i} role="tab" aria-selected={i === activo} onClick={() => setActivo(i)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${i === activo ? "bg-brand-navy text-white" : "border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"}`}>
              {d.nombre || `Día ${i + 1}`}
            </button>
          ))}
          <button onClick={agregarDia} className={btnSec}><Plus className="h-4 w-4" aria-hidden /> Día</button>
          <button onClick={duplicarDia} className={btnSec}><Copy className="h-4 w-4" aria-hidden /> Duplicar</button>
          {dias.length > 1 && <button onClick={quitarDia} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-garnet hover:bg-garnet-tint"><Trash2 className="h-4 w-4" aria-hidden /> Quitar día</button>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="dn" className="mb-1.5 block text-sm font-medium">Nombre del día</label>
            <input id="dn" value={dia.nombre} onChange={(e) => cambiarDia((d) => ({ ...d, nombre: e.target.value }))} className={campo} /></div>
          <div><label htmlFor="df" className="mb-1.5 block text-sm font-medium">Enfoque</label>
            <input id="df" value={dia.foco} onChange={(e) => cambiarDia((d) => ({ ...d, foco: e.target.value }))} className={campo} placeholder="Ej. Pecho y tríceps" /></div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-outline-variant">
          <table ref={tabla} className="w-full min-w-[760px] table-fixed border-collapse text-sm">
            <thead>
              <tr className="bg-brand-navy text-left text-white">
                <th className="w-10 px-2 py-2.5 text-center font-semibold">#</th>
                {COLS.map((col) => <th key={col.k} className={`${col.ancho} px-3 py-2.5 font-semibold`}>{col.label}</th>)}
                <th className="w-10"><span className="sr-only">Quitar</span></th>
              </tr>
            </thead>
            <tbody>
              {dia.filas.map((f, r) => (
                <tr key={r} className={r % 2 ? "bg-surface-container-low/70" : "bg-white"}>
                  <td className="border-r border-t border-outline-variant text-center text-on-surface-variant">{r + 1}</td>
                  {COLS.map((col, ci) => (
                    <td key={col.k} className="border-r border-t border-outline-variant p-0">
                      <input data-cell={`${r}-${ci}`} value={f[col.k]} list={ci === 0 ? "catalogo" : undefined} inputMode={col.num ? "decimal" : undefined}
                        onChange={(e) => celda(r, col.k, e.target.value)} onKeyDown={(e) => tecla(e, r, ci)} onPaste={(e) => pegar(e, r, ci)}
                        aria-label={`${col.label}, fila ${r + 1}`}
                        className="w-full bg-transparent px-3 py-2.5 outline-none focus:bg-brand-sky/30 focus:ring-2 focus:ring-inset focus:ring-brand-teal" />
                    </td>
                  ))}
                  <td className="border-t border-outline-variant text-center">
                    <button onClick={() => quitarFila(r)} aria-label={`Quitar fila ${r + 1}`} className="rounded p-1 text-outline hover:text-garnet"><X className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <datalist id="catalogo">{ejercicios.map((x) => <option key={x} value={x} />)}</datalist>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button onClick={agregarFila} className={btnSec}><Plus className="h-4 w-4" aria-hidden /> Añadir fila</button>
          <p className="text-sm text-on-surface-variant">{nEj} ejercicios · {series} series en este día</p>
        </div>
        <p className="text-xs text-on-surface-variant">Consejo: Enter baja a la fila siguiente, y puedes copiar celdas desde Excel y pegarlas aquí. Las filas sin ejercicio no se guardan.</p>
      </section>

      <section className="card">
        <label htmlFor="obs" className="mb-1.5 block text-sm font-medium">Observaciones y precauciones (se imprimen en el PDF)</label>
        <textarea id="obs" rows={3} value={observaciones} onChange={(e) => setObservaciones(e.target.value)} className={campo} placeholder="Ej. Calentar 10 minutos. Evitar sentadilla profunda por la rodilla." />
      </section>

      {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
      {ok && (
        <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">
          Rutina guardada (demostración: aún no se guarda en la base de datos). <Link href={`/socios/${ok.socioId}`} className="font-semibold underline">Ver ficha del socio</Link> o descárgala en PDF.
        </p>
      )}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap justify-end gap-3 border-t border-outline-variant/60 bg-surface-container-lowest/95 px-4 py-4 backdrop-blur lg:-mx-10 lg:px-10">
        <button type="button" onClick={pdf} disabled={generando} className="inline-flex items-center gap-2 rounded-lg border border-primary-container px-5 py-3 font-semibold text-primary hover:bg-primary-fixed/40 disabled:opacity-60">
          {generando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />} Descargar PDF
        </button>
        <button type="button" onClick={guardar} className="inline-flex items-center gap-2 rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange"><Save className="h-4 w-4" aria-hidden /> Guardar rutina</button>
      </div>
    </div>
  );
}
