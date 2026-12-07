# Spec · HU-001b Configurar canchas

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-001b/spec.md`.
> Fuentes: `docs/historias/HU-001b-configurar-canchas.md` y `docs/prd.md`. Sale de dividir la spec de HU-001 (2026-12-06), sin cambiar reglas ni mensajes.

## 1. Contexto
El dueño configura, por cancha, el horario de apertura y la duración del turno, y ve el link público de su complejo.
Así el link muestra los turnos reales que puede alquilar, agrupados por jornada aunque crucen la medianoche.
Es la base de HU-002 y HU-003: sin canchas configuradas no hay turnos que reservar ni agenda que mostrar.

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

```gherkin
Escenario: Ver el link público del complejo
  Dado que Hernán inició sesión y su complejo se llama "Canchas El Potrero"
  Cuando abre la configuración
  Entonces ve el link público de reservas de "Canchas El Potrero", que termina en "/canchas-el-potrero", listo para copiar

Escenario: Complejo sin canchas
  Dado que el complejo "Canchas El Potrero" aún no tiene canchas registradas
  Cuando un cliente abre el link público
  Entonces ve el mensaje "Este complejo aún no tiene horarios disponibles"

Escenario: Configurar turnos de 60 minutos
  Dado que Hernán registra "Cancha 1" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 60 minutos y guarda
  Entonces los turnos de "Cancha 1" son 16:00, 17:00, 18:00, 19:00, 20:00, 21:00 y 22:00, todos los días

Escenario: Turno que no cabe antes del cierre
  Dado que Hernán registra "Cancha 2" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 90 minutos y guarda
  Entonces los turnos de "Cancha 2" son 16:00, 17:30, 19:00 y 20:30
  Y no se ofrece un turno a las 22:00 porque terminaría a las 23:30

Escenario: Horario que cruza la medianoche
  Dado que Hernán registra "Cancha 3" con horario de 18:00 a 01:00
  Cuando elige una duración de turno de 60 minutos y guarda
  Entonces los turnos de "Cancha 3" son 18:00, 19:00, 20:00, 21:00, 22:00, 23:00 y 00:00

Escenario: Cada cancha con su propia configuración
  Dado que "Cancha 1" tiene turnos de 60 minutos y "Cancha 2" tiene turnos de 90 minutos
  Cuando un cliente abre el link público
  Entonces ve "Cancha 1" con turnos de 60 minutos y "Cancha 2" con turnos de 90 minutos

Escenario: Cambiar la duración sin afectar reservas existentes
  Dado que "Cancha 1" tiene turnos de 60 minutos de 16:00 a 23:00
  Y que hay una reserva el jueves 10 de diciembre de 19:00 a 20:00 a nombre de "Camilo"
  Cuando Hernán cambia la duración del turno de "Cancha 1" a 90 minutos y guarda
  Entonces la reserva de "Camilo" sigue de 19:00 a 20:00
  Y el jueves 10 de diciembre se ofrecen los turnos de 16:00, 17:30 y 20:30
  Y no se ofrece el turno de 19:00 porque se solapa con la reserva de "Camilo"

Escenario: Cierre después de las 06:00 cruzando la medianoche
  Dado que Hernán registra "Cancha 1"
  Cuando indica un horario de 23:00 a 16:00 y guarda
  Entonces se rechaza con el mensaje "Si cierras después de medianoche, la hora de cierre debe ser máximo las 06:00"

Escenario: Apertura igual al cierre
  Dado que Hernán registra "Cancha 1"
  Cuando indica un horario de 16:00 a 16:00 y guarda
  Entonces se rechaza con el mensaje "La hora de cierre debe ser distinta de la hora de apertura"

Escenario: Hora que no es en punto ni y media
  Dado que Hernán registra "Cancha 1"
  Cuando indica un horario de 16:15 a 23:00 y guarda
  Entonces se rechaza con el mensaje "Escribe la hora en punto o y media (por ejemplo, 16:00 o 16:30)"

Escenario: Duración de turno no permitida
  Dado que Hernán registra "Cancha 1" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 45 minutos y guarda
  Entonces se rechaza con el mensaje "La duración del turno debe ser de 60 o 90 minutos"

Escenario: Cancha sin nombre
  Dado que Hernán está registrando una cancha con horario de 16:00 a 23:00
  Cuando guarda sin escribir el nombre
  Entonces se rechaza con el mensaje "Escribe el nombre de la cancha"

Escenario: Nombre de cancha repetido
  Dado que Hernán ya registró "Cancha 1"
  Cuando intenta registrar otra cancha llamada "Cancha 1"
  Entonces se rechaza con el mensaje "Ya tienes una cancha con ese nombre"

Escenario: Más de 3 canchas
  Dado que Hernán ya registró "Cancha 1", "Cancha 2" y "Cancha 3"
  Cuando intenta registrar "Cancha 4"
  Entonces se rechaza con el mensaje "Puedes registrar máximo 3 canchas"

Escenario: Renombrar una cancha
  Dado que Hernán ya registró "Cancha 1"
  Cuando la renombra a "Cancha Sintética" y guarda
  Entonces el link público muestra "Cancha Sintética" en lugar de "Cancha 1"

Escenario: Eliminar una cancha sin reservas futuras
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 3" no tiene reservas desde hoy en adelante
  Cuando Hernán elimina "Cancha 3"
  Entonces "Cancha 3" ya no aparece en el link público

Escenario: Eliminar una cancha con reservas futuras
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 2" tiene una reserva el viernes 11 de diciembre a las 20:00 a nombre de "Andrés"
  Cuando Hernán intenta eliminar "Cancha 2"
  Entonces se rechaza con el mensaje "No puedes eliminar una cancha con reservas futuras. Cancélalas primero"
```

## 3. Reglas de negocio
**Complejo y link**
- **R1.** El link público es fijo, se deriva del nombre del complejo (p. ej., `/canchas-el-potrero`) y no se edita en el MVP. El dueño lo ve en la configuración, listo para copiar.
- **R2.** Si el complejo no tiene canchas, el link público muestra un mensaje de espera.
- **R2a.** En el link, los turnos que se solapan con reservas activas **no se ofrecen** (no se pueden reservar), pero se muestran como "Ocupado" (HU-002 R8, decidido con el usuario el 2026-12-07).

**Canchas**
- **R3.** Un complejo tiene de 1 a 3 canchas, cada una con un nombre obligatorio y distinto.
- **R4.** Una cancha se puede renombrar. Solo se puede eliminar si no tiene reservas futuras activas. La eliminación es un **borrado lógico** (decidido el 2026-12-07): la cancha deja de aparecer, pero conserva sus reservas pasadas para el historial y las métricas del piloto, y su nombre se puede volver a usar.

**Horario y turnos**
- **R5.** Cada cancha tiene su propia hora de apertura, hora de cierre y duración del turno, que es de 60 o 90 minutos.
- **R6.** Las horas de apertura y cierre van en punto o y media (:00 o :30).
- **R7.** La apertura y el cierre no pueden ser iguales. Si el cierre es anterior a la apertura, el horario cruza la medianoche y el cierre es máximo a las 06:00.
- **R8.** El horario es el mismo todos los días de la semana.
- **R9.** Los turnos se generan seguidos desde la hora de apertura. No se ofrece un turno que termine después del cierre.
- **R10.** Cambiar la duración o el horario no es retroactivo: las reservas existentes mantienen su horario y duración, y solo se ofrecen los turnos futuros que no se solapan con reservas activas.
- **R11.** Todas las horas son de Colombia (America/Bogota).
- **R12.** Un horario que cruza la medianoche se agrupa en la **jornada** de su fecha de apertura: con apertura de 18:00 a 01:00, el turno de las 00:00 del viernes 11 pertenece a la jornada del jueves 10. La fecha y hora reales se usan para los solapamientos, los horarios y la regla de turno ya pasado. HU-002 (ventana de 7 días) y HU-003 (agenda por día) cuentan por jornadas sin partir la noche.

**Acceso**
- **R13.** La configuración es parte privada y exige la sesión de HU-001a. Mientras HU-001a no exista, esta historia se construye y se prueba sin protección, solo en local.

## 4. Contrato

**Configurar cancha** (crear o editar)

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| nombre | texto | Sí | No vacío, distinto de las otras canchas, máximo 3 canchas (R3) |
| apertura | hora (HH:MM) | Sí | :00 o :30 (R6), distinta del cierre (R7) |
| cierre | hora (HH:MM) | Sí | :00 o :30 (R6). Si es anterior a la apertura, máximo 06:00 (R7) |
| duración del turno | entero (minutos) | Sí | 60 o 90 (R5) |

**Eliminar cancha**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| cancha | referencia a una cancha del complejo | Sí | Sin reservas futuras activas (R4) |

| Salida | Tipo | Descripción |
|---|---|---|
| turnos de la cancha | lista de (jornada, inicio, fin) | Turnos seguidos desde la apertura que terminan antes o justo al cierre, sin solapar reservas activas (R9, R10). Iguales todos los días (R8), agrupados por jornada (R12) |
| link público | URL | Link fijo del complejo, visible en la configuración (R1) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Nombre vacío | La cancha no tiene nombre | "Escribe el nombre de la cancha" |
| Nombre repetido | Ya existe otra cancha del complejo con ese nombre | "Ya tienes una cancha con ese nombre" |
| Límite de canchas | Se intenta registrar una cuarta cancha | "Puedes registrar máximo 3 canchas" |
| Hora no permitida | La apertura o el cierre no terminan en :00 o :30 | "Escribe la hora en punto o y media (por ejemplo, 16:00 o 16:30)" |
| Apertura igual al cierre | La apertura y el cierre son la misma hora | "La hora de cierre debe ser distinta de la hora de apertura" |
| Cierre muy tarde tras medianoche | El horario cruza la medianoche y el cierre es posterior a las 06:00 | "Si cierras después de medianoche, la hora de cierre debe ser máximo las 06:00" |
| Duración no permitida | La duración no es 60 ni 90 | "La duración del turno debe ser de 60 o 90 minutos" |
| Cancha con reservas futuras | Se intenta eliminar una cancha con reservas futuras activas | "No puedes eliminar una cancha con reservas futuras. Cancélalas primero" |
| Cancha que ya no existe | Se edita o elimina una cancha que otra pestaña eliminó o renombró (añadido tras la revisión del 2026-12-07; no es un escenario Gherkin) | "Esa cancha ya no existe. Recarga la página" |

Mensaje informativo (no es error): un complejo sin canchas muestra en el link público "Este complejo aún no tiene horarios disponibles" (R2).

## 5. Fuera de alcance
- Iniciar y cerrar sesión, bloqueo por intentos (HU-001a).
- Editar el nombre del complejo o el link público.
- Horario distinto por día de la semana (Could en PRD §5).
- Crear reservas (HU-002, HU-004), ver la agenda (HU-003) y cancelar (HU-005).

## 6. Preguntas abiertas
- Ninguna. Las preguntas de la spec original de HU-001 se resolvieron con el usuario el 2026-12-05.
- Pendiente anotado en `CONTEXT.md` (no bloquea los tests de dominio): la normalización del link a partir del nombre del complejo (tildes, caracteres especiales, nombres repetidos).
