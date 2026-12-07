"use client";

import { useActionState, useState } from "react";
import type { Cancha } from "@/dominio";
import { claseDeBoton, TituloSeccion } from "@/app/ui/componentes";
import {
  accionEditarCancha,
  accionEliminarCancha,
  accionRegistrarCancha,
  type ResultadoDeAccion,
} from "./acciones";

const SIN_RESULTADO: ResultadoDeAccion = {};

/** Horas válidas: en punto o y media (R6 de HU-001b). El selector evita escribir horas inválidas. */
const HORAS = Array.from({ length: 48 }, (_, i) => {
  const horas = String(Math.floor(i / 2)).padStart(2, "0");
  return `${horas}:${i % 2 === 0 ? "00" : "30"}`;
});

function Mensaje({ resultado }: { resultado: ResultadoDeAccion }) {
  if (resultado.error) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
        {resultado.error}
      </p>
    );
  }
  if (resultado.ok) {
    return (
      <p role="status" className="rounded-lg bg-cesped-50 px-3 py-2 text-sm font-medium text-cesped-700">
        ✓ {resultado.ok}
      </p>
    );
  }
  return null;
}

// Borde cesped-500 (3.5:1 sobre blanco, WCAG 1.4.11) y anillo de foco visible con teclado.
const claseCampo =
  "mt-1 w-full rounded-xl border-2 border-cesped-500 bg-white px-3 py-2.5 text-base text-cesped-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400";
const claseEtiqueta = "text-sm font-semibold text-cesped-800";

function SelectorDeHora({ nombre, valor, alCambiar }: { nombre: string; valor: string; alCambiar: (valor: string) => void }) {
  return (
    <select name={nombre} value={valor} onChange={(e) => alCambiar(e.target.value)} className={claseCampo}>
      {HORAS.map((hora) => (
        <option key={hora} value={hora}>
          {hora}
        </option>
      ))}
    </select>
  );
}

interface ValoresDeCancha {
  nombre: string;
  apertura: string;
  cierre: string;
  duracionMinutos: string;
}

function valoresIniciales(cancha?: Cancha): ValoresDeCancha {
  return {
    nombre: cancha?.nombre ?? "",
    apertura: cancha?.apertura ?? "16:00",
    cierre: cancha?.cierre ?? "23:00",
    duracionMinutos: String(cancha?.duracionMinutos ?? 60),
  };
}

/**
 * Campos de una cancha, controlados: React 19 vacía los campos no controlados al terminar el
 * envío, y tras un error el dueño debe conservar lo que escribió. Las reglas y mensajes son los
 * del dominio; el selector solo evita errores.
 */
function CamposDeCancha({ valores, alCambiar }: { valores: ValoresDeCancha; alCambiar: (valores: ValoresDeCancha) => void }) {
  const cambiar = (campo: keyof ValoresDeCancha) => (valor: string) => alCambiar({ ...valores, [campo]: valor });
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className={`col-span-2 ${claseEtiqueta}`}>
        Nombre de la cancha
        <input
          name="nombre"
          value={valores.nombre}
          onChange={(e) => cambiar("nombre")(e.target.value)}
          placeholder="Cancha 1"
          className={claseCampo}
        />
      </label>
      <label className={claseEtiqueta}>
        Abre
        <SelectorDeHora nombre="apertura" valor={valores.apertura} alCambiar={cambiar("apertura")} />
      </label>
      <label className={claseEtiqueta}>
        Cierra
        <SelectorDeHora nombre="cierre" valor={valores.cierre} alCambiar={cambiar("cierre")} />
      </label>
      <p className="col-span-2 -mt-1 text-xs text-cesped-700">
        Si cierra después de medianoche (p. ej., 01:00), elige esa hora: se entiende que es del día siguiente.
      </p>
      <label className={`col-span-2 ${claseEtiqueta}`}>
        Duración del turno
        <select
          name="duracionMinutos"
          value={valores.duracionMinutos}
          onChange={(e) => cambiar("duracionMinutos")(e.target.value)}
          className={claseCampo}
        >
          <option value="60">60 minutos</option>
          <option value="90">90 minutos</option>
        </select>
      </label>
    </div>
  );
}

export function FormularioNuevaCancha() {
  const [valores, setValores] = useState(valoresIniciales);
  const [resultado, accion, enviando] = useActionState(async (previo: ResultadoDeAccion, formData: FormData) => {
    const resultado = await accionRegistrarCancha(previo, formData);
    // Solo si se registró: el formulario queda listo para la siguiente cancha. Tras un error se conserva.
    if (resultado.ok) setValores(valoresIniciales());
    return resultado;
  }, SIN_RESULTADO);
  return (
    <form action={accion} className="space-y-4 rounded-2xl border-2 border-dashed border-cesped-200 bg-white p-4">
      <TituloSeccion>+ Agregar cancha</TituloSeccion>
      <CamposDeCancha valores={valores} alCambiar={setValores} />
      <Mensaje resultado={resultado} />
      <button type="submit" disabled={enviando} className={`${claseDeBoton("cancha")} w-full py-3`}>
        {enviando ? "Guardando…" : "Agregar cancha"}
      </button>
    </form>
  );
}

export function TarjetaDeCancha({ cancha }: { cancha: Cancha }) {
  const [editando, setEditando] = useState(false);
  const [resultadoEdicion, editar, guardando] = useActionState(accionEditarCancha, SIN_RESULTADO);
  const [resultadoEliminacion, eliminar, eliminando] = useActionState(accionEliminarCancha, SIN_RESULTADO);
  const [valores, setValores] = useState(() => valoresIniciales(cancha));

  if (editando) {
    return (
      <form action={editar} className="space-y-4 rounded-2xl border-2 border-cesped-500 bg-white p-4">
        <TituloSeccion>Editar {cancha.nombre}</TituloSeccion>
        <input type="hidden" name="nombreActual" value={cancha.nombre} />
        <CamposDeCancha valores={valores} alCambiar={setValores} />
        <Mensaje resultado={resultadoEdicion} />
        <div className="flex gap-2">
          <button type="submit" disabled={guardando} className={`${claseDeBoton("cancha")} flex-1`}>
            {guardando ? "Guardando…" : "Guardar cambios"}
          </button>
          <button type="button" onClick={() => setEditando(false)} className={claseDeBoton("secundario")}>
            Cerrar
          </button>
        </div>
      </form>
    );
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-cesped-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-l-8 border-cesped-600 p-4">
        <div className="min-w-0 flex-1 basis-48">
          <h3 className="font-display text-2xl font-bold uppercase leading-tight text-cesped-900">{cancha.nombre}</h3>
          <p className="text-sm text-cesped-700">
            {cancha.apertura} a {cancha.cierre} · turnos de {cancha.duracionMinutos} min
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setValores(valoresIniciales(cancha)); // al abrir, parte de los datos guardados
            setEditando(true);
          }}
          className={claseDeBoton("secundario")}
          aria-label={`Editar ${cancha.nombre}`}
        >
          Editar
        </button>
        <form
          action={eliminar}
          onSubmit={(evento) => {
            if (!confirm(`¿Eliminar "${cancha.nombre}"? Sus reservas pasadas se conservan.`)) evento.preventDefault();
          }}
        >
          <input type="hidden" name="nombre" value={cancha.nombre} />
          <button type="submit" disabled={eliminando} className={claseDeBoton("peligro")} aria-label={`Eliminar ${cancha.nombre}`}>
            Eliminar
          </button>
        </form>
      </div>
      {(resultadoEliminacion.error || resultadoEdicion.ok) && (
        <div className="px-4 pb-4">
          <Mensaje resultado={resultadoEliminacion.error ? resultadoEliminacion : resultadoEdicion} />
        </div>
      )}
    </article>
  );
}

export function CopiarLink({ link }: { link: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-xl border-2 border-cesped-500 bg-cesped-50 px-3 py-2.5 text-sm text-cesped-900">
        {link}
      </code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2000);
        }}
        className={`${claseDeBoton("principal")} shrink-0`}
      >
        {copiado ? "¡Copiado!" : "Copiar"}
      </button>
    </div>
  );
}
