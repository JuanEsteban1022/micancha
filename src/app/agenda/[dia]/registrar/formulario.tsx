"use client";

import { useActionState, useEffect, useRef, useState, type RefObject } from "react";
import { campoDelError, limpiarCelular, type CampoDeReserva } from "@/app/lib/formulario-reserva";
import { claseDeBoton, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { accionRegistrarReserva, type ResultadoDeRegistro } from "../../acciones";

// HU-004: datos del cliente que llamó o escribió por WhatsApp. Campos controlados: tras un error,
// el formulario conserva lo escrito (R10a).

const SIN_RESULTADO: ResultadoDeRegistro = {};
const claseEtiqueta = "block text-sm font-semibold text-cesped-800";
const claseCampo = (conError: boolean) =>
  `mt-1 w-full rounded-xl border-2 bg-white px-3 py-2.5 text-base text-cesped-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400 ${
    conError ? "border-red-600 bg-red-50" : "border-cesped-500"
  }`;

interface Props {
  canchaId: string;
  jornada: string;
  inicio: string;
  fin: string;
}

export function FormularioDeRegistro({ canchaId, jornada, inicio, fin }: Props) {
  const [resultado, accion, enviando] = useActionState(accionRegistrarReserva, SIN_RESULTADO);
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [celular, setCelular] = useState("");
  const [equipo, setEquipo] = useState("");
  const [autoriza, setAutoriza] = useState(false);

  const campoConError = resultado.error ? campoDelError(resultado.error) : undefined;
  const conError = (campo: CampoDeReserva) => campoConError === campo;

  // Tras un error, el foco va al campo con problema, o a la alerta si es del turno.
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
  }, [resultado]);

  const campoDeTexto = (
    campo: "nombre" | "apellido" | "equipo",
    ref: RefObject<HTMLInputElement | null>,
    etiqueta: string,
    valor: string,
    cambiar: (v: string) => void,
    extra: { placeholder: string; autoComplete?: string; opcional?: boolean },
  ) => (
    <label className={claseEtiqueta}>
      {etiqueta}
      {extra.opcional && <span className="font-normal text-cesped-700"> (opcional)</span>}
      <input
        ref={ref}
        name={campo}
        placeholder={extra.placeholder}
        autoComplete={extra.autoComplete ?? "off"}
        maxLength={40}
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        aria-invalid={conError(campo)}
        aria-describedby={conError(campo) ? "error-del-campo" : undefined}
        className={claseCampo(conError(campo))}
      />
      {conError(campo) && (
        <span id="error-del-campo" className="mt-1 block text-sm font-semibold text-red-700">
          {resultado.error}
        </span>
      )}
    </label>
  );

  return (
    <form action={accion} className="space-y-5" noValidate>
      <input type="hidden" name="cancha" value={canchaId} />
      <input type="hidden" name="jornada" value={jornada} />
      <input type="hidden" name="inicio" value={inicio} />

      <Tarjeta className="space-y-4">
        <TituloSeccion>Datos del cliente</TituloSeccion>
        <div className="grid gap-4 sm:grid-cols-2">
          {campoDeTexto("nombre", refNombre, "Nombre", nombre, setNombre, { placeholder: "Andrés" })}
          {campoDeTexto("apellido", refApellido, "Apellido", apellido, setApellido, { placeholder: "Gómez" })}
        </div>
        <label className={claseEtiqueta}>
          Celular <span className="font-normal text-cesped-700">(10 dígitos)</span>
          <input
            ref={refCelular}
            name="celular"
            type="tel"
            inputMode="numeric"
            autoComplete="off"
            placeholder="3109876543"
            maxLength={10}
            value={celular}
            onChange={(e) => setCelular(limpiarCelular(e.target.value))}
            onPaste={(e) => {
              e.preventDefault();
              setCelular(limpiarCelular(e.clipboardData.getData("text")));
            }}
            aria-invalid={conError("celular")}
            aria-describedby={conError("celular") ? "error-del-campo" : undefined}
            className={claseCampo(conError("celular"))}
          />
          {conError("celular") && (
            <span id="error-del-campo" className="mt-1 block text-sm font-semibold text-red-700">
              {resultado.error}
            </span>
          )}
        </label>
        {campoDeTexto("equipo", refEquipo, "Equipo", equipo, setEquipo, { placeholder: "Los Pibes", opcional: true })}
      </Tarjeta>

      <Tarjeta className="space-y-2">
        <label
          className={`flex items-start gap-3 rounded-xl p-2 text-sm text-cesped-900 ${
            conError("autorizaDatos") ? "bg-red-50 ring-2 ring-red-600" : ""
          }`}
        >
          <input
            ref={refAutoriza}
            type="checkbox"
            name="autorizaDatos"
            value="si"
            checked={autoriza}
            onChange={(e) => setAutoriza(e.target.checked)}
            aria-invalid={conError("autorizaDatos")}
            aria-describedby={conError("autorizaDatos") ? "error-del-campo" : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-cesped-700 focus-visible:ring-4 focus-visible:ring-amarillo-400"
          />
          {/* R3: Ley 1581 de 2012. Se guarda la fecha, la hora y la cuenta que registra. */}
          <span>El cliente autorizó el uso de sus datos por WhatsApp/teléfono.</span>
        </label>
        {conError("autorizaDatos") && (
          <span id="error-del-campo" className="block text-sm font-semibold text-red-700">
            {resultado.error}
          </span>
        )}
      </Tarjeta>

      {resultado.error && !campoConError && (
        <p ref={refAlerta} tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {resultado.error}
        </p>
      )}

      <button type="submit" disabled={enviando} className={`${claseDeBoton("principal")} w-full py-3.5 text-base`}>
        {enviando ? "Registrando…" : `Registrar ${inicio} a ${fin}`}
      </button>
    </form>
  );
}
