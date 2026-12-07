import Link from "next/link";
import { enlacesDeContacto, type EntradaDeAgenda } from "@/dominio";

// Un turno de la agenda del día: libre, u ocupado con los datos del cliente (HU-003 R3, R3b, R3c).
export function EntradaDelDia({ entrada, registrarEn, cancelarEn }: { entrada: EntradaDeAgenda; registrarEn: string; cancelarEn: string }) {
  const atenuada = entrada.pasado ? "opacity-60" : "";

  if (entrada.estado === "libre" || !entrada.reserva) {
    return (
      <li className={`flex items-center gap-3 rounded-xl border border-dashed border-cesped-200 px-3 py-2 ${atenuada}`}>
        <span className="font-display text-xl font-bold text-cesped-700">{entrada.inicio}</span>
        <span className="text-sm text-cesped-700">Libre{entrada.pasado ? " · ya pasó" : ""}</span>
        {/* HU-004 R4: solo los turnos libres que no han empezado, de canchas activas. */}
        {entrada.registrable && (
          <Link
            href={registrarEn}
            aria-label={`Registrar una reserva a las ${entrada.inicio}`}
            className="ml-auto rounded-lg bg-amarillo-400 px-3 py-1 text-sm font-bold text-cesped-900 hover:bg-amarillo-300"
          >
            Registrar
          </Link>
        )}
      </li>
    );
  }

  const r = entrada.reserva;
  const contacto = enlacesDeContacto(r.celular);
  return (
    <li className={`rounded-xl border-2 border-cesped-600 bg-cesped-50 p-3 ${atenuada}`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-xl font-bold text-cesped-900">
          {entrada.inicio}
          <span className="text-sm font-semibold text-cesped-700"> a {entrada.fin}</span>
        </span>
        <span className="font-semibold text-cesped-900">{r.nombre}</span>
        {r.equipo && <span className="text-sm text-cesped-700">· {r.equipo}</span>}
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${
            r.origen === "link" ? "bg-amarillo-300 text-cesped-900" : "bg-cesped-700 text-white"
          }`}
        >
          {r.origen}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-cesped-800">{r.celular}</span>
        <a href={contacto.llamar} aria-label={`Llamar a ${r.nombre}`} className="rounded-lg border border-cesped-500 px-2.5 py-1 font-semibold text-cesped-800 hover:bg-white">
          Llamar
        </a>
        <a
          href={contacto.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp con ${r.nombre} (abre otra pestaña)`}
          className="rounded-lg border border-cesped-500 px-2.5 py-1 font-semibold text-cesped-800 hover:bg-white"
        >
          WhatsApp
        </a>
        {entrada.pasado && <span className="text-xs text-cesped-700">ya pasó</span>}
        {/* HU-005 R9: solo las reservas que no han empezado. */}
        {entrada.cancelable && (
          <Link
            href={cancelarEn}
            aria-label={`Cancelar la reserva de ${r.nombre} a las ${entrada.inicio}`}
            className="ml-auto rounded-lg border border-red-600 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50"
          >
            Cancelar
          </Link>
        )}
      </div>
    </li>
  );
}
