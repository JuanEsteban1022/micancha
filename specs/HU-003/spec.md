# Spec · HU-003 Ver la agenda del día y de la semana

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-003/spec.md`.
> Fuentes: `docs/historias/HU-003-ver-agenda.md`, `docs/prd.md`, `docs/dominio.md`, `specs/HU-001a/spec.md`, `specs/HU-001b/spec.md` y `specs/HU-002/spec.md`.

## 1. Contexto
El dueño ve en una sola agenda todas las reservas del día y de la semana, con los datos de cada cliente.
Es lo que reemplaza el cuaderno: sin agenda, las reservas que entran por el link solo existen en la base de datos.
Es una parte privada (HU-001a) y se organiza por jornadas, como el link público (HU-001b R12, HU-002 R4a).

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

```gherkin
Escenario: Ver la agenda del día
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo Rojas", celular "3001234567", equipo "Los Pibes", desde el link
  Y que "Cancha 2" tiene reservado hoy el turno de las 20:00 a nombre de "Andrés Gómez", celular "3109876543", registrado por el dueño
  Cuando Hernán abre la agenda del día
  Entonces ve "Cancha 1 · 19:00 · Camilo Rojas · 3001234567 · Los Pibes · link"
  Y ve "Cancha 2 · 20:00 · Andrés Gómez · 3109876543 · manual"
  Y los demás turnos aparecen como libres

Escenario: Ver la agenda de la semana
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que hay una reserva el jueves 10 de diciembre a las 19:00 en "Cancha 1"
  Cuando Hernán abre la agenda de la semana
  Entonces ve los días del sábado 5 al viernes 11 de diciembre
  Y el jueves 10 muestra ocupado el turno de las 19:00 en "Cancha 1"

Escenario: Ver una reserva de una semana posterior
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que Hernán registró a mano una reserva el domingo 20 de diciembre a las 18:00 en "Cancha 1" a nombre de "Andrés Gómez"
  Cuando Hernán abre la agenda de la semana y avanza dos semanas
  Entonces ve los días del sábado 19 al viernes 25 de diciembre
  Y el domingo 20 muestra ocupado el turno de las 18:00 en "Cancha 1" a nombre de "Andrés Gómez"

Escenario: Turno de medianoche en la jornada de apertura
  Dado que "Cancha 3" abre de 18:00 a 01:00
  Y que hay una reserva a nombre de "Camilo Rojas" el viernes 11 de diciembre de 2026 de 00:00 a 01:00, hora de Colombia
  Cuando Hernán abre la agenda del día jueves 10 de diciembre
  Entonces ve "Cancha 3 · 00:00 · Camilo Rojas" al final de la jornada del jueves 10
  Y la agenda del día viernes 11 no muestra esa reserva

Escenario: Una reserva cancelada no ocupa el turno
  Dado que la reserva de "Camilo Rojas" de hoy a las 19:00 en "Cancha 1" fue cancelada
  Cuando Hernán abre la agenda del día
  Entonces el turno de las 19:00 en "Cancha 1" aparece como libre

Escenario: El link público no muestra datos personales
  Dado que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo Rojas", celular "3001234567"
  Cuando otro cliente abre el link público del complejo
  Entonces ve el turno de las 19:00 como "Ocupado"
  Y no ve el nombre "Camilo Rojas" ni el celular "3001234567"
```

## 3. Reglas de negocio
**Acceso y privacidad**
- **R1.** La agenda exige la sesión del dueño (HU-001a R6) y muestra solo las reservas del complejo de esa sesión. _(Historia, notas)_
- **R2.** Solo el dueño ve los datos personales de los clientes (nombre, celular, equipo). El link público nunca los muestra (HU-002 R8). _(Historia, notas)_

**Vista del día**
- **R3.** Por cancha, cada turno de la jornada aparece libre u ocupado. Los ocupados muestran el **nombre y apellido**, el celular, el equipo (si lo hay) y el origen. _(Historia, notas; apellido decidido con el usuario el 2026-12-07)_
- **R3a.** Los escenarios describen **qué datos** se ven, no un formato exacto de pantalla: la agenda los organiza en tarjetas con el estilo "cancha deportiva". (decidido con el usuario el 2026-12-07)
- **R3b.** El celular tiene dos botones: **"Llamar"** (abre el marcador) y **"WhatsApp"** (abre el chat con ese número). MiCancha no envía ningún mensaje (PRD §6). (decidido con el usuario el 2026-12-07)
- **R3c.** En la jornada de hoy, los turnos que ya empezaron se muestran **en gris**, también los ocupados, para que el dueño vea lo que ya se jugó. (decidido con el usuario el 2026-12-07)
- **R4.** El origen se muestra como "link" (la hizo el cliente, HU-002) o "manual" (la registró el dueño, HU-004). _(Historia, notas; dominio: Origen)_

**Vista de la semana**
- **R5.** Por defecto muestra los 7 días desde hoy, con los turnos ocupados por cancha. Se puede avanzar y retroceder de semana (por ejemplo, para ver reservas manuales a más de 7 días). Hacia atrás **no hay límite** (historial). _(Historia, notas; sin límite decidido con el usuario el 2026-12-07)_
- **R5a.** Tocar un día de la semana abre su vista del día. La vista del día tiene **"día anterior"**, **"día siguiente"** y un botón para volver a la semana. (decidido con el usuario el 2026-12-07)

**Jornadas y estados**
- **R6.** La agenda se organiza por jornadas: los turnos después de medianoche aparecen en el día en que abrió la cancha, sin partir la noche (HU-001b R12). _(Historia, notas)_
- **R6a.** "Hoy" en la agenda cambia a las **06:00**, no a medianoche, igual que en el link público (HU-002 R4a). (decidido con el usuario el 2026-12-07)
- **R6b.** Una cancha eliminada (borrado lógico, HU-001b R4) **aparece en los días pasados** con sus reservas, marcada "(eliminada)"; en hoy y en días futuros ya no aparece. (decidido con el usuario el 2026-12-07)
- **R7.** Las reservas canceladas (HU-005) no ocupan el turno. _(Historia, notas)_
- **R8.** Todas las horas son de Colombia (America/Bogota). _(ADR-0001)_

## 4. Contrato

**Ver la agenda del día**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| sesión del dueño | cookie | Sí | Vigente (R1) |
| jornada | fecha AAAA-MM-DD | No | Por defecto, hoy según R6a. Cualquier fecha, pasada o futura (R5, R5a) |

| Salida | Tipo | Descripción |
|---|---|---|
| canchas | lista | Por cancha (activa, o eliminada si la jornada es pasada, R6b): sus turnos de la jornada, cada uno libre u ocupado y marcado si ya pasó (R3c); los ocupados con nombre y apellido, celular con "Llamar" y "WhatsApp", equipo y origen (R3, R3b, R4) |

**Ver la agenda de la semana**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| sesión del dueño | cookie | Sí | Vigente (R1) |
| desde | fecha AAAA-MM-DD | No | Por defecto, hoy según R6a. Avanzar o retroceder suma o resta 7 días, sin límite hacia atrás (R5) |

| Salida | Tipo | Descripción |
|---|---|---|
| días | lista de 7 jornadas | Por cada jornada y cancha, los turnos ocupados con nombre y apellido del cliente (R3, R5); cada día enlaza a su vista del día (R5a) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Sin sesión | No hay sesión vigente | Se pide iniciar sesión (HU-001a R6), sin mensaje |

## 5. Fuera de alcance
- Registrar una reserva a mano (HU-004) y cancelarla (HU-005). La agenda solo las muestra.
- Enviar mensajes al cliente desde la agenda (PRD §6: no es una herramienta de mensajería).
- Exportar o imprimir la agenda.

## 6. Preguntas abiertas
- Ninguna. Las 8 preguntas de la primera versión se resolvieron con el usuario el 2026-12-07 (reglas R3, R3a, R3b, R3c, R5, R5a, R6a y R6b; 5 escenarios actualizados con el apellido).
