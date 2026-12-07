import { describe, expect, it } from "vitest";
import {
  ErrorDeDominio,
  MENSAJE_SESION_VENCIDA,
  estadoDeSesion,
  evaluarIntento,
  normalizarIdentificador,
  validarDatosDeIngreso,
  type EstadoDeAcceso,
} from "@/dominio";

// HU-001a · Iniciar sesión como dueño: escenarios que son reglas puras del dominio.
// Los que necesitan base de datos y hash real están en tests/integracion/acceso.test.ts.
// Los tests salen de specs/HU-001a/spec.md: no se cambian para que pasen.

const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const SIN_INTENTOS: EstadoDeAcceso = { intentosFallidos: 0, bloqueadaHasta: null };

describe("HU-001a · Iniciar sesión como dueño (dominio)", () => {
  it("Sesión vencida", () => {
    // Dado que inició sesión el sábado 5 a las 10:00 y usó la agenda todos los días hasta el viernes 18
    const resultado = evaluarIntento(SIN_INTENTOS, { credencialesCorrectas: true, ahora: enColombia("2026-12-05T10:00") });
    if (resultado.tipo !== "aceptado") throw new Error("debía aceptar");
    const sesion = { venceEn: resultado.venceEn, cerradaEn: null };
    expect(estadoDeSesion(sesion, enColombia("2026-12-18T22:00"))).toBe("vigente");

    // Cuando abre la agenda el sábado 19 a las 10:01: se le pide iniciar sesión de nuevo, con aviso
    expect(estadoDeSesion(sesion, enColombia("2026-12-19T10:01"))).toBe("vencida");
    expect(MENSAJE_SESION_VENCIDA).toBe("Tu sesión venció. Inicia sesión de nuevo");
  });

  it("Contraseña incorrecta", () => {
    const resultado = evaluarIntento(SIN_INTENTOS, { credencialesCorrectas: false, ahora: enColombia("2026-12-05T10:00") });

    expect(resultado).toMatchObject({ tipo: "rechazado", mensaje: "Correo, celular o contraseña incorrectos" });
  });

  it("Datos de inicio de sesión vacíos", () => {
    const accion = () => validarDatosDeIngreso("hernan@ejemplo.com", "");

    expect(accion).toThrow(ErrorDeDominio);
    expect(accion).toThrow("Escribe tu correo o celular y tu contraseña");
  });

  it("Bloqueo tras 5 intentos fallidos", () => {
    // Dado que Hernán falló 5 veces seguidas, la última el sábado 5 a las 10:00
    let estado = SIN_INTENTOS;
    for (const minuto of ["09:56", "09:57", "09:58", "09:59", "10:00"]) {
      const fallo = evaluarIntento(estado, { credencialesCorrectas: false, ahora: enColombia(`2026-12-05T${minuto}`) });
      estado = fallo.estado;
    }

    // Cuando intenta con su contraseña correcta a las 10:05: se rechaza
    const a1005 = evaluarIntento(estado, { credencialesCorrectas: true, ahora: enColombia("2026-12-05T10:05") });
    expect(a1005).toMatchObject({ tipo: "rechazado", mensaje: "Demasiados intentos. Intenta de nuevo en 15 minutos" });

    // Y si lo intenta de nuevo a las 10:16, entra
    const a1016 = evaluarIntento(a1005.estado, { credencialesCorrectas: true, ahora: enColombia("2026-12-05T10:16") });
    expect(a1016.tipo).toBe("aceptado");
  });
});

describe("HU-001a · reglas adicionales", () => {
  it("R5: los intentos deben ser seguidos: un acierto reinicia el contador", () => {
    let estado = SIN_INTENTOS;
    for (let i = 0; i < 4; i++) {
      estado = evaluarIntento(estado, { credencialesCorrectas: false, ahora: enColombia("2026-12-05T10:00") }).estado;
    }
    estado = evaluarIntento(estado, { credencialesCorrectas: true, ahora: enColombia("2026-12-05T10:01") }).estado;
    const otroFallo = evaluarIntento(estado, { credencialesCorrectas: false, ahora: enColombia("2026-12-05T10:02") });

    expect(otroFallo).toMatchObject({ mensaje: "Correo, celular o contraseña incorrectos", estado: { intentosFallidos: 1 } });
  });

  it("R5: el quinto fallo todavía dice credenciales incorrectas; el bloqueo aplica desde el siguiente intento", () => {
    let estado = SIN_INTENTOS;
    let ultimo = evaluarIntento(estado, { credencialesCorrectas: false, ahora: enColombia("2026-12-05T10:00") });
    for (let i = 0; i < 4; i++) {
      estado = ultimo.estado;
      ultimo = evaluarIntento(estado, { credencialesCorrectas: false, ahora: enColombia("2026-12-05T10:00") });
    }

    expect(ultimo).toMatchObject({ mensaje: "Correo, celular o contraseña incorrectos" });
    expect(ultimo.estado.bloqueadaHasta).toEqual(enColombia("2026-12-05T10:15"));
  });

  it("R3: la sesión vence 14 días después del inicio, aunque se use todos los días", () => {
    const resultado = evaluarIntento(SIN_INTENTOS, { credencialesCorrectas: true, ahora: enColombia("2026-12-05T10:00") });

    expect(resultado.tipo === "aceptado" && resultado.venceEn).toEqual(enColombia("2026-12-19T10:00"));
  });

  it("R4: una sesión cerrada no vale aunque no haya vencido", () => {
    const sesion = { venceEn: enColombia("2026-12-19T10:00"), cerradaEn: enColombia("2026-12-06T08:00") };

    expect(estadoDeSesion(sesion, enColombia("2026-12-06T09:00"))).toBe("cerrada");
  });

  it.each([
    ["  Hernan@Ejemplo.com ", "hernan@ejemplo.com"],
    ["315 123 4567", "3151234567"],
    ["+57 3151234567", "3151234567"],
  ])("R1: el identificador %s se busca como %s", (escrito, normalizado) => {
    expect(normalizarIdentificador(escrito)).toBe(normalizado);
  });

  it("solo espacios cuenta como vacío", () => {
    expect(() => validarDatosDeIngreso("   ", "clave")).toThrow("Escribe tu correo o celular y tu contraseña");
  });
});
