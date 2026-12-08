import Image from "next/image";
import Link from "next/link";
import { SLUG_COMPLEJO_PILOTO } from "./configuracion/complejo-actual";
import { claseDeBoton } from "./ui/componentes";

// Inicio provisional mientras se construye el MVP.
export default function Inicio() {
  return (
    <main className="relative isolate flex flex-1 flex-col overflow-hidden bg-cesped-900 text-white">
      {/* Fondo de la marca. La capa verde oscura encima mantiene legibles el texto y los botones. */}
      <Image
        src="/fondos/inicio.jpg"
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        className="-z-20 object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cesped-900/70" />

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-4 py-16">
        <div>
          <h1 className="w-fit rounded-2xl bg-white p-2 shadow-lg">
            <Image src="/marca/logo-recortado.jpg" alt="MiCancha" width={220} height={200} loading="eager" />
          </h1>
          <p className="mt-6 max-w-sm text-lg text-white/90">
            Reserva tu cancha de fútbol 5 sin esperar respuesta por WhatsApp.
          </p>
        </div>
        <nav className="flex flex-col gap-3 sm:flex-row">
          <Link href={`/${SLUG_COMPLEJO_PILOTO}`} className={`${claseDeBoton("principal")} py-3.5 text-base`}>
            Ver horarios
          </Link>
          <Link href="/agenda" className={`${claseDeBoton("secundario")} py-3.5 text-base`}>
            Soy el dueño: ver mi agenda
          </Link>
        </nav>
      </div>
    </main>
  );
}
