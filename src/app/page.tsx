import Link from "next/link";
import { SLUG_COMPLEJO_PILOTO } from "./configuracion/complejo-actual";
import { claseDeBoton, IconoBalon } from "./ui/componentes";

// Inicio provisional mientras se construye el MVP.
export default function Inicio() {
  return (
    <main className="fondo-cancha flex flex-1 flex-col text-white">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-4 py-16">
        <div>
          <IconoBalon className="mb-4 h-14 w-14 text-amarillo-400" />
          <h1 className="font-display text-6xl font-extrabold uppercase leading-none tracking-tight">MiCancha</h1>
          <p className="mt-3 max-w-sm text-lg text-white/85">
            Reserva tu cancha de fútbol 5 sin esperar respuesta por WhatsApp.
          </p>
        </div>
        <nav className="flex flex-col gap-3 sm:flex-row">
          <Link href={`/${SLUG_COMPLEJO_PILOTO}`} className={`${claseDeBoton("principal")} py-3.5 text-base`}>
            Ver horarios
          </Link>
          <Link href="/configuracion" className={`${claseDeBoton("secundario")} py-3.5 text-base`}>
            Soy el dueño: configurar canchas
          </Link>
        </nav>
      </div>
    </main>
  );
}
