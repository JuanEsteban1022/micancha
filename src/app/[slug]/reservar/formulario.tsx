"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { claseDeBoton, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { accionReservar, type ResultadoDeReserva } from "./acciones";

const SIN_RESULTADO: ResultadoDeReserva = {};

/**
 * Deja solo los 10 dígitos del celular mientras se escribe o se pega: quita lo que no sea
 * número y el indicativo 57 si viene delante ("+57 300 123 4567" → "3001234567").
 */
function limpiarCelular(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  const sinIndicativo = digitos.length > 10 && digitos.startsWith("57") ? digitos.slice(2) : digitos;
  return sinIndicativo.slice(0, 10);
}

const claseCampo =
  "mt-1 w-full rounded-xl border-2 border-cesped-500 bg-white px-3 py-2.5 text-base text-cesped-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400";
const claseEtiqueta = "block text-sm font-semibold text-cesped-800";

interface Props {
  slug: string;
  complejo: string;
  cancha: string;
  jornada: string;
  inicio: string;
  fin: string;
  diaLargo: string;
}

export function FormularioDeReserva({ slug, complejo, cancha, jornada, inicio, fin, diaLargo }: Props) {
  const [resultado, accion, enviando] = useActionState(accionReservar, SIN_RESULTADO);
  const [celular, setCelular] = useState("");
  const volverAHorarios = `/${slug}?dia=${jornada}`;

  // R11: confirmación con resumen, sugerencia de captura y botón para volver a los horarios.
  if (resultado.confirmacion) {
    const c = resultado.confirmacion;
    return (
      <div className="space-y-4">
        <div role="status" className="rounded-2xl bg-cesped-700 p-5 text-white shadow-sm">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-amarillo-300">¡Listo!</p>
          <p className="mt-1 font-display text-2xl font-bold leading-tight">{c.mensaje}</p>
        </div>
        <Tarjeta className="space-y-2">
          <TituloSeccion>Tu reserva</TituloSeccion>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-cesped-900">
            <dt className="font-semibold">Complejo</dt>
            <dd>{complejo}</dd>
            <dt className="font-semibold">Cancha</dt>
            <dd>{c.cancha}</dd>
            <dt className="font-semibold">Día</dt>
            <dd className="first-letter:uppercase">{diaLargo}</dd>
            <dt className="font-semibold">Hora</dt>
            <dd>
              {c.inicio} a {c.fin}
            </dd>
            <dt className="font-semibold">A nombre de</dt>
            <dd>{c.nombre}</dd>
          </dl>
        </Tarjeta>
        <p className="rounded-xl border border-amarillo-400 bg-amarillo-300/20 p-3 text-sm text-cesped-900">
          📸 <strong>Toma una captura de pantalla</strong> para tener tu reserva a mano.
        </p>
        <Link href={volverAHorarios} className={`${claseDeBoton("cancha")} w-full py-3`}>
          Ver otros horarios
        </Link>
      </div>
    );
  }

  return (
    <form action={accion} className="space-y-5">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="cancha" value={cancha} />
      <input type="hidden" name="jornada" value={jornada} />
      <input type="hidden" name="inicio" value={inicio} />

      <Tarjeta className="space-y-4">
        <TituloSeccion>Tus datos</TituloSeccion>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={claseEtiqueta}>
            Nombre
            <input name="nombre" autoComplete="given-name" placeholder="Camilo" className={claseCampo} />
          </label>
          <label className={claseEtiqueta}>
            Apellido
            <input name="apellido" autoComplete="family-name" placeholder="Rojas" className={claseCampo} />
          </label>
        </div>
        <label className={claseEtiqueta}>
          Celular <span className="font-normal text-cesped-700">(10 dígitos)</span>
          <input
            name="celular"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="3001234567"
            maxLength={10}
            value={celular}
            onChange={(evento) => setCelular(limpiarCelular(evento.target.value))}
            onPaste={(evento) => {
              evento.preventDefault();
              setCelular(limpiarCelular(evento.clipboardData.getData("text")));
            }}
            className={claseCampo}
          />
        </label>
        <label className={claseEtiqueta}>
          Equipo <span className="font-normal text-cesped-700">(opcional)</span>
          <input name="equipo" placeholder="Los Pibes" className={claseCampo} />
        </label>
      </Tarjeta>

      <Tarjeta className="space-y-3">
        <TituloSeccion>Tus datos personales</TituloSeccion>
        {/* R3a: BORRADOR pendiente de revisión legal antes del piloto. */}
        <div className="space-y-2 rounded-xl bg-cesped-50 p-3 text-sm text-cesped-900">
          <p className="font-semibold uppercase tracking-wide text-cesped-700">Aviso de privacidad · borrador pendiente de revisión legal</p>
          <p>
            <strong>{complejo}</strong> es el responsable del tratamiento de tus datos (Ley 1581 de 2012). Usará tu nombre y
            celular solo para gestionar esta reserva y contactarte sobre ella. MiCancha los guarda en su nombre.
          </p>
        </div>
        <label className="flex items-start gap-3 text-sm text-cesped-900">
          <input
            type="checkbox"
            name="autorizaDatos"
            value="si"
            className="mt-0.5 h-5 w-5 shrink-0 accent-cesped-700 focus-visible:ring-4 focus-visible:ring-amarillo-400"
          />
          <span>Autorizo el tratamiento de mis datos personales según el aviso de privacidad.</span>
        </label>
      </Tarjeta>

      {resultado.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {resultado.error}
        </p>
      )}

      <button type="submit" disabled={enviando} className={`${claseDeBoton("principal")} w-full py-3.5 text-base`}>
        {enviando ? "Reservando…" : `Reservar ${inicio} a ${fin}`}
      </button>
    </form>
  );
}
