import { Bell, CircleHelp, Menu, Search } from "lucide-react";
import UserMenu from "./UserMenu";
import { ROL_LABEL } from "@/lib/roles";
import type { Perfil } from "@/lib/types";

export default function Topbar({ onMenu, usuario }: { onMenu: () => void; usuario: Perfil }) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center gap-4 border-b border-outline-variant/60 bg-surface-container-lowest/95 px-4 backdrop-blur lg:px-10">
      <button onClick={onMenu} className="rounded-lg p-2 lg:hidden" aria-label="Abrir menú"><Menu className="h-6 w-6" /></button>
      {usuario.rol !== "superadmin" ? <form role="search" className="relative max-w-2xl flex-1">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" aria-hidden />
        <input type="search" placeholder="Buscar por nombre o DNI…" aria-label="Buscar paciente"
          className="w-full rounded-full border border-transparent bg-surface-container-low py-3 pl-12 pr-4 text-base focus:border-primary-container focus:bg-white focus:outline-none" />
      </form> : <div className="flex-1" />}
      <div className="ml-auto flex items-center gap-2">
        <button className="relative rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low" aria-label="Notificaciones">
          <Bell className="h-6 w-6" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-garnet" />
        </button>
        <button className="hidden rounded-full p-2 text-on-surface-variant hover:bg-surface-container-low sm:block" aria-label="Ayuda"><CircleHelp className="h-6 w-6" /></button>
        <UserMenu nombre={usuario.nombre} detalle={`${ROL_LABEL[usuario.rol]} · ${usuario.detalle ?? ""}`} />
      </div>
    </header>
  );
}
