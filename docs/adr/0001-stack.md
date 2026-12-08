# ADR-0001 · Next.js full-stack con TypeScript, Prisma y PostgreSQL en Vercel y Neon

| Campo | Valor |
|---|---|
| Estado | Aceptado |
| Fecha | 2026-12-05 |

## Contexto
- MiCancha es una web que se usa sobre todo desde el celular. Tiene un **link público** para que los clientes reserven sin cuenta y una **parte privada** para un solo dueño por complejo (PRD §5).
- El MVP tiene 5 historias y un piloto con un solo complejo.
- La promesa central es **0 dobles reservas** (PRD §4). La regla "sin solapamiento" debe garantizarse en la base de datos, incluso con peticiones simultáneas (PRD §7, `docs/dominio.md`).
- Restricciones del equipo:
  - Experiencia en TypeScript y en Java/Kotlin.
  - Piloto gratis o casi gratis.
  - Despliegue lo más simple posible.
- El link no puede tardar en abrir: la visión es "tan simple como abrir un link" (PRD §1).

## Decisión
- **Aplicación:** Next.js (App Router) con TypeScript. Es una sola app con páginas y servidor, y se usa la versión estable vigente al crear el esqueleto.
- **Dominio:** TypeScript puro en `src/dominio`, sin depender de Next.js ni de Prisma. Ahí van las reglas de turnos, jornadas, ventana, horario y reservas.
- **Base de datos:** PostgreSQL gestionado en **Neon** (plan gratuito). Se usa `timestamptz` y todo el cálculo de horas se hace en America/Bogota.
- **Acceso a datos:** **Prisma** con migraciones en SQL.
  - La regla "sin solapamiento" va como restricción de exclusión en una migración editada a mano: `EXCLUDE USING gist (cancha_id WITH =, tstzrange(inicio, fin) WITH &&) WHERE (estado = 'activa')`, con la extensión `btree_gist`.
- **Sesión del dueño:** implementación propia.
  - Tabla de sesiones con vencimiento fijo a 14 días desde el inicio y cookie `httpOnly`, `secure` y `sameSite`.
  - Contraseña con hash (argon2 o bcrypt).
  - Contador de intentos fallidos con bloqueo de 15 minutos.
  - Sin librerías de autenticación.
- **Tests:**
  - **Vitest** para el dominio y los casos de uso, con reloj fijo inyectable.
  - **Playwright** para E2E.
  - La restricción de exclusión se prueba contra un PostgreSQL real.
- **Despliegue:** **Vercel** (plan Hobby) para la app y Neon para la base de datos. Detalle del despliegue (producción, migraciones, variables y cuándo dejar Hobby) en [ADR-0002](0002-despliegue.md).
- **Gestor de paquetes:** npm.
- **Estilos:** Tailwind CSS (decidido al crear el esqueleto, 2026-12-05).
- **Versiones fijadas al crear el esqueleto** (`create-next-app@latest`, 2026-12-05): Next.js 16.5.0, React 19.3.1, Tailwind CSS 4.3.3, ESLint 10 y TypeScript 5. En la fase 4 se añadió Vitest 5.1.2 y se subió `@types/node` de ^20 (generador) a ^24, porque Vitest exige 22 o 24 en adelante y el Node local es 26. En la fase 5 se añadieron Prisma 7.10.1 (`prisma`, `@prisma/client`, `@prisma/adapter-neon`, versión fijada: el tag `latest` de npm apuntaba a una candidata 8.0.0-rc), y `dotenv`, porque Prisma 7 ya no carga `.env` solo. La CLI se configura en `prisma.config.ts` (base principal, `DIRECT_URL`) y `prisma.pruebas.config.ts` (base de pruebas). Se aprobaron los scripts de instalación de `prisma` y `@prisma/engines` (npm 11 los bloquea por defecto): descargan el motor de migraciones. El bundler es **Turbopack**, el predeterminado de Next 16, que usa `next build`. Tailwind se integra con `@tailwindcss/turbopack` en `next.config.ts`, sin PostCSS.
- **Opciones del generador que se mantienen en `next.config.ts`:** `cacheComponents` y `partialPrefetching`, ambas activas por defecto en Next 16.5. Se revisan cuando se construya la primera página con datos (HU-001b). Antes de tocarlas hay que leer `AGENTS.md` y la documentación de `node_modules/next/dist/docs/`.

## Alternativas consideradas
| Alternativa | Por qué no |
|---|---|
| Spring Boot + Thymeleaf (Java o Kotlin), una sola app | El plan gratis de Render se duerme tras 15 minutos sin uso y la primera carga tarda 30 a 60 s, justo cuando el cliente abre el link. Evitarlo cuesta unos 5 USD/mes |
| React (Vite) + API Spring Boot | Dos despliegues, CORS para la cookie de sesión y dos pipelines. Es demasiada complejidad para un MVP de 5 historias sin app móvil prevista |
| Drizzle en lugar de Prisma | Escribe la restricción de exclusión con más naturalidad, pero se prefirió Prisma por familiaridad y por su esquema declarativo |
| Auth.js con credenciales en lugar de sesión propia | Sus autores desaconsejan el proveedor de credenciales, y el bloqueo por intentos y la sesión fija de 14 días había que escribirlos a mano igual |

## Consecuencias
- **Positivas:**
  - Un solo lenguaje y un solo despliegue.
  - Costo cero en el piloto y sin arranques en frío largos para el link público.
  - La regla más crítica (sin solapamiento) la garantiza PostgreSQL y no depende del código de la app.
  - El dominio en TypeScript puro se prueba con TDD sin levantar el framework.
- **Negativas:**
  - **Vercel Hobby es solo para uso no comercial.** Si se cobra el servicio, hay que pasar a Vercel Pro (unos 20 USD/mes) o mover la app a un contenedor en otro proveedor.
  - **Prisma no modela restricciones de exclusión** ni el tipo `tstzrange`: la restricción vive solo en la migración SQL. Hay que crear las migraciones con `--create-only`, editarlas y cuidar que no se pierda en migraciones futuras. Un test de integración debe comprobar que existe.
  - **La sesión propia es código de seguridad nuestro:** hash, cookie, vencimiento y bloqueo deben tener tests y revisión.
  - El plan gratuito de Neon tiene límites de almacenamiento y cómputo. Basta para un complejo, pero hay que vigilarlos si se suman complejos.
  - Neon suspende el cómputo sin actividad, así que la primera consulta tras un rato inactivo tarda algo más (menos de un segundo, según el proveedor). Hay que validarlo en el piloto.
