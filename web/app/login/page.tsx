import { ShieldCheck } from "lucide-react";
import { gimnasio } from "@/lib/mock-data";
import LoginForm from "./LoginForm";
import AccesoRapido from "./AccesoRapido";

export default function Login() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-brand-ink p-12 text-white lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-banner.png" alt={gimnasio.nombre} className="w-full max-w-md" />
        <div>
          <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight">Tu gimnasio, <span className="text-brand-amber">en un solo lugar.</span></h2>
          <p className="mt-4 max-w-md text-lg text-brand-sky">Socios, membresías, accesos y progreso de entrenamiento desde cualquier dispositivo.</p>
        </div>
        <p className="flex items-center gap-2 text-sm text-brand-sky"><ShieldCheck className="h-5 w-5" aria-hidden /> Datos cifrados y accesos auditados</p>
      </section>
      <section className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-banner.png" alt={gimnasio.nombre} className="mb-8 w-56 rounded-xl lg:hidden" />
          <h1 className="text-3xl font-bold tracking-tight">Bienvenido</h1>
          <p className="mb-8 mt-2 text-on-surface-variant">Ingresa con tu correo y contraseña.</p>
          <LoginForm />
          {/* Solo demostración: en el piloto real se define NEXT_PUBLIC_MODO_DEMO=0 y desaparece. */}
          {process.env.NEXT_PUBLIC_MODO_DEMO !== "0" && <AccesoRapido />}
          <p className="mt-8 text-center text-xs text-on-surface-variant">Plataforma Tu Gym Bro</p>
        </div>
      </section>
    </main>
  );
}
