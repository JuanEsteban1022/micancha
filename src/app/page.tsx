import Link from "next/link";
import { SLUG_COMPLEJO_PILOTO } from "./configuracion/complejo-actual";

// Inicio provisional mientras se construye el MVP.
export default function Inicio() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div>
        <h1 className="text-3xl font-bold">MiCancha</h1>
        <p className="mt-2 text-zinc-600">Reserva tu cancha de fútbol 5 sin esperar respuesta por WhatsApp.</p>
      </div>
      <nav className="flex flex-col gap-3 sm:flex-row">
        <Link href={`/${SLUG_COMPLEJO_PILOTO}`} className="rounded-lg bg-emerald-700 px-4 py-3 text-center font-semibold text-white">
          Ver horarios (cliente)
        </Link>
        <Link href="/configuracion" className="rounded-lg border border-zinc-300 bg-white px-4 py-3 text-center font-semibold">
          Configurar canchas (dueño)
        </Link>
      </nav>
    </main>
  );
}
