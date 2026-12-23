"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UserSearch, Dumbbell, UserPlus, Tags, Wallet, Building2, Settings, X } from "lucide-react";
import { gimnasio } from "@/lib/mock-data";
import type { Rol } from "@/lib/types";

const todos: Rol[] = ["admin", "entrenador", "recepcion"];
const items: { href: string; label: string; icon: typeof Settings; roles: Rol[] }[] = [
  { href: "/plataforma", label: "Gimnasios", icon: Building2, roles: ["superadmin"] },
  { href: "/inicio", label: "Inicio", icon: LayoutDashboard, roles: todos },
  { href: "/socios", label: "Buscar socio", icon: UserSearch, roles: todos },
  { href: "/registro", label: "Registro de socios", icon: UserPlus, roles: ["admin", "recepcion"] },
  { href: "/rutinas", label: "Rutinas", icon: Dumbbell, roles: ["admin", "entrenador"] },
  { href: "/planes", label: "Planes y promociones", icon: Tags, roles: ["admin"] },
  { href: "/finanzas", label: "Finanzas", icon: Wallet, roles: ["admin"] },
];

export default function Sidebar({ open, onClose, rol }: { open: boolean; onClose: () => void; rol: Rol }) {
  const pathname = usePathname();
  const link = (href: string, label: string, Icon: typeof Settings) => {
    const active = pathname === href || pathname.startsWith(href + "/");
    return (
      <Link key={href} href={href} onClick={onClose} aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition-colors ${
          active ? "bg-brand-sky/30 text-brand-navy shadow-[inset_-4px_0_0_0_#fb8500]"
                 : "text-on-surface-variant hover:bg-surface-container-low"}`}>
        <Icon className="h-5 w-5" strokeWidth={2} aria-hidden /> {label}
      </Link>
    );
  };
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} aria-hidden />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-outline-variant/60 bg-surface-container-lowest px-4 py-6 transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-8 flex items-start justify-between gap-2">
          {rol === "superadmin" ? (
            <Link href="/plataforma" onClick={onClose} aria-label="Panel de plataforma" className="block flex-1 rounded-xl bg-brand-ink px-5 py-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-amber">Plataforma</p>
              <p className="text-2xl font-bold">Tu Gym Bro</p>
            </Link>
          ) : (
          <Link href="/login" onClick={onClose} aria-label={`${gimnasio.nombre}: ir al inicio de sesión`} className="block flex-1 rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-banner.png" alt={gimnasio.nombre} className="h-auto w-full rounded-xl" />
          </Link>
          )}
          <button onClick={onClose} className="rounded-lg p-2 lg:hidden" aria-label="Cerrar menú"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Principal">
          {items.filter((i) => i.roles.includes(rol)).map((i) => link(i.href, i.label, i.icon))}
        </nav>
      </aside>
    </>
  );
}
