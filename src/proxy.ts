import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_DE_SESION } from "@/app/lib/cookie-de-sesion";

// Chequeo optimista de la parte privada (HU-001a R6): sin cookie de sesión, a /ingresar antes de dibujar la página.
// Si la redirección ocurriera dentro del <Suspense> de la página, el navegador guardaría esa /agenda con la
// redirección pendiente y la repetiría después de iniciar sesión. La validación real sigue en exigirSesion().
export function proxy(request: NextRequest) {
  if (request.cookies.has(COOKIE_DE_SESION)) return NextResponse.next();
  return NextResponse.redirect(new URL("/ingresar", request.url));
}

export const config = {
  matcher: ["/agenda", "/agenda/:path*", "/configuracion"],
};
