# Spec · HU-002 Reservar una hora libre desde el link

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-002/spec.md`.
> Fuentes: `docs/historias/HU-002-reservar-desde-link.md`, `docs/prd.md`, `docs/dominio.md` y `specs/HU-001b/spec.md`.

## 1. Contexto
El cliente (capitán de un equipo) abre el link público del complejo, ve los turnos y reserva uno libre sin crear cuenta.
Es el flujo principal del MVP y el que ataca el problema: la doble reserva. La garantía de no solapamiento vive en la base de datos.
Se apoya en HU-001b (canchas, turnos, jornadas y link público) y en la restricción `Reserva_sin_solapamiento`.

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

```gherkin
Escenario: Reservar un turno libre
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" tiene libre el turno del jueves 10 de diciembre a las 19:00
  Cuando Camilo reserva ese turno con nombre "Camilo", apellido "Rojas", celular "3001234567", equipo "Los Pibes" y acepta la autorización de datos
  Entonces ve el mensaje "Reserva confirmada: Cancha 1, jueves 10 de diciembre, 19:00"
  Y el turno aparece como "Ocupado" para los demás clientes

Escenario: Turno ya reservado
  Dado que "Cancha 1" tiene reservado el turno del jueves 10 de diciembre a las 19:00 a nombre de "Andrés"
  Cuando Camilo intenta reservar ese mismo turno
  Entonces se rechaza con el mensaje "Este horario ya está reservado. Elige otro"

Escenario: Dos clientes reservan el mismo turno al mismo tiempo
  Dado que "Cancha 1" tiene libre el turno del jueves 10 de diciembre a las 19:00
  Cuando Camilo y Andrés confirman la reserva de ese turno al mismo tiempo
  Entonces solo una de las dos reservas queda confirmada
  Y la otra se rechaza con el mensaje "Este horario ya está reservado. Elige otro"

Escenario: Reservar el último día de la ventana
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 1" tiene libre el turno del viernes 11 de diciembre a las 19:00
  Cuando Camilo reserva ese turno con nombre "Camilo", apellido "Rojas", celular "3001234567" y acepta la autorización de datos
  Entonces ve el mensaje "Reserva confirmada: Cancha 1, viernes 11 de diciembre, 19:00"

Escenario: Turno de medianoche del último día de la ventana
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 3" abre de 18:00 a 01:00 y tiene libre el turno de las 00:00 de la jornada del viernes 11 de diciembre
  Cuando Camilo reserva ese turno con nombre "Camilo", apellido "Rojas", celular "3001234567" y acepta la autorización de datos
  Entonces ve el mensaje "Reserva confirmada: Cancha 3, viernes 11 de diciembre, 00:00"
  Y la reserva queda para el sábado 12 de diciembre de 2026 de 00:00 a 01:00, hora de Colombia

Escenario: Reservar fuera de la ventana de 7 días
  Dado que hoy es sábado 5 de diciembre de 2026
  Cuando Camilo intenta reservar "Cancha 1" el sábado 12 de diciembre a las 19:00
  Entonces se rechaza con el mensaje "Solo puedes reservar dentro de los próximos 7 días"

Escenario: Reservar un turno que ya empezó
  Dado que hoy es sábado 5 de diciembre de 2026 a las 19:20
  Cuando Camilo intenta reservar "Cancha 1" hoy a las 19:00
  Entonces se rechaza con el mensaje "Este horario ya pasó"

Escenario: Celular inválido
  Dado que "Cancha 1" tiene libre el turno del jueves 10 de diciembre a las 19:00
  Cuando Camilo intenta reservarlo con celular "12345"
  Entonces se rechaza con el mensaje "Escribe un celular de 10 dígitos que empiece por 3"

Escenario: Sin aceptar la autorización de datos
  Dado que "Cancha 1" tiene libre el turno del jueves 10 de diciembre a las 19:00
  Cuando Camilo completa sus datos pero no acepta la autorización de datos
  Entonces se rechaza con el mensaje "Debes aceptar la autorización de tratamiento de datos para reservar"

Escenario: Sin apellido
  Dado que "Cancha 1" tiene libre el turno del jueves 10 de diciembre a las 19:00
  Cuando Camilo intenta reservarlo con nombre "Camilo", sin apellido, y celular "3001234567"
  Entonces se rechaza con el mensaje "Escribe tu apellido"

Escenario: Turno de madrugada de la jornada que sigue abierta
  Dado que "Cancha 2" abre de 22:00 a 03:00
  Y que hoy es martes 8 de diciembre de 2026 a las 00:30
  Cuando Camilo reserva el turno de las 01:00 de la jornada del lunes 7 de diciembre con nombre "Camilo", apellido "Rojas", celular "3001234567" y acepta la autorización de datos
  Entonces ve el mensaje "Reserva confirmada: Cancha 2, lunes 7 de diciembre, 01:00"
```

## 3. Reglas de negocio
**Acceso y datos del cliente**
- **R1.** El link es público y no pide crear cuenta. _(Historia, notas; PRD §5)_
- **R2.** Datos obligatorios: nombre, **apellido** y celular colombiano de 10 dígitos que empieza por 3. El nombre del equipo es opcional. Nombre y apellido van en dos campos separados, para evitar reservas solo con un nombre común como "Juan". _(Historia, notas; apellido decidido con el usuario el 2026-12-07)_
- **R2b.** Nombre, apellido y equipo tienen **máximo 40 caracteres** cada uno (después de quitar los espacios del inicio y del final). Es una acción pública: sin tope se podrían guardar textos enormes. (decidido con el usuario el 2026-12-07)
- **R2a.** El celular se normaliza antes de validar: se quitan espacios, guiones y el prefijo +57. "300 123 4567", "300-123-4567" y "+57 3001234567" se guardan como "3001234567". (decidido con el usuario el 2026-12-07)
- **R3.** Para reservar, el cliente acepta la autorización de tratamiento de datos personales (Ley 1581 de 2012), con el aviso de privacidad visible en el formulario. La autorización queda registrada con su fecha y hora. _(Historia, notas; PRD §7)_
- **R3a.** El **responsable del tratamiento** es el dueño del complejo; MiCancha actúa como encargado. El texto del aviso es un **borrador pendiente de revisión legal** antes del piloto. (decidido con el usuario el 2026-12-07)

**Qué turnos se pueden reservar**
- **R4.** Ventana de 7 jornadas: hoy y los 6 días siguientes (si hoy es sábado 5, del sábado 5 al viernes 11). Se cuenta por jornadas, sin partir la noche: el turno de las 00:00 de la jornada del viernes 11 está dentro de la ventana aunque ocurra el sábado 12. _(Historia, notas; HU-001b R12)_
- **R4a.** La **jornada de hoy** cambia a las **06:00**, no a medianoche: entre las 00:00 y las 06:00 sigue vigente la jornada de la noche anterior, porque 06:00 es el cierre máximo tras medianoche (HU-001b R7). Así, a las 00:30 del martes 8 se puede reservar el turno de la 01:00 de la jornada del lunes 7. La ventana de 7 jornadas se cuenta desde la jornada vigente. (decidido con el usuario el 2026-12-07)
- **R5.** No se puede reservar un turno que ya empezó. Se decide con la fecha y hora reales en Colombia. _(Historia, notas)_
- **R6.** La reserva ocupa exactamente un turno de la cancha, con la duración del turno configurada en ese momento (60 o 90 minutos). _(HU-001b R5, R9; dominio: Turno)_
- **R6a.** El cliente elige el turno tocándolo en la lista; nunca escribe la hora. Aun así, el servidor valida que la hora enviada sea un turno de esa cancha y jornada: si alguien manipula la petición, se rechaza. (decidido con el usuario el 2026-12-07)

**Ocupación y privacidad**
- **R7.** En una misma cancha no puede haber dos reservas activas que se solapen. Lo garantiza la base de datos (`Reserva_sin_solapamiento`), también con peticiones simultáneas: de dos, solo una queda confirmada. _(Historia, regla crítica; PRD §7; ADR-0001)_
- **R8.** En el link, un turno ocupado se muestra como **"Ocupado"**, sin el nombre ni el celular de quien reservó, y no se puede tocar. _(Historia, notas; HU-003; decidido con el usuario el 2026-12-07: se muestra, no se oculta)_
- **R8a.** En la jornada de hoy se **ocultan** los turnos que ya empezaron. (decidido con el usuario el 2026-12-07)
- **R9.** La reserva queda con origen "link" y estado "activa". _(Dominio: Origen; PRD §4, métrica de adopción)_
- **R10.** Todas las horas son de Colombia (America/Bogota). Los tests usan un reloj fijo. _(Historia, notas; ADR-0001)_

**Después de confirmar**
- **R11.** El cliente ve el mensaje de confirmación, un resumen (cancha, día, hora y nombre), la sugerencia "Toma una captura de pantalla" y un botón "Ver otros horarios". No se envía ningún mensaje (PRD §6: no es herramienta de mensajería). (decidido con el usuario el 2026-12-07)

## 4. Contrato

**Reservar un turno**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| complejo | slug del link | Sí | Debe existir |
| cancha | referencia a una cancha activa del complejo | Sí | Debe existir |
| jornada | fecha AAAA-MM-DD | Sí | Dentro de la ventana de 7 jornadas (R4) |
| hora de inicio | hora HH:MM | Sí | Debe ser un turno de esa cancha en esa jornada (R6), que no haya empezado (R5) |
| nombre | texto | Sí | No vacío, sin espacios al inicio ni al final, máximo 40 caracteres (R2, R2b) |
| apellido | texto | Sí | No vacío, sin espacios al inicio ni al final, máximo 40 caracteres (R2, R2b) |
| celular | texto | Sí | Tras normalizar (R2a): 10 dígitos, empieza por 3 (R2). En la pantalla el campo solo admite números, máximo 10; al pegar "+57 300 123 4567" queda "3001234567" |
| equipo | texto | No | Máximo 40 caracteres (R2b) |
| autorización de datos | sí/no | Sí | Debe ser "sí" (R3) |

| Salida | Tipo | Descripción |
|---|---|---|
| reserva confirmada | reserva | Cancha, jornada, inicio y fin reales, origen "link", estado "activa", fecha y hora de la autorización (R3, R9) |
| mensaje | texto | "Reserva confirmada: {cancha}, {día de la semana} {día} de {mes}, {hora}" (p. ej., "Reserva confirmada: Cancha 1, jueves 10 de diciembre, 19:00"). Para un turno de medianoche, el día es el de la jornada |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Turno ocupado | El turno se solapa con una reserva activa, incluso si llegó al mismo tiempo (R7) | "Este horario ya está reservado. Elige otro" |
| Fuera de la ventana | La jornada no está entre hoy y los 6 días siguientes (R4) | "Solo puedes reservar dentro de los próximos 7 días" |
| Turno pasado | El turno ya empezó (R5) | "Este horario ya pasó" |
| Celular inválido | No tiene 10 dígitos o no empieza por 3 (R2) | "Escribe un celular de 10 dígitos que empiece por 3" |
| Sin autorización | No acepta la autorización de datos (R3) | "Debes aceptar la autorización de tratamiento de datos para reservar" |
| Nombre vacío | El nombre está vacío o solo tiene espacios (R2) (decidido con el usuario el 2026-12-07) | "Escribe tu nombre" |
| Apellido vacío | El apellido está vacío o solo tiene espacios (R2) | "Escribe tu apellido" |
| Nombre muy largo | Más de 40 caracteres (R2b) (decidido con el usuario el 2026-12-07) | "El nombre puede tener máximo 40 caracteres" |
| Apellido muy largo | Más de 40 caracteres (R2b) (decidido con el usuario el 2026-12-07) | "El apellido puede tener máximo 40 caracteres" |
| Equipo muy largo | Más de 40 caracteres (R2b) (decidido con el usuario el 2026-12-07) | "El equipo puede tener máximo 40 caracteres" |
| Complejo inexistente | El link no corresponde a ningún complejo (petición manipulada o complejo eliminado mientras el cliente reservaba). Añadido tras la revisión del 2026-12-07 | "Este complejo ya no existe" |
| Hora que no es un turno | La hora enviada no corresponde a un turno de esa cancha en esa jornada (R6a). Desde la pantalla no ocurre (decidido con el usuario el 2026-12-07) | "Ese horario no está disponible" |

## 5. Fuera de alcance
- Pagos o anticipos en línea, y registrar el abono (PRD §6; Should).
- Cancelación por el propio cliente (PRD §6). La cancelación es del dueño (HU-005).
- Confirmación por WhatsApp, SMS o correo (PRD §6: no es una herramienta de mensajería).
- Límite de reservas por celular contra reservas falsas (PRD §7: fuera del MVP; el dueño las cancela).
- Agenda del dueño (HU-003) y reserva manual (HU-004).

## 6. Preguntas abiertas
- Ninguna. Las 7 preguntas de la primera versión se resolvieron con el usuario el 2026-12-07 (reglas R2a, R3a, R6a, R8, R8a y R11, y dos mensajes nuevos en el contrato).
- Pendiente fuera de esta spec: el texto definitivo del aviso de privacidad necesita revisión legal antes del piloto (R3a).
