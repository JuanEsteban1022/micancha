// ¿Dos cadenas de conexión apuntan a la misma base de Postgres? Lo usa la preparación de la E2E
// (scripts/preparar-e2e.mts) para no vaciar NUNCA la base principal.

function identidad(url: string): string | null {
  try {
    const u = new URL(url);
    // Neon: "ep-x-pooler.región…" y "ep-x.región…" son la misma base (con y sin pooler).
    const servidor = u.hostname.toLowerCase().replace(/^([^.]+)-pooler\./, "$1.");
    return `${servidor}:${u.port || "5432"}${decodeURIComponent(u.pathname)}`;
  } catch {
    return null;
  }
}

/**
 * ¿`candidata` es la misma base que `principal`? Coinciden si tienen el mismo servidor (sin "-pooler"),
 * puerto y nombre de base; el usuario y los parámetros no cuentan. Si la candidata no se puede leer,
 * se asume que sí (mejor no vaciar nada). Si no hay principal con qué comparar, no lo es.
 */
export function esLaMismaBase(candidata: string | undefined, principal: string | undefined): boolean {
  if (!candidata) return true;
  if (!principal) return false;
  const a = identidad(candidata);
  if (a === null) return true;
  return a === identidad(principal);
}
