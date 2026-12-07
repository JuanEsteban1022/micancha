"use client";

import { useActionState, useState } from "react";
import type { Cancha } from "@/dominio";
import {
  accionEditarCancha,
  accionEliminarCancha,
  accionRegistrarCancha,
  type ResultadoDeAccion,
} from "./acciones";

const SIN_RESULTADO: ResultadoDeAccion = {};

function Mensaje({ resultado }: { resultado: ResultadoDeAccion }) {
  if (resultado.error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {resultado.error}
      </p>
    );
  }
  if (resultado.ok) {
    return (
      <p role="status" className="text-sm text-emerald-700">
        {resultado.ok}
      </p>
    );
  }
  return null;
}

const claseCampo = "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base";

/** Campos de una cancha. Sin validación del navegador: las reglas y mensajes son los del dominio. */
function CamposDeCancha({ cancha }: { cancha?: Cancha }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="col-span-2 text-sm font-medium">
        Nombre
        <input name="nombre" defaultValue={cancha?.nombre} placeholder="Cancha 1" className={claseCampo} />
      </label>
      <label className="text-sm font-medium">
        Abre
        <input name="apertura" defaultValue={cancha?.apertura ?? "16:00"} placeholder="16:00" inputMode="numeric" className={claseCampo} />
      </label>
      <label className="text-sm font-medium">
        Cierra
        <input name="cierre" defaultValue={cancha?.cierre ?? "23:00"} placeholder="23:00" inputMode="numeric" className={claseCampo} />
      </label>
      <label className="col-span-2 text-sm font-medium">
        Duración del turno
        <select name="duracionMinutos" defaultValue={String(cancha?.duracionMinutos ?? 60)} className={claseCampo}>
          <option value="60">60 minutos</option>
          <option value="90">90 minutos</option>
        </select>
      </label>
    </div>
  );
}

const claseBoton = "rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";

export function FormularioNuevaCancha() {
  const [resultado, accion, enviando] = useActionState(accionRegistrarCancha, SIN_RESULTADO);
  return (
    <form action={accion} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
      <h2 className="font-semibold">Agregar cancha</h2>
      <CamposDeCancha />
      <Mensaje resultado={resultado} />
      <button type="submit" disabled={enviando} className={`${claseBoton} bg-emerald-700 text-white`}>
        {enviando ? "Guardando…" : "Agregar cancha"}
      </button>
    </form>
  );
}

export function TarjetaDeCancha({ cancha }: { cancha: Cancha }) {
  const [editando, setEditando] = useState(false);
  const [resultadoEdicion, editar, guardando] = useActionState(accionEditarCancha, SIN_RESULTADO);
  const [resultadoEliminacion, eliminar, eliminando] = useActionState(accionEliminarCancha, SIN_RESULTADO);

  if (editando) {
    return (
      <form action={editar} className="space-y-3 rounded-xl border border-emerald-300 bg-white p-4">
        <input type="hidden" name="nombreActual" value={cancha.nombre} />
        <CamposDeCancha cancha={cancha} />
        <Mensaje resultado={resultadoEdicion} />
        <div className="flex gap-2">
          <button type="submit" disabled={guardando} className={`${claseBoton} bg-emerald-700 text-white`}>
            {guardando ? "Guardando…" : "Guardar"}
          </button>
          <button type="button" onClick={() => setEditando(false)} className={`${claseBoton} border border-zinc-300`}>
            Cerrar
          </button>
        </div>
      </form>
    );
  }

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{cancha.nombre}</h3>
          <p className="text-sm text-zinc-600">
            {cancha.apertura} a {cancha.cierre} · turnos de {cancha.duracionMinutos} min
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => setEditando(true)} className={`${claseBoton} border border-zinc-300`}>
            Editar
          </button>
          <form
            action={eliminar}
            onSubmit={(evento) => {
              if (!confirm(`¿Eliminar "${cancha.nombre}"? Sus reservas pasadas se conservan.`)) evento.preventDefault();
            }}
          >
            <input type="hidden" name="nombre" value={cancha.nombre} />
            <button type="submit" disabled={eliminando} className={`${claseBoton} border border-red-300 text-red-700`}>
              Eliminar
            </button>
          </form>
        </div>
      </div>
      <Mensaje resultado={resultadoEliminacion} />
      {resultadoEdicion.ok && <Mensaje resultado={resultadoEdicion} />}
    </article>
  );
}

export function CopiarLink({ link }: { link: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm">{link}</code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2000);
        }}
        className={`${claseBoton} shrink-0 bg-zinc-900 text-white`}
      >
        {copiado ? "¡Copiado!" : "Copiar"}
      </button>
    </div>
  );
}
