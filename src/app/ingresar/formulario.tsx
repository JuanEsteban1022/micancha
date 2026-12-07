"use client";

import { useActionState, useState } from "react";
import { claseDeBoton, Tarjeta } from "@/app/ui/componentes";
import { accionIngresar, type ResultadoDeIngreso } from "./acciones";

const SIN_RESULTADO: ResultadoDeIngreso = {};
const claseCampo =
  "mt-1 w-full rounded-xl border-2 border-cesped-500 bg-white px-3 py-2.5 text-base text-cesped-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400";
const claseEtiqueta = "block text-sm font-semibold text-cesped-800";

export function FormularioDeIngreso() {
  const [resultado, accion, enviando] = useActionState(accionIngresar, SIN_RESULTADO);
  // Controlado: tras un error se conserva el correo o celular (la contraseña sí se vacía).
  const [identificador, setIdentificador] = useState("");

  return (
    <form action={accion} className="space-y-4" noValidate>
      <Tarjeta className="space-y-4">
        <label className={claseEtiqueta}>
          Correo o celular
          <input
            name="identificador"
            autoComplete="username"
            placeholder="hernan@ejemplo.com o 3151234567"
            value={identificador}
            onChange={(e) => setIdentificador(e.target.value)}
            className={claseCampo}
          />
        </label>
        <label className={claseEtiqueta}>
          Contraseña
          <input name="contrasena" type="password" autoComplete="current-password" className={claseCampo} />
        </label>
      </Tarjeta>
      {resultado.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {resultado.error}
        </p>
      )}
      <button type="submit" disabled={enviando} className={`${claseDeBoton("principal")} w-full py-3.5 text-base`}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
