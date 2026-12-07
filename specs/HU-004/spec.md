# Spec · HU-004 Registrar a mano una reserva

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-004/spec.md`.
> Fuentes: `docs/historias/HU-004-registrar-reserva-manual.md`, `docs/prd.md`, `docs/dominio.md`, `specs/HU-001a/spec.md`, `specs/HU-001b/spec.md`, `specs/HU-002/spec.md` y `specs/HU-003/spec.md`.

## 1. Contexto
Muchas reservas siguen llegando por WhatsApp o por llamada. Si el dueño no puede anotarlas en MiCancha, vuelve al cuaderno y reaparecen las dobles reservas.
Con HU-004 el dueño registra esas reservas desde su agenda (HU-003), con las mismas garantías que el link (HU-002): datos del cliente, autorización de datos y una sola reserva activa por turno, aunque el dueño y un cliente reserven a la vez.
Es una parte privada (HU-001a) y se organiza por jornadas (HU-001b R12).

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

```gherkin
Escenario: Registrar una reserva que llegó por WhatsApp
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán toca ese turno en la agenda y lo registra a nombre de "Andrés", apellido "Gómez", celular "3109876543", y marca que el cliente autorizó el uso de sus datos
  Entonces vuelve a la agenda del viernes 11 de diciembre con el mensaje "Reserva registrada: Cancha 2, viernes 11 de diciembre, 20:00"
  Y el turno aparece ocupado por "Andrés Gómez" con origen "manual"
  Y el turno aparece como "Ocupado" en el link público
  Y la reserva guarda que la autorización la registró Hernán el sábado 5 de diciembre de 2026 a las 10:00

Escenario: Reservar a más de 7 días
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene libre el turno del domingo 20 de diciembre a las 18:00
  Cuando Hernán registra ese turno a nombre de "Andrés", apellido "Gómez", celular "3109876543", con la autorización marcada
  Entonces ve el mensaje "Reserva registrada: Cancha 1, domingo 20 de diciembre, 18:00"

Escenario: Reservar el último día permitido
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene libre el turno del viernes 5 de marzo de 2027 a las 18:00
  Cuando Hernán registra ese turno a nombre de "Andrés", apellido "Gómez", celular "3109876543", con la autorización marcada
  Entonces ve el mensaje "Reserva registrada: Cancha 1, viernes 5 de marzo, 18:00"

Escenario: Reservar a más de 90 días
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Cuando Hernán intenta registrar "Cancha 1" el sábado 6 de marzo de 2027 a las 18:00 a nombre de "Andrés", apellido "Gómez", celular "3109876543", con la autorización marcada
  Entonces se rechaza con el mensaje "Solo puedes registrar reservas hasta 90 días adelante"

Escenario: Sin marcar la autorización del cliente
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán intenta registrarlo a nombre de "Andrés", apellido "Gómez", celular "3109876543", sin marcar la autorización
  Entonces se rechaza con el mensaje "Confirma que el cliente autorizó el uso de sus datos"

Escenario: Turno ya reservado desde el link
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene reservado el turno del viernes 11 de diciembre a las 20:00 a nombre de "Camilo", apellido "Rojas", desde el link
  Cuando Hernán intenta registrar ese mismo turno a nombre de "Andrés", apellido "Gómez", celular "3109876543", con la autorización marcada
  Entonces se rechaza con el mensaje "Este horario ya está reservado por Camilo Rojas"

Escenario: El dueño y un cliente reservan el mismo turno al mismo tiempo
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán lo registra a mano a nombre de "Andrés", apellido "Gómez", celular "3109876543", con la autorización marcada, y Camilo Rojas lo reserva desde el link al mismo tiempo
  Entonces solo una de las dos reservas queda confirmada
  Y si gana Camilo, Hernán ve el mensaje "Este horario ya está reservado por Camilo Rojas"
  Y si gana Hernán, Camilo ve el mensaje "Este horario ya está reservado. Elige otro"

Escenario: Registrar un turno que ya empezó
  Dado que hoy es sábado 5 de diciembre de 2026 a las 20:15
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Cuando Hernán intenta registrar "Cancha 2" hoy a las 20:00 a nombre de "Andrés", apellido "Gómez", celular "3109876543", con la autorización marcada
  Entonces se rechaza con el mensaje "Este horario ya pasó"

Escenario: Falta el celular
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán intenta registrarlo a nombre de "Andrés", apellido "Gómez", sin celular, con la autorización marcada
  Entonces se rechaza con el mensaje "Escribe un celular de 10 dígitos que empiece por 3"

Escenario: Falta el apellido
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán intenta registrarlo a nombre de "Andrés", sin apellido, celular "3109876543", con la autorización marcada
  Entonces se rechaza con el mensaje "Escribe el apellido del cliente"
```

## 3. Reglas de negocio
**Acceso**
- **R1.** Requiere la sesión del dueño (HU-001a). El complejo sale de la sesión, nunca de la petición. Sin sesión, la acción no registra nada y lleva a `/ingresar`. _(Historia, notas; HU-001a)_
- **R1a.** La cancha debe ser una cancha **activa** del complejo de la sesión. Una cancha eliminada o de otro complejo se rechaza. _(HU-001b R4; HU-003 R1)_

**Datos del cliente y autorización**
- **R2.** Los mismos datos y validaciones que en el link: nombre, apellido y celular colombiano obligatorios; equipo opcional; máximo 40 caracteres por texto; el celular se normaliza antes de validar (quita espacios, guiones y +57). _(Historia, notas; HU-002 R2, R2a, R2b)_
- **R2a.** Los mensajes de error hablan **del cliente**, porque quien escribe es el dueño: "Escribe el nombre del cliente", "Escribe el apellido del cliente". (decidido con el usuario el 2026-12-07)
- **R3.** Casilla obligatoria **"El cliente autorizó el uso de sus datos por WhatsApp/teléfono"** (Ley 1581 de 2012). La reserva guarda la fecha y la hora del registro (`autorizacionEn`) y la cuenta del dueño que la registró (`creadaPorCuentaId`). _(Historia, notas; PRD §7; HU-002 R3a)_

**Qué turnos se pueden registrar**
- **R4.** El dueño elige el turno **tocándolo** en la agenda del día (HU-003): cada turno libre **que no ha empezado**, de una cancha activa, tiene un botón "Registrar" que abre el formulario con la cancha, el día y la hora ya puestos. Nunca escribe la hora. No tienen botón los turnos ocupados, los libres que ya empezaron (en gris, HU-003 R3c) ni los de días pasados, que no muestran turnos libres (HU-003 R7a). (decidido con el usuario el 2026-12-07; precisado en la revisión)
- **R4a.** El servidor valida que la hora enviada sea un turno de esa cancha en esa jornada, con el horario vigente. Si alguien manipula la petición, se rechaza. _(HU-002 R6a)_
- **R5.** Sin el límite de 7 días del link: se puede registrar desde la jornada de hoy hasta **90 jornadas después** (si hoy es sábado 5 de diciembre de 2026, hasta el viernes 5 de marzo de 2027). La jornada de hoy cambia a las 06:00 (HU-002 R4a). (decidido con el usuario el 2026-12-07)
- **R6.** No se puede registrar un turno que ya empezó. Se decide con la fecha y hora reales en Colombia. _(Historia, notas; HU-002 R5)_
- **R6a.** La reserva ocupa exactamente un turno, con la duración configurada en ese momento (60 o 90 minutos). _(HU-002 R6)_

**Ocupación**
- **R7.** En una misma cancha no puede haber dos reservas activas que se solapen, vengan del link o del dueño. Lo garantiza la base de datos (`Reserva_sin_solapamiento`), también con peticiones simultáneas. _(Historia, regla crítica; PRD §7; HU-002 R7)_
- **R7a.** Si el turno ya está ocupado, el dueño ve **quién** lo tiene, con nombre y apellido como en la agenda (HU-003 R3): "Este horario ya está reservado por Camilo Rojas"; si la reserva no tiene apellido, solo "Camilo". Vale también cuando pierde una carrera con un cliente: tras el rechazo de la base se vuelve a leer la reserva que ganó. El cliente que pierde contra el dueño ve el mensaje de HU-002, sin datos del dueño ni de otro cliente. (decidido con el usuario el 2026-12-07)
- **R7b.** Si el turno pisa **varias** reservas activas (porque cambió el horario o la duración, HU-003 R7b), se muestra el nombre de **la que empieza primero**. Si no se puede leer ninguna (por ejemplo, la ganadora se canceló justo después), el mensaje es **"Este horario ya está reservado"**, sin nombre. (decidido con el usuario el 2026-12-07)
- **R8.** La reserva queda con origen **"manual"** y estado "activa". En el link público se ve como "Ocupado", sin datos personales (HU-002 R8). _(Historia, notas; dominio: Origen)_
- **R9.** Todas las horas son de Colombia (America/Bogota). Los tests usan un reloj fijo. _(HU-002 R10)_

**Después de registrar**
- **R10.** El dueño vuelve a la agenda de ese día, con el mensaje de confirmación arriba y el turno ya ocupado. No se envía ningún mensaje al cliente (PRD §6). (decidido con el usuario el 2026-12-07)
- **R10a.** Si hay un error, el formulario conserva lo escrito y muestra el mensaje, igual que el del link. (pedido por el usuario para HU-002 el 2026-12-07)

**Orden de validación**
- **R11.** Si hay varios errores a la vez, se muestra el primero en este orden: nombre, apellido, equipo, celular, autorización, cancha, límite de 90 jornadas, hora que no es un turno, turno pasado y turno ocupado. Es el mismo orden del link (HU-002). Por eso cada escenario de rechazo da datos válidos en todo, salvo en el campo que prueba.

## 4. Contrato

**Registrar una reserva manual** (acción privada)

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| sesión | cookie del dueño | Sí | Vigente (R1). El complejo sale de aquí |
| cancha | id de una cancha | Sí | Activa y del complejo de la sesión (R1a) |
| jornada | fecha AAAA-MM-DD | Sí | Entre hoy y 90 jornadas después (R5) |
| hora de inicio | hora HH:MM | Sí | Un turno de esa cancha en esa jornada (R4a) que no haya empezado (R6) |
| nombre | texto | Sí | No vacío, sin espacios al inicio ni al final, máximo 40 caracteres (R2) |
| apellido | texto | Sí | No vacío, sin espacios al inicio ni al final, máximo 40 caracteres (R2) |
| celular | texto | Sí | Tras normalizar: 10 dígitos, empieza por 3 (R2) |
| equipo | texto | No | Máximo 40 caracteres (R2) |
| autorización del cliente | sí/no | Sí | Debe ser "sí" (R3) |

| Salida | Tipo | Descripción |
|---|---|---|
| reserva registrada | reserva | Cancha, jornada, inicio y fin reales, origen "manual", estado "activa", `autorizacionEn` (fecha y hora del registro) y `creadaPorCuentaId` (R3, R8) |
| mensaje | texto | "Reserva registrada: {cancha}, {día de la semana} {día} de {mes}, {hora}" (p. ej., "Reserva registrada: Cancha 2, viernes 11 de diciembre, 20:00"). Para un turno de medianoche, el día es el de la jornada. Se muestra en la agenda de ese día (R10) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Turno ocupado | El turno se solapa con una reserva activa, también si llegó al mismo tiempo (R7, R7a, R7b) | "Este horario ya está reservado por {nombre completo}" (p. ej., "Este horario ya está reservado por Camilo Rojas"); si no se puede leer la reserva, "Este horario ya está reservado" |
| Más allá del límite | La jornada es posterior a hoy + 90 jornadas (R5) | "Solo puedes registrar reservas hasta 90 días adelante" |
| Turno pasado | El turno ya empezó, o la jornada es anterior a hoy (R6) | "Este horario ya pasó" |
| Sin autorización | La casilla no está marcada (R3) | "Confirma que el cliente autorizó el uso de sus datos" |
| Celular inválido | Tras normalizar, no tiene 10 dígitos o no empieza por 3 (R2) | "Escribe un celular de 10 dígitos que empiece por 3" |
| Nombre vacío | Vacío o solo espacios (R2a) | "Escribe el nombre del cliente" |
| Apellido vacío | Vacío o solo espacios (R2a) | "Escribe el apellido del cliente" |
| Nombre muy largo | Más de 40 caracteres (R2) | "El nombre puede tener máximo 40 caracteres" |
| Apellido muy largo | Más de 40 caracteres (R2) | "El apellido puede tener máximo 40 caracteres" |
| Equipo muy largo | Más de 40 caracteres (R2) | "El equipo puede tener máximo 40 caracteres" |
| Cancha inválida | La cancha no existe, está eliminada o es de otro complejo (R1a) | "Esa cancha ya no existe. Recarga la página" |
| Hora que no es un turno | La hora no corresponde a un turno de esa cancha en esa jornada (R4a). Desde la pantalla no ocurre | "Ese horario no está disponible" |
| Sin sesión | No hay sesión o venció (R1) | Sin mensaje: lleva a `/ingresar` |

## 5. Fuera de alcance
- Cancelar una reserva (HU-005).
- Editar una reserva ya registrada (cambiar cliente, cancha u hora): se cancela y se registra de nuevo.
- Reservas recurrentes (todos los jueves) y registrar abonos o pagos (PRD §6).
- Horas fuera de la grilla de turnos y duraciones distintas de la configurada.
- Enviar la confirmación al cliente por WhatsApp, SMS o correo (PRD §6).

## 6. Preguntas abiertas
- Ninguna. Las 6 preguntas de la primera versión se resolvieron con el usuario el 2026-12-07 (reglas R2a, R4, R5, R7a y R10; escenarios actualizados con el apellido y 3 escenarios nuevos: último día permitido, más de 90 días y falta el apellido).
- La revisión de la spec (2026-12-07) añadió: hora y horario en todos los escenarios, datos válidos salvo el campo probado, R4 precisada (sin botón en turnos que ya empezaron), R7b (varias reservas o ganadora ilegible), R10a con su origen correcto, R11 (orden de validación) y la sección 7 separada entre servidor y E2E.
- Para el plan de código: hoy el dominio busca la cancha por nombre (`complejo.cancha(nombre)`); HU-004 la recibe por id.

## 7. Cobertura de reglas sin escenario
**En el servidor (Vitest, dominio e integración):**
- Los 10 escenarios, en la parte que no es de pantalla. Del primero se prueba la reserva guardada (origen "manual", `autorizacionEn`, `creadaPorCuentaId`), el mensaje y que el link la muestra como "Ocupado".
- La carrera (escenario 7), con dos pruebas deterministas: (a) la reserva del cliente entra entre la validación y la escritura del dueño, y el dueño ve "…reservado por Camilo Rojas"; (b) al revés, y el cliente ve "Este horario ya está reservado. Elige otro". Además, una prueba de peticiones simultáneas reales: solo una queda activa.
- R1 (sin sesión no registra; cancha de otro complejo), R1a (cancha eliminada), R2 (normalización del celular, longitudes, nombre vacío, equipo opcional), R4a (hora que no es un turno), R5 (jornada anterior a hoy; el turno de las 00:00 de la jornada del 5 de marzo, que ocurre el 6, se acepta; a las 00:30 del 6 de diciembre el límite se cuenta desde la jornada del 5), R6a (duración de 90 minutos), R7a (reserva existente sin apellido), R7b (varias reservas: la primera; ganadora ilegible: mensaje sin nombre), R11 (orden de validación) y el turno de medianoche en el mensaje.
- R4 en el dominio de la agenda: solo los turnos libres que no han empezado, de canchas activas, se marcan como registrables.

**En pantalla (Playwright, fase 5):** volver a la agenda con el mensaje (R10), que el formulario conserve lo escrito tras un error (R10a) y que los turnos ocupados, pasados o en gris no tengan botón "Registrar" (R4).
