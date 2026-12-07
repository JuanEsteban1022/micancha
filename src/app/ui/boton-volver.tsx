"use client";

import { useRouter } from "next/navigation";

/**
 * Vuelve a la pantalla anterior del historial. Si se llegó directo (p. ej., desde un link de
 * WhatsApp) no hay pantalla anterior en la app, así que va a `alternativa`.
 */
export function BotonVolver({ alternativa }: { alternativa: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const vieneDeLaApp = document.referrer !== "" && new URL(document.referrer).origin === window.location.origin;
        if (vieneDeLaApp && window.history.length > 1) router.back();
        else router.push(alternativa);
      }}
      className="flex min-h-11 items-center gap-1 rounded-lg py-2.5 pr-3 text-sm font-semibold text-white hover:text-amarillo-300"
    >
      <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5" fill="currentColor">
        <path d="M12.7 4.3a1 1 0 010 1.4L8.4 10l4.3 4.3a1 1 0 01-1.4 1.4l-5-5a1 1 0 010-1.4l5-5a1 1 0 011.4 0z" />
      </svg>
      Volver
    </button>
  );
}
