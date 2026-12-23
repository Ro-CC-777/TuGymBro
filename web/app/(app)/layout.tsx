import Shell from "@/components/Shell";
import { GymProvider } from "@/lib/store";
import { PlataformaProvider } from "@/lib/plataforma";
import { getUsuario } from "@/lib/sesion";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlataformaProvider>
      <GymProvider>
        <Shell usuario={getUsuario()}>{children}</Shell>
      </GymProvider>
    </PlataformaProvider>
  );
}
