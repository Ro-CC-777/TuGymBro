"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import NumInput from "./NumInput";
import { PenLine, Save } from "lucide-react";
import { objetivos } from "@/lib/ejercicios";
import { useGym } from "@/lib/store";

const RANGOS: Record<string, [number, string]> = {
  peso: [400, "Peso"], talla: [250, "Talla"], grasa: [100, "% de grasa"], fc: [250, "FC en reposo"], pa_sis: [300, "PA sistólica"], pa_dia: [200, "PA diastólica"],
  cintura: [250, "Cintura"], cadera: [250, "Cadera"], pecho: [250, "Pecho"], brazo: [100, "Brazo"], muslo: [150, "Muslo"],
};
const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return <section className="card space-y-5"><h2 className="text-xl font-semibold">{titulo}</h2>{children}</section>;
}
function Campo({ id, label, req, children }: { id: string; label: string; req?: boolean; children: React.ReactNode }) {
  return (<div><label htmlFor={id} className="mb-1.5 block text-sm font-medium tracking-wide">{label}{req && <span className="text-garnet"> *</span>}</label>{children}</div>);
}

export default function FormularioEvaluacion({ socioId, usuarioId, objetivoActual }: { socioId: string; usuarioId: string; objetivoActual: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const { finalizarSesion } = useGym();
  const [peso, setPeso] = useState("");
  const [talla, setTalla] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const imc = Number(peso) > 0 && Number(talla) > 0 ? (Number(peso) / (Number(talla) / 100) ** 2).toFixed(1) : "—";

  function guardar(borrador: boolean) {
    setError("");
    const fd = new FormData(form.current!);
    for (const [k, [max, nombre]] of Object.entries(RANGOS)) {
      const v = String(fd.get(k) ?? "").trim();
      if (v !== "" && (!(Number(v) >= 0) || Number(v) > max)) return setError(`${nombre}: ingresa un valor entre 0 y ${max}.`);
    }
    if (!borrador && !form.current?.reportValidity()) return;
    if (!borrador) finalizarSesion(socioId, usuarioId); // sale de la cola del entrenador
    // TODO Fase 1c: enviar a la API (evaluación + rutina + auditoría).
    setOk(`${borrador ? "Borrador guardado" : "Evaluación guardada"} (demostración: aún no se guarda en la base de datos).`);
    setTimeout(() => router.push(`/socios/${socioId}`), 1500);
  }

  const medida = (name: string, label: string, unidad: string) => (
    <Campo id={name} label={`${label} (${unidad})`}><NumInput id={name} name={name} type="number" step="any" inputMode="decimal" className={campo} /></Campo>
  );

  return (
    <form ref={form} onSubmit={(e) => e.preventDefault()} className="space-y-6">
      <Seccion titulo="Objetivo y motivo">
        <Campo id="motivo" label="Motivo de la evaluación" req><input id="motivo" name="motivo" required placeholder="Ej. Evaluación mensual" className={campo} /></Campo>
        <Campo id="objetivo" label="Objetivo principal">
          <select id="objetivo" name="objetivo" defaultValue={objetivoActual} className={campo}>{objetivos.map((o) => <option key={o}>{o}</option>)}</select>
        </Campo>
        <Campo id="salud" label="Lesiones, enfermedades o medicación"><textarea id="salud" name="salud" rows={3} className={campo} placeholder="Ej. lesión de rodilla izquierda, hipertensión controlada…" /></Campo>
      </Seccion>

      <Seccion titulo="Medidas corporales">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Campo id="peso" label="Peso (kg)"><NumInput id="peso" name="peso" type="number" step="any" value={peso} onChange={(e) => setPeso(e.target.value)} className={campo} /></Campo>
          <Campo id="talla" label="Talla (cm)"><NumInput id="talla" name="talla" type="number" step="any" value={talla} onChange={(e) => setTalla(e.target.value)} className={campo} /></Campo>
          {medida("grasa", "% de grasa", "%")}
          {medida("fc", "FC en reposo", "lpm")}
          {medida("pa_sis", "PA sistólica", "mmHg")}
          {medida("pa_dia", "PA diastólica", "mmHg")}
          {medida("cintura", "Cintura", "cm")}
          {medida("cadera", "Cadera", "cm")}
          {medida("pecho", "Pecho", "cm")}
          {medida("brazo", "Brazo", "cm")}
          {medida("muslo", "Muslo", "cm")}
        </div>
        <p className="text-sm text-on-surface-variant">IMC calculado: <strong className="text-on-surface">{imc}</strong></p>
      </Seccion>

      <Seccion titulo="Observaciones y seguimiento">
        <Campo id="obs" label="Observaciones del entrenador"><textarea id="obs" name="obs" rows={4} className={campo} /></Campo>
        <Campo id="proxima" label="Próxima evaluación"><input id="proxima" name="proxima" type="date" className={`${campo} sm:w-64`} /></Campo>
        <p className="text-sm text-on-surface-variant">La rutina se crea aparte, desde la ficha del socio (Nueva rutina).</p>
      </Seccion>

      {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
      {ok && <p role="status" className="rounded-lg bg-brand-sky/40 px-4 py-3 text-sm font-medium text-brand-navy">{ok}</p>}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap justify-end gap-3 border-t border-outline-variant/60 bg-surface-container-lowest/95 px-4 py-4 backdrop-blur lg:-mx-10 lg:px-10">
        <button type="button" onClick={() => guardar(true)} disabled={!!ok} className="inline-flex items-center gap-2 rounded-lg border border-sand px-5 py-3 font-semibold hover:bg-surface-container-low disabled:opacity-60"><Save className="h-4 w-4" aria-hidden /> Guardar borrador</button>
        <button type="button" onClick={() => guardar(false)} disabled={!!ok} className="inline-flex items-center gap-2 rounded-lg bg-brand-amber px-5 py-3 font-semibold text-brand-navy hover:bg-brand-orange disabled:opacity-60"><PenLine className="h-4 w-4" aria-hidden /> Guardar evaluación</button>
      </div>
    </form>
  );
}
