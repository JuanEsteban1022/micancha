import Link from "next/link";
import { io } from "next/cache";
import { headers } from "next/headers";
import { Suspense } from "react";
import { cargarComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { SLUG_COMPLEJO_PILOTO } from "./complejo-actual";
import { CopiarLink, FormularioNuevaCancha, TarjetaDeCancha } from "./formularios";

// Configuración de canchas (HU-001b). Parte privada del dueño, SIN protección hasta HU-001a (R13).

export default function Configuracion() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <Suspense fallback={<p className="text-zinc-500">Cargando configuración…</p>}>
        <ContenidoDeConfiguracion />
      </Suspense>
    </main>
  );
}

async function ContenidoDeConfiguracion() {
  await io(); // datos frescos de la base en cada visita, no al compilar
  const cargado = await cargarComplejo(prisma(), SLUG_COMPLEJO_PILOTO);
  if (!cargado) {
    return (
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
        No existe el complejo del piloto. Ejecuta <code>npm run db:sembrar</code>.
      </p>
    );
  }

  const encabezados = await headers();
  const host = encabezados.get("host") ?? "localhost:3000";
  const protocolo = host.startsWith("localhost") ? "http" : "https";
  const link = `${protocolo}://${host}${cargado.complejo.linkPublico}`;

  return (
    <>
      <header className="mb-6">
        <p className="text-sm font-medium text-emerald-700">Configuración</p>
        <h1 className="text-2xl font-bold">{cargado.complejo.nombre}</h1>
      </header>

      <section className="mb-8 space-y-2">
        <h2 className="font-semibold">Tu link de reservas</h2>
        <p className="text-sm text-zinc-600">Compártelo por WhatsApp: tus clientes ven los horarios libres.</p>
        <CopiarLink link={link} />
        <Link href={cargado.complejo.linkPublico} className="text-sm text-emerald-700 underline">
          Ver como cliente
        </Link>
      </section>

      <section className="mb-8 space-y-3">
        <h2 className="font-semibold">Canchas ({cargado.canchas.length} de 3)</h2>
        {cargado.canchas.length === 0 && <p className="text-sm text-zinc-600">Todavía no tienes canchas.</p>}
        {cargado.canchas.map((cancha) => (
          <TarjetaDeCancha key={cancha.id} cancha={cancha} />
        ))}
      </section>

      <FormularioNuevaCancha />
    </>
  );
}
