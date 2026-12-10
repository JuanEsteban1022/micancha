// Componentes visuales compartidos de MiCancha (estilo "cancha deportiva").
// Solo presentación: no conocen la base ni las reglas del negocio.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BotonVolver } from "./boton-volver";

/** Escudo del logo de MiCancha en una pastilla blanca, para que se lea sobre el verde de la cabecera. */
export function Escudo() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
      <Image src="/marca/escudo.png" alt="" width={24} height={22} />
    </span>
  );
}

/** Encabezado con la imagen de fondo de la marca. `volverA` muestra el botón para regresar a la pantalla anterior. */
export function Encabezado({
  antetitulo,
  titulo,
  volverA,
  children,
}: {
  antetitulo?: string;
  titulo: string;
  volverA?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden bg-cesped-800 text-white">
      {/* Fondo de la marca, el mismo del inicio. La capa verde encima mantiene legibles el texto y el menú. */}
      <Image src="/fondos/inicio.jpg" alt="" fill sizes="100vw" loading="eager" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cesped-900/70" />
      <div className="mx-auto w-full max-w-5xl px-4 pb-6 pt-4 sm:px-6">
        <div className="mb-3 flex h-10 items-center justify-between">
          {volverA ? <BotonVolver alternativa={volverA} /> : <span />}
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
            <Escudo />
            MiCancha
          </Link>
        </div>
        {antetitulo && <p className="font-display text-sm font-semibold uppercase tracking-widest text-amarillo-300">{antetitulo}</p>}
        <h1 className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-5xl">{titulo}</h1>
        {children}
      </div>
    </header>
  );
}

export function Contenido({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>;
}

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-cesped-100 bg-white p-4 shadow-sm ${className}`}>{children}</section>;
}

export function TituloSeccion({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-xl font-bold uppercase tracking-wide text-cesped-900">{children}</h2>;
}

const estilosBoton = {
  principal: "bg-amarillo-400 text-cesped-900 hover:bg-amarillo-300 shadow-sm",
  cancha: "bg-cesped-700 text-white hover:bg-cesped-600",
  secundario: "border border-cesped-200 bg-white text-cesped-800 hover:border-cesped-500",
  peligro: "border border-red-200 bg-white text-red-700 hover:border-red-400",
} as const;

export type EstiloDeBoton = keyof typeof estilosBoton;

export function claseDeBoton(estilo: EstiloDeBoton = "principal") {
  return `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors disabled:opacity-50 ${estilosBoton[estilo]}`;
}

export function Aviso({ tono = "info", children }: { tono?: "info" | "alerta"; children: ReactNode }) {
  const color = tono === "alerta" ? "border-amarillo-400 bg-amarillo-300/20 text-cesped-900" : "border-cesped-200 bg-cesped-50 text-cesped-900";
  return <div className={`rounded-xl border p-4 text-sm ${color}`}>{children}</div>;
}
