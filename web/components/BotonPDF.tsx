"use client";
import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { descargarRutina, type SocioPDF } from "@/lib/pdf-rutina";
import { gimnasio } from "@/lib/mock-data";
import type { Rutina } from "@/lib/types";

export default function BotonPDF({ rutina, socio }: { rutina: Rutina; socio: SocioPDF }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  async function descargar() {
    setError(""); setCargando(true);
    try { await descargarRutina(rutina, socio, gimnasio.nombre); }
    catch { setError("No se pudo generar el PDF."); }
    finally { setCargando(false); }
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button onClick={descargar} disabled={cargando} className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-primary-container px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-fixed/40 disabled:opacity-60">
        {cargando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />} Descargar PDF
      </button>
      {error && <span role="alert" className="text-sm text-garnet">{error}</span>}
    </span>
  );
}
