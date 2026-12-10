# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | MiCancha |
| Fase | 6 · Despliegue |
| Tarea en curso | — |
| Última tarea cerrada | `fix/despliegue-solo-produccion` (#32; producción en https://micancha-delta.vercel.app con #29, #30 y #31) |
| Fecha | 2026-12-10 |
| Siguiente paso | Fase 6: informe de seguridad (revisión OWASP con el subagente `revisor`) y después la prueba de carga con umbrales (`docs/guias/06-despliegue.md`, pasos 4 y 5) |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [x] 1 · Idea → `docs/ficha-idea.md`
- [x] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [x] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [x] 4 · Harness y primera historia con TDD
- [x] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

Next.js 16 + TypeScript full-stack, Prisma 7 + PostgreSQL (Neon, rama `pruebas` para integración), sesión propia, Vitest + Playwright, desplegado en Vercel. Detalle en `docs/adr/0001-stack.md`.

## Pendientes

Lo que apareció pero no es de la tarea actual.

- Validar si los clientes aceptan reservar solos por un link (supuesto 1 de la ficha).
- Reemplazar las cifras modeladas de §2 del PRD por datos reales del complejo piloto.
- HU-001 se dividió en HU-001a (iniciar sesión) y HU-001b (configurar canchas). Al estimar, decidir si HU-002 se parte.
- **Cambiar la contraseña del rol `neondb_owner` en Neon (ramas `main` y `pruebas`)**: una cadena de conexión real se pegó en el chat el 2026-12-07. Actualizar el `.env` después.
- Un test de integración falló una vez de 9 corridas (20 s, sin mensaje capturado; probable fallo puntual de conexión con Neon). Si se repite, capturar el error antes de tocar tiempos de espera.
- No se pudo crear `.env.example`: la regla `Read(./.env.*)` de `.claude/settings.json` también lo bloquea. Las variables están documentadas en `CLAUDE.md`.
- Reforzar tests débiles de HU-001b señalados en la revisión: "Cada cancha con su propia configuración" (verificar turnos), "Horario que cruza la medianoche" (verificar jornada e instante real), "Cambiar la duración" (afirmación tautológica) y "Eliminar con reservas futuras" (verificar que la cancha sigue).
- Decidir si una reserva de hoy ya terminada impide eliminar una cancha (hoy no lo impide: solo bloquean las activas que no han terminado). Aclararlo en `specs/HU-001b/spec.md`.
- Antes del primer cobro: pasar de Vercel Hobby a Pro o a un contenedor (condición de salida de ADR-0002).
- Avisar en la plantilla de PR (casilla o check) cuando cambie `prisma/migrations/`: la migración se aplica a mano a la principal antes de fusionar (ADR-0002). Hacerlo antes de la próxima migración.
- Escribir el procedimiento para deshacer una migración ya aplicada a la principal (SQL de reversa, fila de `_prisma_migrations`, sin tocar las restricciones "NO BORRAR") antes de la primera migración en producción (ADR-0002).
- Variable con la URL pública: el link que se comparte con los clientes debe salir de una variable de entorno en Vercel (ADR-0002).
- La rama `pruebas` de Neon se borró entre el 2026-12-08 00:27 y las 14:10 sin causa conocida (el usuario no hizo cambios). Se recreó sin vencimiento. Si vuelve a pasar, revisar en Neon el registro de actividad del proyecto antes de recrearla.
- La base principal es a la vez la de desarrollo local y la de producción (`npm run dev` y `db:sembrar` escriben en ella). Decidir antes del piloto si se separa con una rama de Neon para desarrollo (ADR-0002).
- El repositorio es **público** desde 2026-12-08 (así se aplica el ruleset `proteger-main`: PR obligatorio y checks `Lint, pruebas, build y E2E` y `revisar`). Se revisó el historial: sin credenciales ni `.env`. Lo que se suba desde ahora es visible: nunca datos reales de clientes ni credenciales.
- El CI no corre `npm run test:integracion` (la restricción de no solapamiento en la base). Se puede añadir antes de la E2E: comparten la base de pruebas y el job ya se encola.
- Definir la normalización del link a partir del nombre del complejo (tildes, caracteres especiales como "Peña & Co", nombres repetidos) antes de publicar el link. Hoy solo pasa a minúsculas y cambia espacios por guiones.
- El máximo de 3 canchas no lo impone la base: dos pestañas a la vez podrían crear una 4.ª. Riesgo bajo con un solo dueño; resolver con transacción y bloqueo si hay varios usuarios.
- Ruta inexistente del link público devuelve HTTP 200 con la página de no encontrado (streaming de Next 16).
- El link se arma desde el nombre del complejo y la ruta busca por `slug`: reservar `configuracion` e `ingresar` como slugs; URL pública por variable de entorno al desplegar.
- Sesiones: limpiar de la base las sesiones vencidas o cerradas; riesgo aceptado por la spec (R5): 5 fallos cada 15 min mantienen bloqueado al dueño (el script de cuenta lo desbloquea); limitar intentos por IP al desplegar.
- Ocultar los turnos ya pasados en el link público (regla de HU-002, R8a).
- Diseño: falta probar en celulares reales.
- Diseño: usar el escudo de `public/marca/escudo.png` como favicon (hoy sigue el de Next).
- Diseño: decidir si la paleta (verde césped y amarillo) se acerca a los colores del logo (azul marino y verde azulado).
- Diseño: el contenido de las páginas ocupa todo el ancho (cambio del usuario) y la cabecera mantiene `max-w-5xl`; en pantallas muy anchas no quedan alineados. Decidir si se igualan.
- Ampliar la E2E: la agenda con sesión ya la recorre el flujo principal; faltan las pantallas pendientes de HU-004 y HU-005 (conservar lo escrito tras un error, alerta "ya empezó").
- HU-002: sin `revalidatePath` en la acción del link, si el cliente usa "atrás" en el navegador tras reservar puede ver el turno como libre; al tocarlo verá "ya no está disponible" (la base impide la doble reserva). Probarlo en un navegador real (revisión de la E2E).
- HU-001b: una reserva **en curso** (empezó y no ha terminado) impide eliminar su cancha, y HU-005 no deja cancelarla; el mensaje "Cancélalas primero" no sirve en ese caso. Hay que esperar a que termine. Revisar el mensaje (hallado en la revisión de la spec de HU-005).
- Pruebas de pantalla de HU-005 con Playwright: botón "Cancelar" solo en reservas que no han empezado, sugerencias del motivo, conservar lo escrito tras un error y volver a la agenda con el mensaje (spec §7).
- Pruebas de pantalla de HU-004 con Playwright: volver a la agenda con el mensaje, conservar lo escrito tras un error y el botón "Registrar" solo en turnos válidos (spec §7).
- En Windows, los procesos de Node de `npm run dev` quedan huérfanos al detener la tarea; un servidor encendido muchas horas termina fallando (`0xC0000142`). Reiniciarlo a mano con `taskkill //PID <pid> //F`.
- **Antes del piloto:** limitar las reservas desde el link público por celular o por IP. Hoy un programa podría bloquear los turnos de los 7 días con reservas falsas (PRD §7 lo dejó fuera del MVP; el dueño puede cancelarlas).
- Aviso de privacidad (Ley 1581): el texto es un borrador; necesita revisión legal antes del piloto. Responsable: el dueño del complejo.
- Sesión **vencida o cerrada con la cookie todavía presente**: `src/proxy.ts` la deja pasar y `exigirSesion()` redirige dentro del `<Suspense>`, así que el navegador podría repetir esa redirección vieja tras volver a ingresar (el mismo efecto de `fix/agenda-tras-ingresar`). Cubrirlo exige consultar la base desde el proxy o borrar la cookie al detectarla vencida.
- La E2E del flujo principal tarda unos 59 s en local contra Neon, al borde del límite de 60 s de `playwright.config.ts` (2026-12-10 falló por eso; con 180 s pasa). Decidir si se sube el límite de esa prueba.
- El inicio ya no tiene el botón del dueño (decisión del usuario, 2026-12-10): el dueño entra por `/ingresar`. Antes del piloto, darle esa dirección y ayudarle a guardarla en favoritos o en la pantalla de inicio del celular.
- Probar con E2E que, tras cerrar sesión, "Agenda" no muestra la agenda guardada en el navegador (`revalidatePath` en `accionCerrarSesion`).

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

### fix/despliegue-solo-produccion · Producción sin desplegar tras los merges · 2026-12-10
- Entregable: `vercel.json` sin `ignoreCommand`; "solo producción" pasa al panel de Vercel (*Ignored Build Step → Only build production*). ADR-0002 actualizado.
- Causa: los merges de #29, #30 y #31 a `main` salieron *Production* pero "Canceled by Ignored Build Step": `[ "$VERCEL_ENV" != "production" ]` salió con 0, así que `VERCEL_ENV` llegaba vacía. La guía de Vercel pide activar "Automatically expose System Environment Variables", opción que ya no aparece en el panel (plan Hobby).
- Aprendí: un CI en verde no prueba que se desplegó. Después de cada merge, mirar el estado del despliegue en Vercel (o el status "Vercel" del commit en GitHub). Redeploy sobre un despliegue viejo vuelve a publicar ese commit viejo.
- Pendiente: confirmar el primer despliegue *Ready* con la opción del panel.
- Verificado al cerrar: el merge del #32 (`f791a8a`) quedó *Ready* y su PR no generó vista previa. En producción, `/agenda` sin sesión responde 307 a `/ingresar`, el inicio no tiene el botón del dueño y las cabeceras usan la imagen. Lint, 220 pruebas, build y CI en verde.

### feat/fondo-cabeceras y feat/ocultar-acceso-dueno · Fondo en cabeceras e inicio sin acceso del dueño · 2026-12-10
- Entregable: #30, la imagen de fondo del inicio con capa verde en todas las cabeceras (sin las franjas CSS). #31, el inicio sin "Soy el dueño: ver mi agenda"; el dueño entra por `/ingresar`. E2E nueva `e2e/inicio.spec.ts`.
- Decisiones (del usuario): solo la imagen, sin las líneas de cancha; acceso del dueño solo por `/ingresar` guardado en favoritos.
- Aprendí: un botón que se quita puede ser el primer paso de una E2E de otra rama; la rama del #31 salió del #29 para ajustar esa prueba por cambio de requisito.

### fix/agenda-tras-ingresar · "Agenda" devolvía a ingresar tras el login · 2026-12-10
- Entregable: `src/proxy.ts` redirige a `/ingresar` **antes de dibujar** `/agenda…` y `/configuracion` cuando no hay cookie de sesión (chequeo optimista; la validación real sigue en `exigirSesion()`). `accionCerrarSesion` vacía la caché del navegador con `revalidatePath("/", "layout")`. E2E nueva `e2e/sesion-y-navegacion.spec.ts` (roja antes del cambio); lint, tipos, 220 pruebas y 3/3 E2E en verde.
- Causa: con `cacheComponents`, `exigirSesion()` redirige dentro del `<Suspense>`; el navegador guardaba esa `/agenda` con la redirección pendiente y la repetía después del login, aunque el servidor ya respondía bien. `revalidatePath` al iniciar sesión no bastó (intermitente).
- Aprendí: medir antes de corregir. La primera hipótesis (caché de precarga) era parcial; el registro de peticiones mostró que el servidor respondía bien y el problema estaba en el cliente.
- Pendiente: sesión vencida con la cookie presente; límite de 60 s de la E2E del flujo principal.

### feat/logo-y-fondo · Logo, escudo y fondo de la portada · 2026-12-08
- Entregable: logo completo en el inicio (tarjeta blanca como título, `alt="MiCancha"`), imagen de fondo con capa verde para la legibilidad y escudo del logo en una pastilla blanca en la cabecera de todas las pantallas (reemplaza el balón). Imágenes en `public/marca/` y `public/fondos/`. Lint, 220 pruebas, build y E2E en verde; capturas revisadas en celular y escritorio; aprobado por el usuario.
- Decisiones (del usuario): escudo en la cabecera y logo completo en el inicio; fondo solo en el inicio; se mantiene la paleta verde césped y amarillo.
- Aprendí: una imagen tal como llega casi nunca encaja: el logo traía fondo blanco, una raya gris en el borde y mucho margen, y el escudo azul no contrastaba con el verde. Probar a tamaño real (capturas) antes de dar por bueno un cambio visual.
- Pendiente: favicon con el escudo; decidir si la paleta se acerca al logo.

### docs/adr-despliegue · ADR de despliegue (fase 6, tarea 2) · 2026-12-08
- Entregable: `docs/adr/0002-despliegue.md`: Vercel Hobby durante el piloto sin cobro, producción en cada merge a `main`, sin vistas previas, migraciones a mano antes de fusionar, solo `DATABASE_URL` en Vercel, región `cle1` junto a Neon `us-east-2` y condición de salida (Pro o contenedor antes del primer cobro). Ajustes de la revisión con IA en `docs/cerrar-adr-despliegue`.
- Decisiones: Hobby por ahora (elección del usuario); sin vistas previas porque no hay una base segura para ellas; migraciones a mano porque las restricciones escritas en SQL merecen que una persona vea el resultado; las pruebas siguen en una rama propia de Neon y nunca en la principal, porque la vacían.
- Aprendí: la rama `pruebas` de Neon se borró sin aviso y el CI quedó rojo en `main` y en el PR; el error engaña (en GitHub "no se puede conectar", en local "contraseña inválida"). Al actualizar un secreto de GitHub, el valor es solo la cadena: sin el nombre de la variable, sin comillas y sin el comando `psql` (si no, `P1013`).
- Pendiente: aviso de migraciones en la plantilla de PR; base de desarrollo separada de producción.

### fix/formato-servidor-principal · Formato del servidor principal y ruleset activo · 2026-12-08
- Entregable: si `NEON_SERVIDOR_PRINCIPAL` tiene otro formato (con protocolo, usuario, puerto o base), la E2E se niega en vez de desactivar la protección en silencio (hallazgo del revisor de IA en el PR #23); 7 tests nuevos, 218 en total. El repositorio pasó a público y el ruleset `proteger-main` se aplica.
- Decisiones: hacer público el repositorio para que el ruleset funcione sin GitHub Pro (historial revisado: sin credenciales).
- Aprendí: la protección de la base hizo su trabajo en CI: frenó la E2E cuando el secreto tenía el servidor de pruebas, antes de tocar nada.
- Pendiente: ninguno nuevo.

### chore/ci · Pipeline de CI (fase 6, tarea 1) · 2026-12-08
- Entregable: `.github/workflows/ci.yml`: en cada PR y en cada push a `main`, lint, tipos (`next typegen` + `tsc`), 211 pruebas unitarias, build y E2E (2/2) en unos 2,5 minutos. Ubuntu 24.04 fijo, Node 26, actions fijadas por SHA y permisos de solo lectura; ejecuciones en fila porque la E2E vacía la base de pruebas. Secretos `DATABASE_URL_PRUEBAS` y `NEON_SERVIDOR_PRINCIPAL`. Revisado por el revisor de IA del repositorio (encontró dos bugs reales). La protección de la base principal en CI llegó en `fix/guarda-e2e-ci`, porque el PR #22 se fusionó antes.
- Decisiones: en CI solo existe la base de pruebas; la E2E usa el Edge que trae la imagen de GitHub (la instalación de Chromium se colgaba); la protección compara con `NEON_SERVIDOR_PRINCIPAL` y en CI es obligatoria; `prisma generate` ya no exige `DIRECT_URL`.
- Aprendí: un CI nuevo descubre lo que en el equipo local estaba resuelto sin que se notara (variables, tipos generados, versión del sistema, navegador); sin un ruleset que se aplique, se puede fusionar antes de que el CI termine (pasó con el #22).
- Pendiente: exigir el CI en `main` (el ruleset no se aplica en un repositorio privado gratuito); añadir la integración al CI.

### chore/revision-ia · Revisión con IA de los PR (cierre de la fase 5) · 2026-12-07
- Entregable: `.github/workflows/revision-ia.yml`: en cada PR, `anthropics/claude-code-action@v1` revisa contra `specs/` y `CLAUDE.md` y publica un comentario en español (solo puede leer el PR y comentar). Secreto `CLAUDE_CODE_OAUTH_TOKEN` creado con `/install-github-app`. Se quitaron los dos workflows que añadió el asistente (`chore/cerrar-revision-ia`). Con esto, la fase 5 está completa: los Must en `main`, la E2E en verde y la revisión con IA en los PR.
- Decisiones: una sola revisión con IA por PR (la nuestra, en español); se quitaron la revisión duplicada en inglés y el asistente `@claude` del asistente de instalación.
- Aprendí: por seguridad, la acción solo corre si el workflow ya existe idéntico en `main`, así que el PR que lo añade no se revisa a sí mismo; `/install-github-app` abre su propio PR con workflows: hay que revisarlo antes de fusionarlo.
- Pendiente: ninguno nuevo.

### test/e2e-playwright · E2E del flujo principal y de la doble reserva · 2026-12-07
- Entregable: `npm run test:e2e` (Playwright) con dos pruebas: el flujo principal (el dueño configura una cancha, un cliente reserva desde el link, el dueño lo ve en la agenda, registra otra a mano y cancela la del cliente) y la doble reserva (dos clientes, el mismo turno: solo uno lo obtiene). Arreglo de HU-002 hallado por la E2E. 204 tests unitarios, 61 de integración y 2 E2E en verde. Revisada por el subagente revisor.
- Decisiones: la E2E corre contra un servidor compilado propio (puerto 3100) con la base de pruebas, que vacía antes de empezar; usa el Edge instalado porque la descarga de Chromium se colgaba al descomprimir; la preparación es un script de Node (`scripts/preparar-e2e.mts`); se quitó `revalidatePath` de la acción del link; la protección compara bases (servidor, puerto y nombre), no textos.
- Aprendí: la E2E encontró en la versión compilada un bug que ni los tests ni `npm run dev` mostraban (el cliente no veía la confirmación al reservar); las pruebas de pantalla tienen que correr contra el build.
- Pendiente: revisión con IA en GitHub Actions (cierra la fase 5); probar el botón "atrás" tras reservar.

### feat/hu-005-cancelar-reserva · Cancelar una reserva (HU-005) · 2026-12-07
- Entregable: botón "Cancelar" en las reservas de la agenda que no han empezado y pantalla `/agenda/AAAA-MM-DD/cancelar` con resumen, motivo y sugerencias; dominio `cancelacion.ts`; repositorio `cancelarReserva` (atómico) y `leerReservaParaCancelar`. 6 escenarios con su test; 197 tests unitarios y 61 de integración en verde. Probado por el usuario en el navegador. Revisada por el subagente revisor. Con esto, las 5 historias del MVP están construidas.
- Decisiones: cancelación atómica (la base solo cambia la reserva si sigue activa, sin empezar y del complejo); si no cambia nada, se relee para dar el mensaje correcto; la cancelada no se borra (conserva datos, motivo y hora); el aviso lee la reserva por id; las sugerencias llegan desde el servidor. Cambio de diseño del usuario: el contenido de las páginas ocupa todo el ancho, porque así se ve mejor la información.
- Aprendí: una prueba de fuego confirmó que, sin la condición atómica, una segunda pestaña sobrescribía el motivo; revisar `git status` antes de cada commit, porque un `git add src` metió en la rama un cambio que no era de la tarea.
- Pendiente: pruebas de pantalla con Playwright; alinear la cabecera con el contenido en pantallas muy anchas.

### docs/spec-hu-005 · Spec de HU-005 (cancelar una reserva) · 2026-12-07
- Entregable: `specs/HU-005/spec.md` (6 escenarios idénticos a la historia, todos con hora y horario; reglas R1–R12 con R3a, R4a, R10a y R11a; sección 7 separada entre servidor y E2E; sin preguntas abiertas). Revisada por el subagente revisor.
- Decisiones: cancelar desde una pantalla de confirmación; motivo obligatorio de máximo 100 caracteres con sugerencias; la cancelada no aparece en la agenda; al terminar se vuelve a la agenda del día; el aviso lee la reserva por id; la pantalla hace las mismas comprobaciones al abrirse; cancelación atómica; no se guarda quién canceló.
- Aprendí: un patrón que funcionó en una historia (el aviso por id de HU-004) no siempre se copia tal cual: hay que comprobar qué datos tiene disponibles.
- Pendiente: pruebas de pantalla con Playwright; la reserva en curso que impide eliminar su cancha (HU-001b).

### feat/hu-004-reserva-manual · Reserva manual del dueño (HU-004) · 2026-12-07
- Entregable: botón "Registrar" en los turnos libres de la agenda del día y formulario `/agenda/AAAA-MM-DD/registrar`; dominio `reserva-manual.ts`; repositorio `guardarReservaManual` (origen manual, `autorizacionEn`, `creadaPorCuentaId`). 10 escenarios con su test; 170 tests unitarios y 53 de integración en verde. Probado por el usuario en el navegador. Revisada por el subagente revisor.
- Decisiones: la validación de los datos del cliente es una sola función para el link y la reserva manual, con sus propios mensajes; tras el rechazo de la base se relee quién ganó el turno para nombrarlo; tras registrar, la dirección solo lleva el id y el aviso sale solo si la reserva es manual; "Registrar" solo en turnos libres sin empezar, hasta hoy + 90 jornadas.
- Aprendí: una carrera se prueba de forma determinista metiendo la reserva rival justo antes de guardar (extensión de Prisma); una fecha que llega del formulario se valida como fecha real, porque JavaScript convierte "30 de febrero" en el 2 de marzo sin avisar.
- Pendiente: pruebas de pantalla con Playwright; el revisor no pudo leer las guías de Next sobre `redirect`.

### docs/spec-hu-004 · Spec de HU-004 (reserva manual) · 2026-12-07
- Entregable: `specs/HU-004/spec.md` (10 escenarios idénticos a la historia, todos con hora y horario; reglas R1–R11 con R1a, R2a, R4a, R6a, R7a, R7b y R10a; sección 7 separada entre servidor y E2E; sin preguntas abiertas). Revisada por el subagente revisor.
- Decisiones: el dueño registra tocando un turno libre que no ha empezado; límite de 90 jornadas desde hoy; "ya está reservado por {nombre completo}" (varias reservas: la primera; ilegible: sin nombre); después vuelve a la agenda del día; errores que hablan del cliente; mismo orden de validación que el link.
- Aprendí: un escenario con "si gana…" no se automatiza tal cual: se prueba con dos casos que fijan el ganador; los escenarios de rechazo deben dar datos válidos en todo salvo en el campo probado.
- Pendiente: pruebas de pantalla con Playwright; el dominio debe recibir la cancha por id.

### feat/hu-003-agenda · Agenda del dueño (HU-003) · 2026-12-07
- Entregable: `/agenda` (semana con navegación sin límite hacia atrás) y `/agenda/AAAA-MM-DD` (día con turnos libres y ocupados, nombre completo, equipo, origen, botones Llamar y WhatsApp, día anterior y siguiente); menú del dueño; dominio `agenda.ts` y repositorio `cargarAgenda`. 9 escenarios con su test más 18 de reglas; 125 tests unitarios y 44 de integración en verde. Probado por el usuario en el navegador.
- Decisiones: las reglas de la agenda van en el dominio y la base solo entrega datos; la agenda carga también las canchas eliminadas, identificadas por id; menú Agenda · Configuración · Cerrar sesión; `exigirSesion()` avisa a Next con `io()` antes de leer la hora.
- Aprendí: Next 16 valida en desarrollo cosas que la compilación no detecta (leer la hora antes de `io()`): hay que probar también con `npm run dev`; un servidor de desarrollo encendido horas en Windows termina fallando con errores que no son del código.
- Pendiente: E2E de la agenda con sesión; procesos de Node huérfanos en Windows.

### docs/spec-hu-003 · Spec de HU-003 (agenda del dueño) · 2026-12-07
- Entregable: `specs/HU-003/spec.md` (9 escenarios idénticos a la historia, reglas R1–R8 con R3a–R3c, R5a, R6a, R6b, R7a, R7b; sección 7 con las reglas que se prueban sin Gherkin; sin preguntas abiertas).
- Decisiones: nombre y apellido con botones de llamar y WhatsApp; "hoy" cambia a las 06:00; turnos pasados en gris; retroceder semanas sin límite; los días pasados muestran solo la lista de reservas; las canchas eliminadas conservan sus reservas en la agenda; los escenarios fijan hora y horario, con 3 escenarios nuevos.
- Aprendí: revisar una spec también encuentra problemas serios: sin hora fija, los escenarios con reglas que dependen del reloj no se pueden probar, y el modelo de datos (solo el horario actual) limitaba lo que la agenda podía mostrar del pasado.
- Pendiente: el escenario de reserva manual se probará insertando la reserva en la base hasta que exista HU-004.

### feat/hu-001a-iniciar-sesion · Iniciar sesión del dueño (HU-001a) · 2026-12-07
- Entregable: `/ingresar`, cerrar sesión, `/configuracion` y cada una de sus acciones protegidas (el complejo sale de la sesión), aviso de sesión vencida; dominio de acceso (intentos, bloqueo, sesión de 14 días); contraseñas con scrypt; token en cookie httpOnly y solo su hash en la base; `npm run db:crear-cuenta`. 8 escenarios con su test; 98 tests unitarios y 40 de integración en verde. Probado por el usuario en el navegador.
- Decisiones: scrypt de Node (sin dependencias nativas); sesión propia; la cuenta se crea con un script que ejecuta el usuario (la contraseña nunca pasa por el chat) y que también la restablece y cierra las sesiones abiertas; cada acción privada exige sesión; bloqueo con reserva atómica del intento (`SELECT … FOR UPDATE`).
- Aprendí: la revisión de seguridad encontró un bug que ningún escenario cubría (intentos simultáneos saltaban el bloqueo); el código de seguridad propio necesita revisión específica y tests de concurrencia, no solo los escenarios felices.
- Pendiente: limpiar sesiones viejas; bloqueo sostenido del dueño (aceptado por la spec); límite por IP al desplegar.

### feat/hu-002-reservar · Reservar desde el link (HU-002) · 2026-12-07
- Entregable: reserva de punta a punta desde el link público: turnos libres como botones, ocupados tachados, formulario (nombre, apellido, celular, equipo, autorización con aviso de privacidad en borrador) y confirmación con resumen. Dominio (`solicitarReserva`, `vistaPublica` con estado libre/ocupado), repositorio (`reservarDesdeLink`, traduce 23P01), migración `clienteApellido`. 11 escenarios con su test; 83 tests unitarios y 27 de integración en verde. Probado por el usuario en el navegador.
- Decisiones: los turnos se tocan, no se escriben; los ocupados se ven como "Ocupado" y los pasados se ocultan; nombre y apellido obligatorios en dos campos, máximo 40 caracteres; celular limitado a 10 dígitos y limpiado solo; los datos se conservan tras un error; la jornada cambia a las 06:00 para poder reservar turnos de madrugada; la regla anti-solapamiento la garantiza la base de datos (comprobado con prueba de fuego).
- Aprendí: tras una migración hay que reiniciar el servidor de desarrollo (conserva el cliente de Prisma viejo); en Windows detener una tarea no siempre cierra el proceso de Node; probar en el navegador destapó tres mejoras que los tests no veían (apellido, límite del celular, formulario que se vaciaba tras un error).
- Pendiente: limitar reservas masivas antes del piloto; aviso de privacidad pendiente de revisión legal; spec de HU-004 con apellido.

### feat/diseno-visual · Identidad visual "cancha deportiva" · 2026-12-07
- Entregable: estilo "cancha deportiva" (verde césped, líneas de cancha en CSS, amarillo de acento, títulos Barlow Condensed); componentes en `src/app/ui/` (encabezado, tarjetas, botones, avisos, balón); botón Volver; selector de horas en la configuración; pantallas que aprovechan el ancho (7 días en fila, canchas lado a lado, configuración en dos columnas). Revisión de accesibilidad aplicada (contraste de campos y textos, foco visible, objetivos táctiles).
- Decisiones: estilo elegido por el usuario entre tres; diseño antes de HU-002 para que sus pantallas nazcan con el estilo; botón Volver en todas las pantallas; selector de horas para evitar horas inválidas.
- Aprendí: un "detalle de diseño" (ocultar el formulario con 3 canchas) cambió el comportamiento y dejó inalcanzable un escenario de la spec; ni los tests ni yo lo vimos, lo detectó la revisión. Los cambios visuales también se comprueban contra la spec.
- Pendiente: logo real; probar en celulares reales.

### docs/spec-hu-002 · Spec de HU-002 (reservar desde el link) · 2026-12-07
- Entregable: `specs/HU-002/spec.md` (6 secciones, 9 escenarios copiados de la historia, 7 errores con mensaje exacto, sin preguntas abiertas); notas de la historia HU-002 y regla R2a en la spec de HU-001b.
- Decisiones: los turnos reservados se muestran como "Ocupado" (no se ocultan), lo que resuelve la contradicción con HU-001b; se ocultan los turnos de hoy que ya pasaron; el celular se normaliza; el cliente toca el turno, no escribe la hora (y la configuración usará un selector de horas); responsable de los datos: el dueño del complejo (MiCancha es encargado); al confirmar, resumen y botón "Ver otros horarios".
- Aprendí: escribir la spec destapó una contradicción entre dos historias (ocultar o mostrar los ocupados) y 7 reglas que la historia no tenía; resolverlo antes del código es mucho más barato que después.
- Pendiente: el texto definitivo del aviso de privacidad necesita revisión legal antes del piloto.

### feat/hu-001b-pantallas · Pantallas de configuración y link público · 2026-12-07
- Entregable: `/configuracion` (canchas: agregar, editar, eliminar; link con botón Copiar) y link público `/canchas-el-potrero` (turnos libres de hoy y los 6 días siguientes); `Complejo.reconstruir`; repositorio `src/datos/complejos.ts`; `npm run db:sembrar`. 42 tests unitarios y 23 de integración en verde. Probado por el usuario en el navegador.
- Decisiones: el dominio se reconstruye desde la base con ids UUID; el repositorio carga el agregado, deja que el dominio valide y guarda una sola vez; páginas con `io()`/`connection()` dentro de `Suspense` (Next 16); estilos mínimos a propósito hasta tener el flujo completo; datos iniciales con SQL idempotente.
- Aprendí: Next 16 obliga a declarar qué datos son por petición y leer su propia documentación evitó usar APIs antiguas; dos escrituras para una sola acción del usuario dejaban cambios a medias: validar todo en el dominio y guardar una vez.
- Pendiente: identidad visual de MiCancha, carreras entre pestañas para el máximo de 3 canchas, ruta inexistente con HTTP 200.

### chore/persistencia · Prisma + Neon y restricción de no solapamiento · 2026-12-07
- Entregable: Prisma 7.10.1 + adaptador de Neon; esquema base con las 5 tablas del MVP; 2 migraciones aplicadas a la base principal y a la de pruebas; restricción `Reserva_sin_solapamiento` (EXCLUDE USING gist) y 2 CHECK escritos a mano; `src/datos/prisma.ts`; 12 tests de integración (`npm run test:integracion`), incluida la concurrencia; guardarraíl del dominio ampliado a `src/datos` y `src/generated`.
- Decisiones: Prisma fijado en 7.10.1 (el tag `latest` apuntaba a una candidata 8.0.0-rc); base de pruebas separada (rama `pruebas` de Neon); reglas críticas en SQL vigiladas por tests y prueba de fuego; borrado lógico de canchas para conservar el historial de reservas; tests de integración fuera de `npm test`.
- Aprendí: la revisión encontró que `npm test` fallaba mientras yo lo reportaba en verde, por mirar solo la línea `Tests` y no `Test Files`; una cadena de conexión pegada en el chat es una credencial expuesta.
- Pendiente: cambiar la contraseña de Neon; fallo intermitente de integración visto una vez; `.env.example` bloqueado por la regla de permisos.

### feat/hu-001b-configurar-canchas · HU-001b con TDD y cierre de la fase 4 · 2026-12-06
- Entregable: harness comprobado; Vitest configurado (`npm test`) con guardarraíl de límites del dominio; HU-001b en `src/dominio` con 17 tests de escenario más 3 de R3, todos en verde; prueba de fuego hecha (romper R9 hizo fallar 2 tests).
- Decisiones: zona horaria fija en los tests, pero el dominio calcula con −05:00 explícito porque Vercel corre en UTC (17/17 en UTC, Tokio y Bogotá); `@types/node` subido a ^24 para instalar Vitest; rojo con firmas vacías que lanzan "No implementado" para que cada escenario falle por separado; "reservas futuras" = activas que aún no terminan.
- Aprendí: la prueba de fuego y el revisor encuentran cosas distintas: la primera confirma que los tests detectan una regla rota; el revisor encontró un bug que ningún escenario cubría (nombres con espacios) y tests que pasarían con código incorrecto. Verde no garantiza tests buenos.
- Pendiente: tests débiles de la revisión, reserva de hoy ya terminada, normalización del link, HU-001a sin construir.

### docs/partir-hu-001 · Dividir HU-001 · 2026-12-06
- Entregable: `docs/historias/HU-001a-iniciar-sesion.md` (8 escenarios) y `HU-001b-configurar-canchas.md` (17), con sus specs en `specs/HU-001a/` y `specs/HU-001b/`; referencias actualizadas en PRD, historias, dominio, ADR y `CLAUDE.md`.
- Decisiones: se construye primero HU-001b porque es dominio puro, testeable sin base de datos ni sesión, y base de HU-002 y HU-003; se mantuvo la numeración con letra para no renumerar HU-002 a HU-005.
- Aprendí: dividir una historia después de escribir su spec es barato si los Gherkin se reparten sin reescribirlos y se verifica por código que no se perdió ninguno.
- Pendiente: HU-001b sigue siendo grande (17 escenarios); si pesa, separar "renombrar y eliminar canchas".

### docs/spec-arquitectura · Spec, dominio, stack, C4 y esqueleto · 2026-12-05
- Entregable: `specs/HU-001/spec.md` (6 secciones, 12 errores con mensaje exacto), `docs/dominio.md`, `docs/adr/0001-stack.md`, `docs/arquitectura.md` (C4 niveles 1 y 2) y esqueleto Next.js 16.5 que compila, con `src/dominio` separado por ESLint.
- Decisiones: Next.js full-stack con Prisma y Neon en Vercel (sin arranque en frío del link y costo $0); sesión propia en lugar de Auth.js; Tailwind; el horario puede cruzar la medianoche agrupado por jornada; se resolvieron las 12 preguntas de la spec antes de construir.
- Aprendí: escribir la spec destapó 12 reglas que la historia no tenía; la revisión encontró que la regla de ESLint dejaba pasar imports relativos: un guardarraíl sin test puede tener huecos.
- Pendiente: hosting comercial (Vercel Hobby), normalización del link, test de la regla de ESLint, revisar `cacheComponents` y `partialPrefetching`.

### docs/prd · PRD e historias del MVP · 2026-12-05
- Entregable: `docs/prd.md` (7 secciones, 2 métricas, 5 Must) y 5 historias en `docs/historias/` con 35 escenarios Gherkin.
- Decisiones: 5 Must (ver y reservar unidos; inicio de sesión dentro de HU-001); el cliente reserva sin cuenta, con nombre, celular y autorización de la Ley 1581; regla anti-choques "sin solapamiento" garantizada en la base de datos; sesión del dueño de 14 días.
- Aprendí: medir solo con el registro del sistema era tautológico porque el sistema bloquea los choques por diseño; las dobles reservas reales solo se ven con el reporte del dueño.
- Pendiente: las cifras de §2 son estimaciones modeladas; HU-001 y HU-002 podrían partirse al estimarlas.

### docs/iniciar-proyecto · Cierre de la fase 1 · Idea · 2026-12-05
- Entregable: ficha de la idea completa y verificada con la lista "Hecho cuando" de la guía 01 (7 secciones).
- Decisiones: web de reservas sin pagos en línea; el foco es eliminar las dobles reservas.
- Aprendí: el problema real no es WhatsApp, sino que la agenda está en papel y desconectada del chat.
- Pendiente: falta saber si los clientes aceptarán reservar solos por un link en vez de escribir por WhatsApp.

### docs/iniciar-proyecto · Iniciar proyecto MiCancha · 2026-12-05
- Entregable: `docs/ficha-idea.md`, sección Producto de `CLAUDE.md` y estado actual en `CONTEXT.md`.
- Decisiones: web de reservas sin pagos en línea, sin bot de WhatsApp y sin torneos. Métrica: 0 dobles reservas en 3 meses en un complejo piloto.
- Aprendí: el dolor principal es la doble reserva por anotar a mano en papel lo que se confirma por WhatsApp.
- Pendiente: validar los 3 supuestos de la ficha.

```
### <tipo/slug> · Título · AAAA-MM-DD
- Entregable: …
- Decisiones: … (enlace al ADR si aplica)
- Aprendí: …
- Pendiente: …
```
