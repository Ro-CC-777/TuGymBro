"use client";
import { CloudUpload, Maximize2, ImageIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { Foto } from "@/lib/types";
import { fecha } from "@/lib/format";

export default function FotosProgreso({ fotos }: { fotos: Foto[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [pendientes, setPendientes] = useState<string[]>([]);
  const agregar = (files: FileList | null) => files && setPendientes((p) => [...p, ...Array.from(files).map((f) => f.name)]);

  return (
    <aside className="space-y-4" aria-label="Fotos de progreso">
      <button type="button" onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); agregar(e.dataTransfer.files); }}
        className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${drag ? "border-primary bg-primary-fixed" : "border-primary-container/40 bg-primary-fixed/40"}`}>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-amber text-brand-navy"><CloudUpload className="h-7 w-7" /></span>
        <span className="font-semibold text-primary">Subir foto de progreso</span>
        <span className="text-sm text-on-surface-variant">Arrastra o selecciona archivos JPG o PNG</span>
      </button>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png" className="sr-only" onChange={(e) => agregar(e.target.files)} />
      {pendientes.length > 0 && <p className="text-sm text-on-surface-variant" role="status">{pendientes.length} archivo(s) listo(s) para subir (la carga a S3 llega en la Fase 1c).</p>}

      <div className="flex items-baseline justify-between pt-2">
        <h2 className="font-semibold">Fotos de progreso</h2>
        <span className="text-sm text-on-surface-variant">{fotos.length} fotos</span>
      </div>
      {fotos.map((a) => (
        <article key={a.id} className="overflow-hidden rounded-xl border border-sand/60 bg-surface-container-lowest shadow-card">
          <div className="relative grid h-40 place-items-center bg-gradient-to-br from-brand-navy to-brand-teal">
            <ImageIcon className="h-10 w-10 text-white/30" aria-hidden />
            <p className="absolute bottom-2 left-4 text-sm font-medium text-white">{a.titulo}</p>
          </div>
          <div className="flex items-center justify-between gap-2 p-4">
            <span className="font-semibold">{fecha(a.fecha)}</span>
            <button className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-semibold text-brand-navy hover:bg-brand-amber">
              <Maximize2 className="h-4 w-4" aria-hidden /> Ver pantalla completa
            </button>
          </div>
        </article>
      ))}
    </aside>
  );
}
