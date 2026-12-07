# Spec · HU-005 Cancelar una reserva

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-005/spec.md`.
> Fuentes: `docs/historias/HU-005-cancelar-reserva.md`, `docs/prd.md`, `docs/dominio.md`, `specs/HU-001a/spec.md`, `specs/HU-001b/spec.md`, `specs/HU-002/spec.md`, `specs/HU-003/spec.md` y `specs/HU-004/spec.md`.

## 1. Contexto
Los clientes piden cancelar por WhatsApp o por llamada (lluvia, falta de quórum) y a veces llegan reservas falsas desde el link (PRD §7).
Con HU-005 el dueño cancela esas reservas desde su agenda, anotando el motivo, y el turno vuelve a quedar libre para alquilarlo de nuevo.
La reserva no se borra: queda cancelada con su motivo (dominio: Cancelación). Es una parte privada (HU-001a).

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

```gherkin
Escenario: Cancelar a pedido del cliente
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán toca "Cancelar" en esa reserva en la agenda y la cancela con el motivo "Lluvia"
  Entonces vuelve a la agenda del sábado 5 de diciembre con el mensaje "Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:00"
  Y la reserva queda cancelada con el motivo "Lluvia" el sábado 5 de diciembre de 2026 a las 15:00
  Y el turno de las 19:00 en "Cancha 1" vuelve a aparecer libre en la agenda y en el link público

Escenario: Cancelar una reserva falsa
  Dado que hoy es sábado 5 de diciembre de 2026 a las 11:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene reservado hoy el turno de las 20:00 a nombre de "Pepito", apellido "Pérez", celular "3000000000"
  Cuando Hernán cancela esa reserva con el motivo "Reserva falsa"
  Entonces la reserva queda cancelada con el motivo "Reserva falsa"
  Y el turno de las 20:00 en "Cancha 2" vuelve a aparecer libre en el link público

Escenario: Cancelar sin motivo
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán intenta cancelarla sin escribir un motivo
  Entonces se rechaza con el mensaje "Escribe el motivo de la cancelación"
  Y la reserva sigue activa

Escenario: Motivo demasiado largo
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán intenta cancelarla con un motivo de 101 caracteres
  Entonces se rechaza con el mensaje "El motivo puede tener máximo 100 caracteres"
  Y la reserva sigue activa

Escenario: Cancelar un turno que ya empezó
  Dado que hoy es sábado 5 de diciembre de 2026 a las 19:10
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán intenta cancelar esa reserva con el motivo "Falta de quórum"
  Entonces se rechaza con el mensaje "No se puede cancelar un turno que ya empezó"
  Y la reserva sigue activa

Escenario: Cancelar una reserva que ya estaba cancelada
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que la reserva de "Camilo Rojas" en "Cancha 1" hoy a las 19:00 ya fue cancelada con el motivo "Lluvia"
  Cuando Hernán intenta cancelarla otra vez con el motivo "Falta de quórum"
  Entonces se rechaza con el mensaje "Esta reserva ya estaba cancelada"
  Y la reserva conserva el motivo "Lluvia"
```

## 3. Reglas de negocio
**Acceso**
- **R1.** Requiere la sesión del dueño (HU-001a). Solo el dueño cancela; el cliente lo pide por fuera (WhatsApp o llamada). El complejo sale de la sesión: una reserva de otro complejo se trata como inexistente. Sin sesión, la acción no cancela nada y lleva a `/ingresar`. _(Historia, notas; PRD §6)_

**Qué se puede cancelar**
- **R2.** Solo una reserva **activa**. Si ya estaba cancelada (por ejemplo, desde otra pestaña), se rechaza y conserva su motivo original. _(Dominio: invariante de Reserva)_
- **R3.** Solo antes de que empiece el turno, sin límite de anticipación. Un turno empezó cuando su inicio real es igual o anterior a la hora actual en Colombia (como HU-002 R5 y HU-003 R3c). Vale para reservas del link y manuales, y para turnos de medianoche (cuenta la hora real, no la jornada). _(Historia, notas)_
- **R3a.** No hay regla especial para canchas eliminadas: HU-001b solo deja eliminar una cancha sin reservas activas que no hayan terminado, así que una reserva activa de una cancha eliminada ya empezó y se rechaza por R3. Una reserva inexistente o de otro complejo se rechaza con "Esta reserva ya no existe". _(HU-001b R4; derivado; precisado en la revisión)_

**Motivo**
- **R4.** El motivo es **obligatorio**, texto libre, con **máximo 100 caracteres**. Primero se quitan los espacios del inicio y del final, y luego se cuenta en caracteres (un emoji cuenta como uno). _(Historia, notas; tope decidido con el usuario el 2026-12-07; forma de contar precisada en la revisión)_
- **R4a.** La pantalla ofrece sugerencias que llenan el campo y se pueden editar: "Lluvia", "Falta de quórum", "Reserva falsa" y "A pedido del cliente". Son solo ayuda: el servidor valida el texto que llega. (decidido con el usuario el 2026-12-07)

**Efecto**
- **R5.** La reserva pasa a estado "cancelada" con el motivo (`motivoCancelacion`) y la fecha y hora de la cancelación (`canceladaEn`). **No se borra**: conserva sus datos, origen y autorización. _(Historia, notas; dominio: Cancelación)_
- **R6.** El turno vuelve a quedar libre en la agenda (HU-003 R7) y en el link público (HU-002), y se puede reservar de nuevo por el link o a mano. La restricción de no solapamiento solo cuenta reservas activas (`Reserva_sin_solapamiento ... WHERE estado = 'activa'`). _(Historia, notas; HU-002 R7)_
- **R7.** El paso de activa a cancelada es **atómico**: si dos pestañas cancelan la misma reserva a la vez, solo una la cancela y la otra recibe "Esta reserva ya estaba cancelada". _(Derivado de R2)_
- **R8.** No se envía ningún mensaje al cliente (PRD §6). La devolución del abono la maneja el dueño por fuera. _(Historia, notas; PRD §6)_

**Pantalla**
- **R9.** En la agenda del día, cada reserva **que no ha empezado** tiene un botón "Cancelar". Las que ya empezaron (en gris, HU-003 R3c) y las de días pasados no lo tienen. (decidido con el usuario el 2026-12-07)
- **R10.** "Cancelar" abre una pantalla de confirmación con el resumen (cancha, día, hora, nombre completo y celular del cliente), el campo del motivo con sus sugerencias y el botón "Cancelar reserva". Si hay un error, conserva lo escrito y muestra el mensaje. (decidido con el usuario el 2026-12-07)
- **R10a.** Al **abrir** la pantalla se hacen las mismas comprobaciones que al cancelar (R1, R2, R3). Si alguna falla (por ejemplo, el turno empezó mientras la agenda estaba abierta, o la reserva se canceló en otra pestaña), se muestra su mensaje con un botón "Volver a la agenda", sin formulario. Igual que "Registrar" en HU-004. (precisado en la revisión, 2026-12-07)
- **R11.** Al cancelar, el dueño vuelve a la agenda de ese día con el mensaje de confirmación arriba y el turno libre. La reserva cancelada **no se muestra** en la agenda (HU-003 R7). (decidido con el usuario el 2026-12-07)
- **R11a.** La dirección de vuelta solo lleva el id de la reserva (`?cancelada=<id>`). Como la agenda solo incluye reservas activas, el aviso se arma **leyendo esa reserva por su id**, y solo se muestra si es del complejo de la sesión, está cancelada y su jornada es la del día que se ve. Si no, no se muestra nada: un id ajeno o inventado no pinta ningún mensaje. (precisado en la revisión, 2026-12-07)

**Orden de validación**
- **R12.** Si hay varios errores a la vez, se muestra el primero en este orden: reserva inexistente, ya cancelada, turno empezado, motivo vacío y motivo largo. Cada escenario de rechazo da datos válidos en todo, salvo en lo que prueba.

## 4. Contrato

**Cancelar una reserva** (acción privada)

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| sesión | cookie del dueño | Sí | Vigente (R1). El complejo sale de aquí |
| reserva | id de una reserva | Sí | Existe y es del complejo de la sesión (R1, R3a) |
| motivo | texto | Sí | No vacío tras quitar espacios, máximo 100 caracteres (R4) |

| Salida | Tipo | Descripción |
|---|---|---|
| reserva cancelada | reserva | Estado "cancelada", `motivoCancelacion` y `canceladaEn` (R5) |
| mensaje | texto | "Reserva cancelada: {cancha}, {día de la semana} {día} de {mes}, {hora}" (p. ej., "Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:00"). Para un turno de medianoche, el día es el de la jornada. Se muestra en la agenda de ese día (R11) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Reserva inexistente | El id no existe o es de otro complejo (R1, R3a). Desde la pantalla no ocurre | "Esta reserva ya no existe" |
| Ya cancelada | La reserva no está activa, también si otra pestaña la canceló al mismo tiempo (R2, R7) | "Esta reserva ya estaba cancelada" |
| Turno empezado | El inicio real del turno es igual o anterior a la hora actual (R3) | "No se puede cancelar un turno que ya empezó" |
| Motivo vacío | Vacío o solo espacios (R4) | "Escribe el motivo de la cancelación" |
| Motivo muy largo | Más de 100 caracteres (R4) | "El motivo puede tener máximo 100 caracteres" |
| Sin sesión | No hay sesión o venció (R1) | Sin mensaje: lleva a `/ingresar` |

## 5. Fuera de alcance
- Cancelación por el propio cliente (PRD §6).
- Avisar al cliente por WhatsApp, SMS o correo (PRD §6).
- Deshacer una cancelación: se registra la reserva de nuevo (HU-004).
- Ver un historial de reservas canceladas en la agenda (R11).
- Cancelar desde la vista de la semana: se toca el día (HU-003 R5a) y se cancela desde la vista del día.
- Devolución del abono (PRD §6).
- Guardar qué cuenta canceló: el complejo tiene una sola cuenta de dueño en el MVP.

## 6. Preguntas abiertas
- Ninguna. Las 4 preguntas de la primera versión se resolvieron con el usuario el 2026-12-07 (reglas R4, R4a, R9, R10 y R11).
- Derivadas de la historia y del dominio, confirmadas en la revisión del 2026-12-07: los mensajes "Esta reserva ya estaba cancelada" y "Esta reserva ya no existe", los escenarios nuevos "Motivo demasiado largo" y "Cancelar una reserva que ya estaba cancelada", la cancelación atómica (R7) y no guardar quién canceló.
- La revisión añadió: R3a precisada, R4 (cómo se cuenta), R10a (comprobaciones al abrir la pantalla), R11a (aviso leyendo la reserva por id), fecha y hora concretas en el escenario 1, "la reserva sigue activa" en los rechazos y cancelar desde la semana fuera de alcance.

## 7. Cobertura de reglas sin escenario
**En el servidor (Vitest, dominio e integración):**
- Los 6 escenarios, en la parte que no es de pantalla. Del primero se prueba la reserva guardada (estado, `motivoCancelacion`, `canceladaEn`), el mensaje y que el turno vuelve a estar libre en la agenda y en el link.
- R1 (sin sesión no cancela; reserva de otro complejo), R3 (justo a la hora de inicio ya empezó; turno de medianoche; reserva manual; reserva fuera de la grilla), R3a (reserva activa de una cancha eliminada: ya empezó), R4 (motivo con espacios se guarda sin ellos; exactamente 100 caracteres se acepta; 100 caracteres más espacios alrededor se acepta; los emojis cuentan como uno), R5 (la reserva conserva sus datos), R6 (tras cancelar se puede volver a reservar el mismo turno), R7 (dos cancelaciones simultáneas: solo una), R12 (orden de validación) y el mensaje de un turno de medianoche.
- R9 en el dominio de la agenda: solo las reservas que no han empezado son cancelables.
- R10a: las comprobaciones al abrir la pantalla (reserva empezada, ya cancelada, inexistente o de otro complejo) dan su mensaje.
- R11a: el aviso sale solo para una reserva cancelada del complejo y del día que se ve; no sale con un id de otro complejo, de una reserva activa, de otra jornada o inventado.

**En pantalla (Playwright, fase 5):** el botón "Cancelar" solo en reservas que no han empezado (R9), las sugerencias del motivo (R4a), conservar lo escrito tras un error (R10) y volver a la agenda con el mensaje (R11).
