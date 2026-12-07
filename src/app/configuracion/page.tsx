import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { cargarComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { Aviso, Contenido, Encabezado, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { exigirSesion } from "@/app/lib/sesion";
import { accionCerrarSesion } from "@/app/ingresar/acciones";
import { CopiarLink, FormularioNuevaCancha, TarjetaDeCancha } from "./formularios";

// Configuración de canchas (HU-001b). Parte privada: exige la sesión del dueño (HU-001a R6).

export default function Configuracion() {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Configuración" titulo="Cargando…" volverA="/" />
          <Contenido>
            <p className="text-cesped-800">Cargando configuración…</p>
          </Contenido>
        </>
      }
    >
      <ContenidoDeConfiguracion />
    </Suspense>
  );
}

async function ContenidoDeConfiguracion() {
  const { slug } = await exigirSesion(); // sin sesión, redirige a /ingresar (lee la cookie en cada visita)
  const cargado = await cargarComplejo(prisma(), slug);
  if (!cargado) {
    return (
      <>
        <Encabezado antetitulo="Configuración" titulo="MiCancha" volverA="/" />
        <Contenido>
          <Aviso tono="alerta">
            No existe el complejo del piloto. Ejecuta <code>npm run db:sembrar</code>.
          </Aviso>
        </Contenido>
      </>
    );
  }

  const encabezados = await headers();
  const host = encabezados.get("host") ?? "localhost:3000";
  const protocolo = host.startsWith("localhost") ? "http" : "https";
  const link = `${protocolo}://${host}${cargado.complejo.linkPublico}`;

  return (
    <>
      <Encabezado antetitulo="Configuración" titulo={cargado.complejo.nombre} volverA="/">
        <form action={accionCerrarSesion} className="mt-4">
          <button type="submit" className="rounded-lg border border-white/40 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10">
            Cerrar sesión
          </button>
        </form>
      </Encabezado>
      <Contenido>
        {/* Pantallas anchas: a la izquierda el link y las canchas; a la derecha el formulario, siempre visible. */}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
          <Tarjeta className="space-y-3">
            <TituloSeccion>Tu link de reservas</TituloSeccion>
            <p className="text-sm text-cesped-800">Compártelo por WhatsApp: tus clientes ven los horarios libres y reservan solos.</p>
            <CopiarLink link={link} />
            <Link href={cargado.complejo.linkPublico} className="inline-block text-sm font-semibold text-cesped-700 underline">
              Ver como cliente →
            </Link>
          </Tarjeta>

          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <TituloSeccion>Tus canchas</TituloSeccion>
              <span className="font-display text-lg font-bold text-cesped-700">{cargado.canchas.length} de 3</span>
            </div>
            {cargado.canchas.length === 0 && (
              <Aviso>Todavía no tienes canchas. Agrega la primera con el formulario.</Aviso>
            )}
            {cargado.canchas.map((cancha) => (
              <TarjetaDeCancha key={cancha.id} cancha={cancha} />
            ))}
          </section>
          </div>

          <div className="lg:sticky lg:top-6">
            <FormularioNuevaCancha />
          </div>
        </div>
      </Contenido>
    </>
  );
}
