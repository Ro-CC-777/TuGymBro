"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { usePlataforma } from "@/lib/plataforma";
import { fecha } from "@/lib/format";
import type { Perfil } from "@/lib/types";

export default function Shell({ usuario, children }: { usuario: Perfil; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { gimnasios } = usePlataforma();
  const esSuper = usuario.rol === "superadmin";
  const fuera = esSuper && !pathname.startsWith("/plataforma");

  // El superadministrador solo ve su panel: nunca las pantallas de socios o salud.
  // (Prototipo: en producción lo impone el permiso de base de datos, no la pantalla.)
  useEffect(() => { if (fuera) router.replace("/plataforma"); }, [fuera, router]);

  const mio = gimnasios.find((g) => g.id === "g1"); // gimnasio de la demostración
  const aviso = !esSuper && mio && (mio.estado === "suspendida" || (mio.estado === "morosa" && usuario.rol === "admin")) ? mio : null;

  return (
    <div className="min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} rol={usuario.rol} />
      <div className="flex min-h-screen flex-col lg:pl-80">
        <Topbar onMenu={() => setOpen(true)} usuario={usuario} />
        {aviso && (
          <div role="status" className={`px-4 py-2.5 text-sm font-semibold lg:px-10 ${aviso.estado === "suspendida" ? "bg-garnet text-white" : "bg-brand-amber text-brand-navy"}`}>
            {aviso.estado === "suspendida"
              ? "La cuenta del gimnasio está suspendida. En la versión real el sistema pasa a solo lectura hasta regularizar el pago."
              : `Pago de la suscripción pendiente desde el ${fecha(aviso.proximoCobro)}. Regulariza para evitar la suspensión.`}
          </div>
        )}
        <main className="flex-1">{fuera ? null : children}</main>
      </div>
    </div>
  );
}
