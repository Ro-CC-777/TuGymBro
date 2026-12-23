"use client";
import { useState } from "react";
import { Plus, TriangleAlert, X } from "lucide-react";
import { useGym } from "@/lib/store";
import type { Alerta, Socio } from "@/lib/types";

const presets = ["Lesión de rodilla", "Lesión de espalda", "Hipertensión", "Diabetes", "Asma", "Embarazo", "Alergia"];
const etiqueta: Record<Alerta["severidad"], string> = { media: "Media", alta: "Alta", critica: "Crítica" };
const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";

export default function AlertasSalud({ socio }: { socio: Socio }) {
  const { agregarAlerta, quitarAlerta } = useGym();
  const [texto, setTexto] = useState("");
  const [sev, setSev] = useState<Alerta["severidad"]>("alta");
  const [error, setError] = useState("");

  function anadir(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return setError("Escribe la alerta, por ejemplo: lesión de rodilla izquierda.");
    agregarAlerta(socio.id, texto, sev);
    setTexto(""); setError("");
  }

  return (
    <section className="card" aria-labelledby="h-alertas">
      <h2 id="h-alertas" className="text-2xl font-semibold">Alertas de salud</h2>
      <p className="mb-4 mt-1 text-sm text-on-surface-variant">Lesiones o condiciones que el equipo debe tener presentes. Se muestran siempre en la barra superior de la ficha.</p>

      {socio.alertas.length === 0 ? (
        <p className="mb-4 text-on-surface-variant">Sin alertas registradas.</p>
      ) : (
        <ul className="mb-4 space-y-2">
          {socio.alertas.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-container-low px-4 py-2.5">
              <span className="flex flex-wrap items-center gap-2">
                <TriangleAlert className={`h-4 w-4 ${a.severidad === "media" ? "text-[#b06a00]" : "text-garnet"}`} aria-hidden />
                <span className="font-medium">{a.descripcion}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.severidad === "media" ? "bg-brand-amber/30 text-[#6b4100]" : "bg-garnet-tint text-garnet"}`}>{etiqueta[a.severidad]}</span>
              </span>
              <button onClick={() => quitarAlerta(socio.id, a.id)} aria-label={`Quitar alerta: ${a.descripcion}`} className="rounded p-1 text-outline hover:text-garnet"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={anadir} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nueva alerta, ej. lesión de rodilla izquierda" aria-label="Nueva alerta" className={`${campo} min-w-0 flex-1`} />
          <select value={sev} onChange={(e) => setSev(e.target.value as Alerta["severidad"])} aria-label="Severidad" className={`${campo} w-auto`}>
            <option value="media">Media</option><option value="alta">Alta</option><option value="critica">Crítica</option>
          </select>
          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-brand-amber px-4 py-3 font-semibold text-brand-navy hover:bg-brand-orange"><Plus className="h-4 w-4" aria-hidden /> Añadir alerta</button>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Alertas frecuentes">
          {presets.map((p) => (
            <button key={p} type="button" onClick={() => setTexto(p)} className="rounded-full border border-outline-variant px-3 py-1 text-sm text-on-surface-variant hover:bg-surface-container-low">{p}</button>
          ))}
        </div>
        {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-2 text-sm font-medium text-garnet">{error}</p>}
      </form>
    </section>
  );
}
