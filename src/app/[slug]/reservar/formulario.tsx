"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { campoDelError, limpiarCelular, type CampoDeReserva } from "@/app/lib/formulario-reserva";
import { claseDeBoton, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { accionReservar, type ResultadoDeReserva } from "./acciones";

const SIN_RESULTADO: ResultadoDeReserva = {};

const claseCampoBase =
  "mt-1 w-full rounded-xl border-2 bg-white px-3 py-2.5 text-base text-cesped-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400";
const claseEtiqueta = "block text-sm font-semibold text-cesped-800";

function claseCampo(conError: boolean) {
  return `${claseCampoBase} ${conError ? "border-red-600 bg-red-50" : "border-cesped-500"}`;
}

function ErrorDeCampo({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <span id={id} className="mt-1 block text-sm font-semibold text-red-700">
      {mensaje}
    </span>
  );
}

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
  const volverAHorarios = `/${slug}?dia=${jornada}`;

  // Campos controlados: React 19 vacía los campos no controlados al terminar el envío, y tras un
  // error el cliente debe conservar lo que escribió.
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [celular, setCelular] = useState("");
  const [equipo, setEquipo] = useState("");
  const [autoriza, setAutoriza] = useState(false);

  const campoConError = resultado.error ? campoDelError(resultado.error) : undefined;
  const errorDe = (campo: CampoDeReserva) => (campoConError === campo ? resultado.error : undefined);

  // Tras un error, el cursor salta al campo con problema (o a la alerta si es del turno).
  const refNombre = useRef<HTMLInputElement>(null);
  const refApellido = useRef<HTMLInputElement>(null);
  const refCelular = useRef<HTMLInputElement>(null);
  const refEquipo = useRef<HTMLInputElement>(null);
  const refAutoriza = useRef<HTMLInputElement>(null);
  const refAlerta = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!resultado.error) return;
    const campo = campoDelError(resultado.error);
    const destino =
      campo === "nombre"
        ? refNombre.current
        : campo === "apellido"
          ? refApellido.current
          : campo === "celular"
            ? refCelular.current
            : campo === "equipo"
              ? refEquipo.current
            : campo === "autorizaDatos"
              ? refAutoriza.current
              : refAlerta.current;
    destino?.focus();
    destino?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [resultado]);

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
    <form action={accion} className="space-y-5" noValidate>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="cancha" value={cancha} />
      <input type="hidden" name="jornada" value={jornada} />
      <input type="hidden" name="inicio" value={inicio} />

      <Tarjeta className="space-y-4">
        <TituloSeccion>Tus datos</TituloSeccion>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={claseEtiqueta}>
            Nombre
            <input
              ref={refNombre}
              name="nombre"
              autoComplete="given-name"
              placeholder="Camilo"
              maxLength={40}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              aria-invalid={campoConError === "nombre"}
              aria-describedby={campoConError === "nombre" ? "error-nombre" : undefined}
              className={claseCampo(campoConError === "nombre")}
            />
            <ErrorDeCampo id="error-nombre" mensaje={errorDe("nombre")} />
          </label>
          <label className={claseEtiqueta}>
            Apellido
            <input
              ref={refApellido}
              name="apellido"
              autoComplete="family-name"
              placeholder="Rojas"
              maxLength={40}
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              aria-invalid={campoConError === "apellido"}
              aria-describedby={campoConError === "apellido" ? "error-apellido" : undefined}
              className={claseCampo(campoConError === "apellido")}
            />
            <ErrorDeCampo id="error-apellido" mensaje={errorDe("apellido")} />
          </label>
        </div>
        <label className={claseEtiqueta}>
          Celular <span className="font-normal text-cesped-700">(10 dígitos)</span>
          <input
            ref={refCelular}
            name="celular"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="3001234567"
            maxLength={10}
            value={celular}
            onChange={(e) => setCelular(limpiarCelular(e.target.value))}
            onPaste={(e) => {
              e.preventDefault();
              setCelular(limpiarCelular(e.clipboardData.getData("text")));
            }}
            aria-invalid={campoConError === "celular"}
            aria-describedby={campoConError === "celular" ? "error-celular" : undefined}
            className={claseCampo(campoConError === "celular")}
          />
          <ErrorDeCampo id="error-celular" mensaje={errorDe("celular")} />
        </label>
        <label className={claseEtiqueta}>
          Equipo <span className="font-normal text-cesped-700">(opcional)</span>
          <input
            ref={refEquipo}
            name="equipo"
            placeholder="Los Pibes"
            maxLength={40}
            value={equipo}
            onChange={(e) => setEquipo(e.target.value)}
            aria-invalid={campoConError === "equipo"}
            aria-describedby={campoConError === "equipo" ? "error-equipo" : undefined}
            className={claseCampo(campoConError === "equipo")}
          />
          <ErrorDeCampo id="error-equipo" mensaje={errorDe("equipo")} />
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
        <label
          className={`flex items-start gap-3 rounded-xl p-2 text-sm text-cesped-900 ${
            campoConError === "autorizaDatos" ? "bg-red-50 ring-2 ring-red-600" : ""
          }`}
        >
          <input
            ref={refAutoriza}
            type="checkbox"
            name="autorizaDatos"
            value="si"
            checked={autoriza}
            onChange={(e) => setAutoriza(e.target.checked)}
            aria-invalid={campoConError === "autorizaDatos"}
            aria-describedby={campoConError === "autorizaDatos" ? "error-autoriza" : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-cesped-700 focus-visible:ring-4 focus-visible:ring-amarillo-400"
          />
          <span>Autorizo el tratamiento de mis datos personales según el aviso de privacidad.</span>
        </label>
        <ErrorDeCampo id="error-autoriza" mensaje={errorDe("autorizaDatos")} />
      </Tarjeta>

      {resultado.error && (
        <p ref={refAlerta} tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {resultado.error}
        </p>
      )}

      <button type="submit" disabled={enviando} className={`${claseDeBoton("principal")} w-full py-3.5 text-base`}>
        {enviando ? "Reservando…" : `Reservar ${inicio} a ${fin}`}
      </button>
    </form>
  );
}
