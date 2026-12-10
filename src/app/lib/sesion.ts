// Sesión del dueño en el servidor (HU-001a). Se lee en cada petición (Next 16: dentro de <Suspense>).
// La cookie es httpOnly: el código del navegador no puede leerla. En la base solo está su hash.
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { obtenerSesion } from "@/datos/acceso";
import { prisma } from "@/datos/prisma";
import { COOKIE_DE_SESION } from "./cookie-de-sesion";

export async function tokenDeSesion(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_DE_SESION)?.value;
}

/**
 * Exige una sesión vigente (R6). Sin sesión va a /ingresar sin aviso; si venció, con el aviso de R3.
 * Úsala en cada página privada y en CADA Server Action privada: las acciones se pueden invocar
 * directamente con un POST, sin pasar por la página.
 */
export async function exigirSesion(): Promise<{ cuentaId: string; slug: string }> {
  const token = await tokenDeSesion();
  // Next 16: avisar que sigue una lectura de la hora y de la base que depende de cada petición;
  // sin esto, al prerenderizar para la navegación instantánea falla con "unstable value new Date()".
  await io();
  const sesion = await obtenerSesion(prisma(), token, new Date());
  if (!sesion) redirect("/ingresar");
  if (sesion.estado === "vencida") redirect("/ingresar?vencida=1");
  return { cuentaId: sesion.cuentaId, slug: sesion.slug };
}

export async function guardarCookieDeSesion(token: string, venceEn: Date): Promise<void> {
  (await cookies()).set(COOKIE_DE_SESION, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: venceEn,
  });
}

export async function borrarCookieDeSesion(): Promise<void> {
  (await cookies()).delete(COOKIE_DE_SESION);
}
