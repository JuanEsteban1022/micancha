import Link from "next/link";
import { accionCerrarSesion } from "@/app/ingresar/acciones";

// Navegación de la parte privada del dueño: Agenda · Configuración · Cerrar sesión.
export function NavDueno({ actual }: { actual: "agenda" | "configuracion" }) {
  const clase = (activo: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      activo ? "bg-amarillo-400 text-cesped-900" : "border border-white/40 text-white hover:bg-white/10"
    }`;
  return (
    <nav aria-label="Menú del dueño" className="mt-4 flex flex-wrap gap-2">
      <Link href="/agenda" aria-current={actual === "agenda" ? "page" : undefined} className={clase(actual === "agenda")}>
        Agenda
      </Link>
      <Link
        href="/configuracion"
        aria-current={actual === "configuracion" ? "page" : undefined}
        className={clase(actual === "configuracion")}
      >
        Configuración
      </Link>
      <form action={accionCerrarSesion}>
        <button type="submit" className={clase(false)}>
          Cerrar sesión
        </button>
      </form>
    </nav>
  );
}
