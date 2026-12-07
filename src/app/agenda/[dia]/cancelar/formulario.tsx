"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { claseDeBoton, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { accionCancelarReserva, type ResultadoDeCancelacion } from "../../acciones";

// HU-005: motivo obligatorio con sugerencias que llenan el campo (R4, R4a). Campo controlado:
// tras un error conserva lo escrito (R10).

const SIN_RESULTADO: ResultadoDeCancelacion = {};
const ERRORES_DEL_MOTIVO = ["Escribe el motivo de la cancelación", "El motivo puede tener máximo 100 caracteres"];

// Las sugerencias llegan desde la página (servidor): así el dominio no viaja al navegador.
export function FormularioDeCancelacion({ reservaId, sugerencias }: { reservaId: string; sugerencias: readonly string[] }) {
  const [resultado, accion, enviando] = useActionState(accionCancelarReserva, SIN_RESULTADO);
  const [motivo, setMotivo] = useState("");
  const errorDelMotivo = resultado.error && ERRORES_DEL_MOTIVO.includes(resultado.error) ? resultado.error : undefined;

  const refMotivo = useRef<HTMLInputElement>(null);
  const refAlerta = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!resultado.error) return;
    (ERRORES_DEL_MOTIVO.includes(resultado.error) ? refMotivo.current : refAlerta.current)?.focus();
  }, [resultado]);

  return (
    <form action={accion} className="space-y-5" noValidate>
      <input type="hidden" name="reserva" value={reservaId} />
      <Tarjeta className="space-y-3">
        <TituloSeccion>Motivo</TituloSeccion>
        <div className="flex flex-wrap gap-2" aria-label="Motivos sugeridos">
          {sugerencias.map((sugerido) => (
            <button
              key={sugerido}
              type="button"
              onClick={() => setMotivo(sugerido)}
              aria-pressed={motivo === sugerido}
              className={`rounded-full border-2 px-3 py-1 text-sm font-semibold ${
                motivo === sugerido ? "border-cesped-700 bg-cesped-700 text-white" : "border-cesped-300 text-cesped-800 hover:bg-cesped-50"
              }`}
            >
              {sugerido}
            </button>
          ))}
        </div>
        <label className="block text-sm font-semibold text-cesped-800">
          Motivo de la cancelación <span className="font-normal text-cesped-700">(máximo 100 caracteres)</span>
          <input
            ref={refMotivo}
            name="motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Lluvia"
            autoComplete="off"
            aria-invalid={Boolean(errorDelMotivo)}
            aria-describedby={errorDelMotivo ? "error-motivo" : undefined}
            className={`mt-1 w-full rounded-xl border-2 bg-white px-3 py-2.5 text-base text-cesped-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400 ${
              errorDelMotivo ? "border-red-600 bg-red-50" : "border-cesped-500"
            }`}
          />
          {errorDelMotivo && (
            <span id="error-motivo" className="mt-1 block text-sm font-semibold text-red-700">
              {errorDelMotivo}
            </span>
          )}
        </label>
      </Tarjeta>

      {resultado.error && !errorDelMotivo && (
        <p ref={refAlerta} tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {resultado.error}
        </p>
      )}

      <button type="submit" disabled={enviando} className={`${claseDeBoton("principal")} w-full py-3.5 text-base`}>
        {enviando ? "Cancelando…" : "Cancelar reserva"}
      </button>
    </form>
  );
}
