// Acceso a datos con Prisma 7 + Neon (ADR-0001). Fuera de src/dominio: el dominio no conoce la base.
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

/** Crea un cliente para una cadena de conexión concreta (p. ej., la base de pruebas). */
export function crearClientePrisma(connectionString: string): PrismaClient {
  if (!connectionString) {
    throw new Error("Falta la cadena de conexión a la base de datos. Revisa las variables de .env.");
  }
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

// Una sola instancia por proceso, en desarrollo y en producción: cada PrismaClient abre su propio
// pool de conexiones. En Vercel, la instancia se reutiliza entre invocaciones de la misma función.
// En desarrollo, Next.js recarga los módulos: guardarla en globalThis evita abrir pools de más.
const globalConPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** Cliente de la app. Usa DATABASE_URL (Neon con pooler); Next.js carga .env automáticamente. */
export function prisma(): PrismaClient {
  globalConPrisma.prisma ??= crearClientePrisma(process.env.DATABASE_URL ?? "");
  return globalConPrisma.prisma;
}
