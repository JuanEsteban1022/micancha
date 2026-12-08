// ¿Dos cadenas de conexión apuntan a la misma base de Postgres? Lo usa la preparación de la E2E
// (scripts/preparar-e2e.mts) para no vaciar NUNCA la base principal.

/** Neon: "ep-x-pooler.región…" y "ep-x.región…" son el mismo servidor (con y sin pooler). */
function normalizarServidor(servidor: string): string {
  return servidor.trim().toLowerCase().replace(/^([^.]+)-pooler\./, "$1.");
}

function identidad(url: string): string | null {
  try {
    const u = new URL(url);
    return `${normalizarServidor(u.hostname)}:${u.port || "5432"}${decodeURIComponent(u.pathname)}`;
  } catch {
    return null;
  }
}

function servidorDe(url: string): string | null {
  try {
    return normalizarServidor(new URL(url).hostname);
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

export interface ConexionesDeLaE2E {
  /** DATABASE_URL_PRUEBAS: la que se va a vaciar. */
  pruebas: string | undefined;
  /** DATABASE_URL y DIRECT_URL de la base principal, si existen (en local, desde .env). */
  principal: string | undefined;
  directa: string | undefined;
  /** NEON_SERVIDOR_PRINCIPAL: solo el servidor de la base principal (en CI no hay su URL). */
  servidorPrincipal: string | undefined;
  enCI: boolean;
}

/** Solo un nombre de servidor: letras, números, guiones y puntos (sin protocolo, usuario, puerto ni base). */
const SERVIDOR = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/** Por qué NO se debe vaciar la base de pruebas, o null si es seguro. */
export function motivoParaNoVaciar(conexiones: ConexionesDeLaE2E): string | null {
  const { pruebas, principal, directa, enCI } = conexiones;
  const servidorPrincipal = conexiones.servidorPrincipal?.trim() || undefined;
  if (!pruebas) return "Falta DATABASE_URL_PRUEBAS: la E2E solo corre contra la base de pruebas.";
  // Con otro formato (":5432", "postgresql://", "/neondb"…) no coincidiría con nada y la protección
  // quedaría desactivada sin avisar: se frena (revisión de IA del PR #23).
  if (servidorPrincipal && !SERVIDOR.test(servidorPrincipal)) {
    return "NEON_SERVIDOR_PRINCIPAL tiene un formato inválido: debe ser solo el servidor (p. ej., ep-algo.us-east-2.aws.neon.tech), sin protocolo, usuario, puerto ni base.";
  }
  const principalPorUrl = esLaMismaBase(pruebas, principal) || esLaMismaBase(pruebas, directa);
  const servidor = servidorDe(pruebas);
  const principalPorServidor = servidor === null || (!!servidorPrincipal && servidor === normalizarServidor(servidorPrincipal));
  if (principalPorUrl || principalPorServidor) {
    return "DATABASE_URL_PRUEBAS apunta a la base principal (o no se puede leer): la E2E la vaciaría. Revisa la configuración.";
  }
  // En CI no existe la URL de la base principal: sin su servidor no habría con qué comparar.
  if (enCI && !servidorPrincipal) return "En CI falta NEON_SERVIDOR_PRINCIPAL: sin él no se puede comprobar que no es la base principal.";
  return null;
}
