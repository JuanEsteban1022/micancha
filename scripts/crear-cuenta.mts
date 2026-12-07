// Crea (o restablece) la cuenta del dueño de un complejo (HU-001a R2: la cuenta del piloto se crea
// por fuera de la app). Lo ejecuta el usuario en SU terminal: la contraseña se escribe sin mostrarse
// y nunca pasa por el chat ni queda en el historial.
//
//   npm run db:crear-cuenta
//
// Usa la base PRINCIPAL (DIRECT_URL de .env). Si la cuenta ya existe, cambia sus datos y su
// contraseña y la desbloquea (sirve como "recuperación de contraseña" manual del piloto).
import { Pool } from "@neondatabase/serverless";
import { createInterface } from "node:readline";
import { hashearContrasena } from "../src/datos/contrasenas.ts";

const AYUDA = `Uso: npm run db:crear-cuenta
Pide: link del complejo, correo y/o celular del dueño y contraseña (oculta, mínimo 8 caracteres).`;

if (process.argv.includes("--help")) {
  console.log(AYUDA);
  process.exit(0);
}

function preguntar(texto: string, { oculto = false } = {}): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (oculto) {
    // No repite en pantalla lo que se escribe.
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.includes(texto)) process.stdout.write(s);
    };
  }
  return new Promise((resolver) =>
    rl.question(texto, (respuesta) => {
      rl.close();
      if (oculto) process.stdout.write("\n");
      // La contraseña se guarda tal cual (el login no recorta espacios); el resto se limpia.
      resolver(oculto ? respuesta : respuesta.trim());
    }),
  );
}

function salirConError(mensaje: string): never {
  console.error(`✗ ${mensaje}`);
  process.exit(1);
}

process.loadEnvFile(".env");
const url = process.env.DIRECT_URL;
if (!url) salirConError("Falta DIRECT_URL en .env.");

const slug = (await preguntar("Link del complejo [canchas-el-potrero]: ")) || "canchas-el-potrero";
const correo = (await preguntar("Correo del dueño (Enter para omitir): ")).toLowerCase() || null;
const celularEscrito = await preguntar("Celular del dueño (Enter para omitir): ");
const celular = celularEscrito.replace(/[\s-]/g, "").replace(/^\+57/, "") || null;

if (!correo && !celular) salirConError("Escribe al menos un correo o un celular.");
if (correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) salirConError("El correo no parece válido.");
if (celular && !/^3\d{9}$/.test(celular)) salirConError("El celular debe tener 10 dígitos y empezar por 3.");

const contrasena = await preguntar("Contraseña (no se muestra): ", { oculto: true });
if (contrasena.length < 8) salirConError("La contraseña debe tener al menos 8 caracteres.");
const repetida = await preguntar("Repite la contraseña: ", { oculto: true });
if (repetida !== contrasena) salirConError("Las contraseñas no coinciden.");

const hash = await hashearContrasena(contrasena);
const pool = new Pool({ connectionString: url });
try {
  const resultado = await pool.query(
    `INSERT INTO "CuentaDueno" ("id", "complejoId", "correo", "celular", "hashContrasena")
     SELECT gen_random_uuid()::text, "id", $1, $2, $3 FROM "Complejo" WHERE "slug" = $4
     ON CONFLICT ("complejoId") DO UPDATE SET
       "correo" = EXCLUDED."correo", "celular" = EXCLUDED."celular", "hashContrasena" = EXCLUDED."hashContrasena",
       "intentosFallidos" = 0, "bloqueadaHasta" = NULL
     RETURNING "id"`,
    [correo, celular, hash, slug],
  );
  if (resultado.rowCount === 0) salirConError(`No existe el complejo "${slug}". ¿Ejecutaste npm run db:sembrar?`);
  // Si se cambió la contraseña (p. ej., porque se filtró), las sesiones abiertas dejan de valer.
  const cerradas = await pool.query(
    `UPDATE "Sesion" SET "cerradaEn" = now() WHERE "cuentaId" = $1 AND "cerradaEn" IS NULL`,
    [resultado.rows[0].id],
  );
  if (cerradas.rowCount) console.log(`✓ Se cerraron ${cerradas.rowCount} sesiones abiertas.`);
  console.log(`✓ Cuenta del dueño lista para "${slug}". Entra en /ingresar con tu ${correo ? "correo" : "celular"}.`);
} catch (error) {
  const codigo = (error as { code?: string }).code;
  if (codigo === "23505") salirConError("Ese correo o celular ya es de otra cuenta.");
  throw error;
} finally {
  await pool.end();
}
