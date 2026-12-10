# ADR-0002 · Despliegue en Vercel Hobby durante el piloto sin cobro

| Campo | Valor |
|---|---|
| Estado | Aceptado |
| Fecha | 2026-12-08 |

## Contexto
- ADR-0001 eligió Vercel (plan Hobby) para la app y Neon para la base de datos, y dejó anotado que **Hobby es solo para uso no comercial**.
- El piloto es con un solo complejo y, por ahora, **sin cobro**. La restricción del equipo es "piloto gratis o casi gratis" y "despliegue lo más simple posible" (ADR-0001).
- Ya existe el CI (`.github/workflows/ci.yml`: lint, tipos, pruebas unitarias, build y E2E) y el ruleset `proteger-main` lo exige para fusionar en `main`.
- Hay dos bases en Neon:
  - **Principal**: la usa la app.
  - **`pruebas`**: la vacían la E2E y las pruebas de integración en cada corrida.
- Las reglas más críticas viven en SQL escrito a mano dentro de las migraciones (`Reserva_sin_solapamiento`, `Reserva_fin_despues_de_inicio`, `CuentaDueno_correo_o_celular`). Una migración mal aplicada puede quitar la garantía de 0 dobles reservas.

## Decisión
- **Plataforma:** Vercel, plan **Hobby**, mientras el piloto no cobre. El proyecto de Vercel se conecta al repositorio de GitHub.
- **Producción:** cada merge a `main` se despliega solo en producción. Como `main` exige el CI, solo llega a producción lo que pasó lint, tipos, pruebas, build y E2E.
- **Sin vistas previas por PR** durante el piloto:
  - Una vista previa necesita una base de datos. La de `pruebas` no sirve porque la E2E la vacía, y la principal dejaría que un PR sin fusionar escriba datos reales.
  - Si más adelante hacen falta, se crea una rama de Neon solo para vistas previas y se registra en otro ADR.
  - **Cómo se configura (cambio del 2026-12-10):** en el panel de Vercel, *Settings → Git → Ignored Build Step → Behavior: "Only build production"*. Antes era un `ignoreCommand` en `vercel.json` (`[ "$VERCEL_ENV" != "production" ]`), pero `VERCEL_ENV` llegaba vacía a ese paso y Vercel **canceló los despliegues de producción** de los PR #29, #30 y #31. `vercel.json` ya no tiene `ignoreCommand`, porque anularía la opción del panel.
- **Migraciones a mano, no en el build:**
  - El build de Vercel no ejecuta `prisma migrate deploy`. Solo corre `prisma generate` (en `postinstall`), que no se conecta a ninguna base.
  - Antes de fusionar un PR que trae una migración, la persona responsable la aplica a la base principal con `npx prisma migrate deploy` (usa `prisma.config.ts` y `DIRECT_URL`) y comprueba el resultado con `npm run db:estado`.
  - Se aplica **solo cuando el PR está aprobado, con el CI en verde y sin más cambios pendientes**, y se fusiona enseguida. Si después de aplicarla el PR cambia la migración o se cierra, primero se deshacen sus cambios en la base principal (Prisma no genera migraciones de reversa) y solo entonces se aplica otra; si no, la base queda con una migración que `main` no tiene.
  - Deshacer una migración es destructivo sobre datos reales: SQL de reversa escrito a mano, quitar su fila de `_prisma_migrations` y **nunca** tocar las restricciones "NO BORRAR". Lo ejecuta una persona; un agente solo con consentimiento explícito. Los pasos concretos se escriben antes de la primera migración en producción (pendiente de `CONTEXT.md`).
  - Por eso la migración debe ser **compatible con el código que ya está en producción**: durante unos minutos, la versión anterior de la app corre con el esquema nuevo.
- **Variables de entorno en Vercel (producción):** por ahora solo `DATABASE_URL` (Neon con pooler). Cuando se implemente el link público con la URL de producción, se añadirá la variable con esa URL (pendiente "Variable con la URL pública" de `CONTEXT.md`).
  - `DIRECT_URL` no se configura en Vercel porque las migraciones no corren allí.
  - `DATABASE_URL_PRUEBAS` y `NEON_SERVIDOR_PRINCIPAL` tampoco: son solo del CI.
  - Los valores se cargan en el panel de Vercel; nunca en el repositorio.
- **Región:** las funciones de Vercel van en la misma región que la base principal de Neon, para no sumar latencia en cada consulta. La base principal de Neon está en **`us-east-2`** (AWS Ohio, confirmado en el panel el 2026-12-08), así que en Vercel se usa **`cle1`** (Cleveland).
- **Dominio:** se usa la URL `*.vercel.app` que asigna Vercel hasta tener un dominio propio.
- **Condición de salida:** el día en que el complejo **pague** por el servicio (o se sume un segundo complejo que pague), antes del primer cobro se pasa a **Vercel Pro** o a un contenedor en otro proveedor. Esa decisión se registra en un ADR nuevo que reemplaza a este.

## Alternativas consideradas
| Alternativa | Por qué no (por ahora) |
|---|---|
| Vercel Pro desde el inicio | Unos 20 USD/mes sin ingresos todavía. No cambia nada técnico respecto a Hobby, así que se puede pasar a Pro el día que se cobre sin rehacer el despliegue |
| Contenedor (Docker con la salida `standalone` de Next) en Railway, Fly.io o Render | Hay que escribir un Dockerfile, configurar el dominio, el HTTPS y las variables a mano, y algunos planes baratos se duermen sin uso (arranque en frío del link, el problema que ADR-0001 quiso evitar). Da más control, pero no hace falta para un piloto de un complejo |
| Aplicar las migraciones en el build de Vercel | Un build que falla a mitad podría dejar la base a medias, y las restricciones escritas a mano merecen que una persona vea el resultado antes de publicar. Con un solo responsable, aplicarlas a mano es barato |
| Vistas previas por PR contra la base principal | Un PR sin revisar podría escribir o borrar reservas reales |

## Consecuencias
- **Positivas:**
  - Costo cero durante el piloto y sin rehacer nada del stack de ADR-0001.
  - Lo que llega a producción pasó por el CI, porque `main` lo exige.
  - Ningún despliegue toca el esquema de la base sin que una persona lo decida.
- **Negativas:**
  - **Hobby no se puede usar con cobro.** Si se empieza a cobrar sin cambiar de plan, se incumplen las condiciones de Vercel. La condición de salida tiene que revisarse antes del primer cobro.
  - **Sin vistas previas**, un cambio visual solo se ve en local (`npm run dev`) o ya en producción.
  - **La regla "solo producción" vive en el panel de Vercel, no en el repositorio.** Si alguien la cambia allí, los PR vuelven a generar vistas previas sin base de datos. Tras cada merge a `main`, confirmar que el despliegue quedó *Ready* y no *Canceled*.
  - **Migraciones a mano:** si alguien fusiona un PR con migración sin aplicarla antes, la app en producción falla al consultar las columnas nuevas. Hay que revisarlo en cada PR que toque `prisma/migrations/`.
  - **La base principal es a la vez la de desarrollo local y la de producción.** `npm run dev` y la app desplegada escriben en la misma base, y los datos de ejemplo de `npm run db:sembrar` quedan visibles en producción. Hay que decidir antes del piloto si se separan (por ejemplo, una rama de Neon para desarrollo).
  - El link que se comparte con los clientes será una URL `*.vercel.app` hasta que haya dominio propio, y debe salir de una variable de entorno (pendiente de `CONTEXT.md`).
