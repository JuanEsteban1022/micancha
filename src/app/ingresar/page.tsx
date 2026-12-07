import { Suspense } from "react";
import { MENSAJE_SESION_VENCIDA } from "@/dominio";
import { Aviso, Contenido, Encabezado } from "@/app/ui/componentes";
import { FormularioDeIngreso } from "./formulario";

// Inicio de sesión del dueño (HU-001a). La cuenta del piloto se crea por fuera (R2).

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function Ingresar({ searchParams }: Props) {
  return (
    <>
      <Encabezado antetitulo="Soy el dueño" titulo="Entrar" volverA="/" />
      <Contenido>
        <div className="mx-auto max-w-md space-y-4">
          <Suspense fallback={null}>
            <AvisoDeSesionVencida searchParams={searchParams} />
          </Suspense>
          <FormularioDeIngreso />
        </div>
      </Contenido>
    </>
  );
}

async function AvisoDeSesionVencida({ searchParams }: Props) {
  const { vencida } = await searchParams;
  // R3: al vencer se pide iniciar sesión de nuevo con aviso; sin sesión, sin aviso (R6).
  return vencida === "1" ? <Aviso tono="alerta">{MENSAJE_SESION_VENCIDA}</Aviso> : null;
}
