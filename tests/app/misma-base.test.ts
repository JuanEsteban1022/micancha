import { describe, expect, it } from "vitest";
import { esLaMismaBase, motivoParaNoVaciar } from "@/datos/misma-base";

// La E2E vacía DATABASE_URL_PRUEBAS: antes comprueba que no sea la base principal escrita de otra forma.
// Direcciones inventadas: no son las de este proyecto.
const DIRECTA = "postgresql://usuario:clave@ep-ejemplo-123.us-east-2.aws.neon.tech/neondb?sslmode=require";
const POOLER = "postgresql://usuario:clave@ep-ejemplo-123-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const PRUEBAS = "postgresql://usuario:clave@ep-otra-rama-456.us-east-2.aws.neon.tech/neondb?sslmode=require";

describe("esLaMismaBase", () => {
  it("la misma dirección es la misma base", () => {
    expect(esLaMismaBase(DIRECTA, DIRECTA)).toBe(true);
  });

  it("la versión con pooler y la directa son la misma base", () => {
    expect(esLaMismaBase(POOLER, DIRECTA)).toBe(true);
  });

  it("otros parámetros, otro usuario o mayúsculas en el servidor no cambian la base", () => {
    expect(esLaMismaBase(DIRECTA.replace("?sslmode=require", ""), DIRECTA)).toBe(true);
    expect(esLaMismaBase(DIRECTA.replace("usuario:clave", "otro:otra"), DIRECTA)).toBe(true);
    expect(esLaMismaBase(DIRECTA.replace("ep-ejemplo-123", "EP-EJEMPLO-123"), DIRECTA)).toBe(true);
  });

  it("otra rama de Neon (otro servidor) es otra base", () => {
    expect(esLaMismaBase(PRUEBAS, DIRECTA)).toBe(false);
    expect(esLaMismaBase(PRUEBAS, POOLER)).toBe(false);
  });

  it("otro nombre de base en el mismo servidor es otra base", () => {
    expect(esLaMismaBase(DIRECTA.replace("/neondb", "/pruebas"), DIRECTA)).toBe(false);
  });

  it("si alguna no se puede leer, se asume que es la misma (no se vacía nada)", () => {
    expect(esLaMismaBase("no es una url", DIRECTA)).toBe(true);
    expect(esLaMismaBase(DIRECTA, undefined)).toBe(false);
    expect(esLaMismaBase(undefined, DIRECTA)).toBe(true);
  });
});

describe("motivoParaNoVaciar (guarda de la E2E)", () => {
  const base = { pruebas: PRUEBAS, principal: undefined, directa: undefined, servidorPrincipal: undefined, enCI: false };
  const SERVIDOR_PRINCIPAL = "ep-ejemplo-123.us-east-2.aws.neon.tech";

  it("sin DATABASE_URL_PRUEBAS no se vacía nada", () => {
    expect(motivoParaNoVaciar({ ...base, pruebas: undefined })).toMatch(/Falta DATABASE_URL_PRUEBAS/);
  });

  it("en local, si la de pruebas es la principal (con o sin pooler), no se vacía", () => {
    expect(motivoParaNoVaciar({ ...base, pruebas: POOLER, directa: DIRECTA })).toMatch(/base principal/);
    expect(motivoParaNoVaciar({ ...base, pruebas: DIRECTA, principal: POOLER })).toMatch(/base principal/);
  });

  it("en local, con bases distintas, se puede vaciar", () => {
    expect(motivoParaNoVaciar({ ...base, principal: POOLER, directa: DIRECTA })).toBeNull();
  });

  it("en CI es obligatorio NEON_SERVIDOR_PRINCIPAL", () => {
    expect(motivoParaNoVaciar({ ...base, enCI: true })).toMatch(/NEON_SERVIDOR_PRINCIPAL/);
  });

  it("en CI, si la de pruebas está en el servidor principal (con o sin pooler), no se vacía", () => {
    expect(motivoParaNoVaciar({ ...base, enCI: true, pruebas: DIRECTA, servidorPrincipal: SERVIDOR_PRINCIPAL })).toMatch(/base principal/);
    expect(motivoParaNoVaciar({ ...base, enCI: true, pruebas: POOLER, servidorPrincipal: SERVIDOR_PRINCIPAL })).toMatch(/base principal/);
    expect(motivoParaNoVaciar({ ...base, enCI: true, pruebas: DIRECTA, servidorPrincipal: "EP-EJEMPLO-123-pooler.us-east-2.aws.neon.tech" })).toMatch(/base principal/);
  });

  it("en CI, con la de pruebas en otro servidor, se puede vaciar", () => {
    expect(motivoParaNoVaciar({ ...base, enCI: true, servidorPrincipal: SERVIDOR_PRINCIPAL })).toBeNull();
  });

  it("si la de pruebas no se puede leer, no se vacía", () => {
    expect(motivoParaNoVaciar({ ...base, pruebas: "no es una url", enCI: true, servidorPrincipal: SERVIDOR_PRINCIPAL })).toMatch(/base principal/);
  });

  // Revisión de IA del PR #23: con un formato inválido la protección no debe desactivarse en silencio.
  it.each([
    "ep-ejemplo-123.us-east-2.aws.neon.tech:5432",
    "postgresql://ep-ejemplo-123.us-east-2.aws.neon.tech",
    "ep-ejemplo-123.us-east-2.aws.neon.tech/neondb",
    "usuario@ep-ejemplo-123.us-east-2.aws.neon.tech",
    "\"ep-ejemplo-123.us-east-2.aws.neon.tech\"",
    "ep ejemplo 123",
  ])("un servidor principal con formato inválido (%s) frena la E2E", (servidorPrincipal) => {
    expect(motivoParaNoVaciar({ ...base, enCI: true, servidorPrincipal })).toMatch(/NEON_SERVIDOR_PRINCIPAL.*formato/);
  });

  it("un servidor principal válido con espacios alrededor se acepta", () => {
    expect(motivoParaNoVaciar({ ...base, enCI: true, servidorPrincipal: `  ${SERVIDOR_PRINCIPAL}  ` })).toBeNull();
  });

  it("un servidor principal de solo espacios cuenta como que falta (en CI frena)", () => {
    expect(motivoParaNoVaciar({ ...base, enCI: true, servidorPrincipal: "   " })).toMatch(/En CI falta NEON_SERVIDOR_PRINCIPAL/);
  });

  it("un servidor principal válido en mayúsculas o con -pooler se acepta si no es el de pruebas", () => {
    expect(motivoParaNoVaciar({ ...base, enCI: true, servidorPrincipal: "EP-EJEMPLO-123.US-EAST-2.AWS.NEON.TECH" })).toBeNull();
    expect(motivoParaNoVaciar({ ...base, enCI: true, servidorPrincipal: "ep-ejemplo-123-pooler.us-east-2.aws.neon.tech" })).toBeNull();
  });
});
