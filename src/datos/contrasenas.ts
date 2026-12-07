// Hash de contraseñas con scrypt de Node (decidido con el usuario el 2026-12-07; ADR-0001).
// Sin dependencias del proyecto: lo usa también scripts/crear-cuenta.ts, que corre con Node directo.
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// Parámetros de scrypt (OWASP: N ≥ 2^17 con r=8, p=1). maxmem debe cubrir 128 * N * r bytes.
const N = 2 ** 17;
const R = 8;
const P = 1;
const LARGO_DE_CLAVE = 64;
const LARGO_DE_SAL = 16;
const PREFIJO = "scrypt";

function derivar(contrasena: string, sal: Buffer, opciones: ScryptOptions): Promise<Buffer> {
  return new Promise((resolver, rechazar) => {
    scrypt(contrasena.normalize("NFKC"), sal, LARGO_DE_CLAVE, opciones, (error, clave) =>
      error ? rechazar(error) : resolver(clave),
    );
  });
}

const maxmem = (n: number, r: number) => 128 * n * r * 2;

/** "scrypt$N$r$p$sal$hash" (sal y hash en base64). Cada llamada usa una sal nueva. */
export async function hashearContrasena(contrasena: string): Promise<string> {
  const sal = randomBytes(LARGO_DE_SAL);
  const clave = await derivar(contrasena, sal, { N, r: R, p: P, maxmem: maxmem(N, R) });
  return [PREFIJO, N, R, P, sal.toString("base64"), clave.toString("base64")].join("$");
}

export function esHashDeContrasena(valor: string): boolean {
  const partes = valor.split("$");
  return partes.length === 6 && partes[0] === PREFIJO;
}

/** Compara en tiempo constante. Un hash con formato desconocido nunca coincide. */
export async function verificarContrasena(contrasena: string, hash: string): Promise<boolean> {
  if (!esHashDeContrasena(hash)) return false;
  const [, n, r, p, salBase64, claveBase64] = hash.split("$");
  const esperada = Buffer.from(claveBase64, "base64");
  const obtenida = await derivar(contrasena, Buffer.from(salBase64, "base64"), {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: maxmem(Number(n), Number(r)),
  });
  return obtenida.length === esperada.length && timingSafeEqual(obtenida, esperada);
}
