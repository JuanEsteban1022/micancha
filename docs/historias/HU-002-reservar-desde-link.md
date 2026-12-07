# HU-002 · Reservar una hora libre desde el link

**Como** capitán de un equipo **quiero** ver los horarios libres en el link del complejo y reservar uno **para** asegurar la cancha sin esperar respuesta por WhatsApp.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001b |

## Notas
- El link es público y no pide crear cuenta.
- El cliente ve y reserva turnos en una ventana de 7 días: hoy y los 6 días siguientes (si hoy es sábado 5, del sábado 5 al viernes 11). No puede reservar turnos que ya empezaron ni fuera de esa ventana.
- Todas las horas son de Colombia (America/Bogota). Para la spec: los tests usan un reloj fijo.
- La jornada de hoy cambia a las 06:00, no a medianoche: entre las 00:00 y las 06:00 sigue abierta la de la noche anterior (06:00 es el cierre máximo tras medianoche), así que sus turnos de madrugada que aún no empiezan se pueden reservar (decidido con el usuario el 2026-12-07).
- Nombre, apellido y equipo: máximo 40 caracteres cada uno (decidido con el usuario el 2026-12-07).
- La ventana de 7 días se cuenta por jornadas (HU-001b): los turnos después de medianoche cuentan en la jornada en que abrió la cancha, sin partir la noche. La regla de turno ya pasado usa la fecha y hora reales.
- Datos obligatorios: nombre, apellido (en dos campos) y celular colombiano (10 dígitos, empieza por 3). Nombre del equipo: opcional. El apellido evita reservas solo con un nombre común como "Juan" (decidido con el usuario el 2026-12-07).
- Para reservar, el cliente acepta la autorización de tratamiento de datos personales (Ley 1581 de 2012). El aviso de privacidad está visible en el formulario.
- En el link, un turno ocupado se muestra como "Ocupado", sin el nombre ni el celular de quien reservó, y no se puede tocar. En la jornada de hoy se ocultan los turnos que ya empezaron.
- El cliente elige el turno tocándolo; nunca escribe la hora.
- El celular se normaliza (se quitan espacios, guiones y +57) antes de validar.
- Responsable del tratamiento de datos: el dueño del complejo (MiCancha es encargado). Aviso de privacidad pendiente de revisión legal.
- Tras confirmar: mensaje, resumen, sugerencia de captura de pantalla y botón "Ver otros horarios".
- **Regla crítica:** en una misma cancha no puede haber dos reservas activas que se solapen en el tiempo. Se garantiza en la base de datos, no solo en la pantalla. Se habla de solapamiento y no de "misma hora de inicio" porque, al cambiar la duración del turno (HU-001b), pueden convivir reservas de 60 y de 90 minutos.
- La autorización de datos queda registrada con su fecha y hora.

## Criterios de aceptación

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

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [ ] Pequeña · [x] Verificable
- Es la historia más grande, porque une ver la disponibilidad, reservar, el consentimiento de datos y la concurrencia. Si al estimarla resulta grande, se puede partir en "ver horarios libres" y "reservar un turno".
