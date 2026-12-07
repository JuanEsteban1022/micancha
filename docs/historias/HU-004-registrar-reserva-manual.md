# HU-004 · Registrar a mano una reserva

**Como** dueño del complejo **quiero** registrar en la agenda una reserva que me llegó por WhatsApp o por llamada **para** tener todas las reservas en un solo lugar y dejar el cuaderno.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001a, HU-001b |

## Notas
- Requiere sesión de dueño iniciada (HU-001a).
- Mismos datos que en el link: nombre, apellido y celular colombiano (10 dígitos, empieza por 3) obligatorios, y equipo opcional (apellido decidido con el usuario el 2026-12-07).
- El dueño registra tocando un turno libre en la agenda del día (HU-003) y vuelve a esa agenda con el mensaje de confirmación (decidido con el usuario el 2026-12-07).
- Casilla obligatoria: "El cliente autorizó el uso de sus datos por WhatsApp/teléfono" (Ley 1581 de 2012). Para la trazabilidad se registran la fecha, la hora y el usuario que crea la reserva.
- La reserva queda marcada con origen "manual".
- El límite de 7 días hacia adelante **no** aplica al dueño: puede registrar reservas más lejanas, por ejemplo las acordadas directamente con el cliente, **hasta 90 jornadas adelante** (decidido con el usuario el 2026-12-07). Las ve en la agenda avanzando de semana (HU-003).
- Igual que el cliente, el dueño no puede registrar un turno que ya empezó.
- Aplica la misma regla crítica que HU-002: en una misma cancha no puede haber dos reservas activas que se solapen, garantizado en la base de datos.
- La rapidez frente al cuaderno se observa en el piloto (ver §7 del PRD); no es un criterio de aceptación.

## Criterios de aceptación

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

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
