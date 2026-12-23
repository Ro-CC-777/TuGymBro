"use client";
import { useRouter } from "next/navigation";
import { UserCog, Dumbbell, ClipboardList } from "lucide-react";
import { usuarios } from "@/lib/mock-data";
import { ROL_LABEL } from "@/lib/roles";
import type { Rol } from "@/lib/types";

const iconos = { admin: UserCog, entrenador: Dumbbell, recepcion: ClipboardList } as const;
const rolesGimnasio = ["admin", "entrenador", "recepcion"] as const;

// SOLO DESARROLLO: se elimina al conectar el login real con Cognito.
export default function AccesoRapido() {
  const router = useRouter();
  const entrar = (rol: Rol) => {
    document.cookie = `rol=${rol}; path=/; max-age=28800; samesite=lax`;
    router.push(rol === "superadmin" ? "/plataforma" : "/inicio");
    router.refresh();
  };
  return (
    <div className="mt-8 border-t border-outline-variant/60 pt-6">
      <p className="mb-3 text-sm font-medium text-on-surface-variant">Acceso rápido (demostración)</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {rolesGimnasio.map((rol) => {
          const Icon = iconos[rol];
          return (
            <button key={rol} type="button" onClick={() => entrar(rol)}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-sand bg-white px-3 py-4 text-center transition-colors hover:border-primary-container hover:bg-primary-fixed/30">
              <Icon className="h-6 w-6 text-primary" aria-hidden />
              <span className="font-semibold">{ROL_LABEL[rol]}</span>
              <span className="text-xs text-on-surface-variant">{usuarios[rol].nombre}</span>
            </button>
          );
        })}
      </div>
      <button type="button" onClick={() => entrar("superadmin")} className="mt-3 w-full text-center text-sm font-semibold text-primary hover:underline">
        Entrar como equipo Tu Gym Bro (superadministrador)
      </button>
    </div>
  );
}
