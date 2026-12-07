import { describe, expect, it } from "vitest";
import { esLaMismaBase } from "@/datos/misma-base";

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
