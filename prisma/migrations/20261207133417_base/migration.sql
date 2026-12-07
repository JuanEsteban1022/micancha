-- CreateEnum
CREATE TYPE "EstadoReserva" AS ENUM ('activa', 'cancelada');

-- CreateEnum
CREATE TYPE "OrigenReserva" AS ENUM ('link', 'manual');

-- CreateTable
CREATE TABLE "Complejo" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "creadoEn" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Complejo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cancha" (
    "id" TEXT NOT NULL,
    "complejoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apertura" TEXT NOT NULL,
    "cierre" TEXT NOT NULL,
    "duracionMinutos" INTEGER NOT NULL,

    CONSTRAINT "Cancha_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reserva" (
    "id" TEXT NOT NULL,
    "canchaId" TEXT NOT NULL,
    "inicio" TIMESTAMPTZ(3) NOT NULL,
    "fin" TIMESTAMPTZ(3) NOT NULL,
    "jornada" DATE NOT NULL,
    "estado" "EstadoReserva" NOT NULL DEFAULT 'activa',
    "origen" "OrigenReserva" NOT NULL,
    "clienteNombre" TEXT NOT NULL,
    "clienteCelular" TEXT NOT NULL,
    "clienteEquipo" TEXT,
    "autorizacionEn" TIMESTAMPTZ(3) NOT NULL,
    "creadaPorCuentaId" TEXT,
    "motivoCancelacion" TEXT,
    "canceladaEn" TIMESTAMPTZ(3),
    "creadaEn" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reserva_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CuentaDueno" (
    "id" TEXT NOT NULL,
    "complejoId" TEXT NOT NULL,
    "correo" TEXT,
    "celular" TEXT,
    "hashContrasena" TEXT NOT NULL,
    "intentosFallidos" INTEGER NOT NULL DEFAULT 0,
    "bloqueadaHasta" TIMESTAMPTZ(3),

    CONSTRAINT "CuentaDueno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sesion" (
    "id" TEXT NOT NULL,
    "cuentaId" TEXT NOT NULL,
    "hashToken" TEXT NOT NULL,
    "iniciadaEn" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "venceEn" TIMESTAMPTZ(3) NOT NULL,
    "cerradaEn" TIMESTAMPTZ(3),

    CONSTRAINT "Sesion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Complejo_slug_key" ON "Complejo"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Cancha_complejoId_nombre_key" ON "Cancha"("complejoId", "nombre");

-- CreateIndex
CREATE INDEX "Reserva_canchaId_jornada_idx" ON "Reserva"("canchaId", "jornada");

-- CreateIndex
CREATE UNIQUE INDEX "CuentaDueno_complejoId_key" ON "CuentaDueno"("complejoId");

-- CreateIndex
CREATE UNIQUE INDEX "CuentaDueno_correo_key" ON "CuentaDueno"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "CuentaDueno_celular_key" ON "CuentaDueno"("celular");

-- CreateIndex
CREATE UNIQUE INDEX "Sesion_hashToken_key" ON "Sesion"("hashToken");

-- AddForeignKey
ALTER TABLE "Cancha" ADD CONSTRAINT "Cancha_complejoId_fkey" FOREIGN KEY ("complejoId") REFERENCES "Complejo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_canchaId_fkey" FOREIGN KEY ("canchaId") REFERENCES "Cancha"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_creadaPorCuentaId_fkey" FOREIGN KEY ("creadaPorCuentaId") REFERENCES "CuentaDueno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CuentaDueno" ADD CONSTRAINT "CuentaDueno_complejoId_fkey" FOREIGN KEY ("complejoId") REFERENCES "Complejo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sesion" ADD CONSTRAINT "Sesion_cuentaId_fkey" FOREIGN KEY ("cuentaId") REFERENCES "CuentaDueno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================================================
-- AÑADIDO A MANO (Prisma no puede expresarlo en schema.prisma). NO BORRAR.
-- Regla "sin solapamiento" (PRD §7, docs/dominio.md, ADR-0001): en una misma
-- cancha no puede haber dos reservas ACTIVAS cuyos intervalos [inicio, fin) se
-- crucen, aunque lleguen al mismo tiempo. La verifica
-- tests/integracion/restriccion-solapamiento.test.ts.
-- ============================================================================

-- Necesaria para combinar igualdad (canchaId) y rangos (&&) en un índice GiST.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Una reserva siempre termina después de empezar.
ALTER TABLE "Reserva"
  ADD CONSTRAINT "Reserva_fin_despues_de_inicio" CHECK ("fin" > "inicio");

-- [inicio, fin): una reserva de 19:00 a 20:00 y otra de 20:00 a 21:00 NO se solapan.
-- Las canceladas no cuentan: liberan el turno (HU-005).
ALTER TABLE "Reserva"
  ADD CONSTRAINT "Reserva_sin_solapamiento"
  EXCLUDE USING gist ("canchaId" WITH =, tstzrange("inicio", "fin", '[)') WITH &&)
  WHERE ("estado" = 'activa');
