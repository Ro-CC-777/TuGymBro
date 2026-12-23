"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, RotateCcw, UserRound } from "lucide-react";
import { useGym } from "@/lib/store";

export default function UserMenu({ nombre, detalle }: { nombre: string; detalle: string }) {
  const { reiniciar } = useGym();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const fuera = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", fuera); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={ref} className="relative ml-2 border-l border-outline-variant pl-4 sm:ml-3 sm:pl-5">
      <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open}
        className="flex items-center gap-3 rounded-full p-1 pr-2 hover:bg-surface-container-low">
        <span className="hidden text-right leading-tight sm:block">
          <span className="block text-sm font-semibold">{nombre}</span>
          <span className="block text-xs text-on-surface-variant">{detalle}</span>
        </span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-amber text-brand-navy"><UserRound className="h-5 w-5" /></span>
        <ChevronDown className={`h-4 w-4 text-outline transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-outline-variant/60 bg-white p-2 shadow-modal">
          <div className="px-3 py-2">
            <p className="font-semibold">{nombre}</p>
            <p className="text-sm text-on-surface-variant">{detalle}</p>
          </div>
          <div className="my-1 h-px bg-[#EDF2F7]" />
          <button role="menuitem" onClick={reiniciar} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-on-surface-variant hover:bg-surface-container-low">
            <RotateCcw className="h-5 w-5" aria-hidden /> Restablecer datos de demo
          </button>
          <Link href="/login" role="menuitem" className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-garnet hover:bg-garnet-tint">
            <LogOut className="h-5 w-5" aria-hidden /> Cerrar sesión
          </Link>
        </div>
      )}
    </div>
  );
}
