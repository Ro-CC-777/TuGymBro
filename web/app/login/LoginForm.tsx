"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) return setError("Ingresa un correo válido.");
    if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
    setError(""); setCargando(true);
    // TODO Fase 1b: autenticar con Amazon Cognito (+ MFA) y cargar membresías de la clínica.
    await new Promise((r) => setTimeout(r, 600));
    document.cookie = "rol=admin; path=/; max-age=28800; samesite=lax"; // demo
    router.push("/inicio");
  }

  const campo = "w-full rounded-lg border border-outline-variant bg-white px-4 py-3 text-base focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20";
  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium tracking-wide">Correo electrónico</label>
        <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@gimnasio.pe" className={campo} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium tracking-wide">Contraseña</label>
          <a href="#" className="text-sm font-semibold text-primary hover:underline">¿Olvidaste tu contraseña?</a>
        </div>
        <div className="relative">
          <input id="password" type={ver ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${campo} pr-12`} />
          <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-outline hover:text-on-surface">
            {ver ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {error && <p role="alert" className="rounded-lg bg-garnet-tint px-4 py-3 text-sm font-medium text-garnet">{error}</p>}
      <button type="submit" disabled={cargando} className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-amber py-3 text-base font-semibold text-brand-navy transition-colors hover:bg-brand-orange disabled:opacity-70">
        {cargando && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />} Iniciar sesión
      </button>
    </form>
  );
}
