import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Guardarraíl de arquitectura: src/dominio es TypeScript puro (ADR-0001, docs/arquitectura.md).
// Comprueba que la regla de eslint.config.mjs sigue bloqueando los imports prohibidos.
const eslint = new ESLint();
const archivoDelDominio = "src/dominio/archivo-de-prueba.ts";

async function erroresDeImport(codigo: string): Promise<string[]> {
  const [resultado] = await eslint.lintText(codigo, { filePath: archivoDelDominio });
  return resultado.messages
    .filter((m) => m.ruleId === "no-restricted-imports")
    .map((m) => m.message);
}

describe("límites del dominio", () => {
  it.each([
    'import { redirect } from "next/navigation";',
    'import React from "react";',
    'import { createRoot } from "react-dom/client";',
    'import { PrismaClient } from "@prisma/client";',
    'import pagina from "@/app/page";',
    'import pagina from "../app/page";',
    'import layout from "../../app/layout";',
    'import { PrismaClient } from "@/generated/prisma/client";',
    'import { PrismaClient } from "../generated/prisma/client";',
    'import { prisma } from "@/datos/prisma";',
    'import { prisma } from "../datos/prisma";',
  ])("bloquea: %s", async (codigo) => {
    const errores = await erroresDeImport(codigo);
    expect(errores).toHaveLength(1);
    expect(errores[0]).toContain("src/dominio es TypeScript puro");
  }, 30_000);

  it("permite imports dentro del propio dominio", async () => {
    const errores = await erroresDeImport('import { algo } from "./otro-modulo";');
    expect(errores).toHaveLength(0);
  }, 30_000);
});
