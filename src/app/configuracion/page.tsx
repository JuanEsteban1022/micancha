import Link from "next/link";
import { io } from "next/cache";
import { headers } from "next/headers";
import { Suspense } from "react";
import { cargarComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { Aviso, Contenido, Encabezado, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { SLUG_COMPLEJO_PILOTO } from "./complejo-actual";
import { CopiarLink, FormularioNuevaCancha, TarjetaDeCancha } from "./formularios";

// Configuración de canchas (HU-001b). Parte privada del dueño, SIN protección hasta HU-001a (R13).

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
  await io(); // datos frescos de la base en cada visita, no al compilar
  const cargado = await cargarComplejo(prisma(), SLUG_COMPLEJO_PILOTO);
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
      <Encabezado antetitulo="Configuración" titulo={cargado.complejo.nombre} volverA="/" />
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
              <Aviso>Todavía no tienes canchas. Agrega la primera abajo.</Aviso>
            )}
            {cargado.canchas.map((cancha) => (
              <TarjetaDeCancha key={cancha.id} cancha={cancha} />
            ))}
          </section>
          </div>

          {cargado.canchas.length < 3 && (
            <div className="lg:sticky lg:top-6">
              <FormularioNuevaCancha />
            </div>
          )}
        </div>
      </Contenido>
    </>
  );
}
