-- DropIndex
DROP INDEX "Cancha_complejoId_nombre_key";

-- AlterTable
ALTER TABLE "Cancha" ADD COLUMN     "eliminadaEn" TIMESTAMPTZ(3);

-- CreateIndex
CREATE UNIQUE INDEX "Cancha_complejoId_nombre_key" ON "Cancha"("complejoId", "nombre") WHERE ("eliminadaEn" IS NULL);


-- ============================================================================
-- AÑADIDO A MANO (Prisma no puede expresarlo en schema.prisma). NO BORRAR.
-- HU-001a R1: la cuenta del dueño inicia sesión con correo o celular, así que
-- debe tener al menos uno de los dos.
-- ============================================================================
ALTER TABLE "CuentaDueno"
  ADD CONSTRAINT "CuentaDueno_correo_o_celular" CHECK ("correo" IS NOT NULL OR "celular" IS NOT NULL);
