# HU-004 · Registrar a mano una reserva

**Como** dueño del complejo **quiero** registrar en la agenda una reserva que me llegó por WhatsApp o por llamada **para** tener todas las reservas en un solo lugar y dejar el cuaderno.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001a, HU-001b |

## Notas
- Requiere sesión de dueño iniciada (HU-001a).
- Mismos datos que en el link: nombre, apellido y celular colombiano (10 dígitos, empieza por 3) obligatorios, y equipo opcional. **Pendiente:** al escribir la spec de HU-004, actualizar los datos de sus escenarios (hoy usan solo "Andrés") con apellido (decidido con el usuario el 2026-12-07).
- Casilla obligatoria: "El cliente autorizó el uso de sus datos por WhatsApp/teléfono" (Ley 1581 de 2012). Para la trazabilidad se registran la fecha, la hora y el usuario que crea la reserva.
- La reserva queda marcada con origen "manual".
- El límite de 7 días hacia adelante **no** aplica al dueño: puede registrar reservas más lejanas, por ejemplo las acordadas directamente con el cliente. Las ve en la agenda avanzando de semana (HU-003).
- Igual que el cliente, el dueño no puede registrar un turno que ya empezó.
- Aplica la misma regla crítica que HU-002: en una misma cancha no puede haber dos reservas activas que se solapen, garantizado en la base de datos.
- La rapidez frente al cuaderno se observa en el piloto (ver §7 del PRD); no es un criterio de aceptación.

## Criterios de aceptación

```gherkin
Escenario: Registrar una reserva que llegó por WhatsApp
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán registra ese turno a nombre de "Andrés", celular "3109876543", y marca que el cliente autorizó el uso de sus datos
  Entonces ve el mensaje "Reserva registrada: Cancha 2, viernes 11 de diciembre, 20:00"
  Y el turno aparece como "Ocupado" en el link público
  Y la reserva guarda que la autorización la registró Hernán el sábado 5 de diciembre de 2026 con la hora del registro

Escenario: Reservar a más de 7 días
  Dado que hoy es sábado 5 de diciembre de 2026
  Y que "Cancha 1" tiene libre el turno del domingo 20 de diciembre a las 18:00
  Cuando Hernán registra ese turno a nombre de "Andrés", celular "3109876543", con la autorización marcada
  Entonces ve el mensaje "Reserva registrada: Cancha 1, domingo 20 de diciembre, 18:00"

Escenario: Sin marcar la autorización del cliente
  Dado que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán intenta registrarlo a nombre de "Andrés", celular "3109876543", sin marcar la autorización
  Entonces se rechaza con el mensaje "Confirma que el cliente autorizó el uso de sus datos"

Escenario: Turno ya reservado desde el link
  Dado que "Cancha 2" tiene reservado el turno del viernes 11 de diciembre a las 20:00 a nombre de "Camilo", desde el link
  Cuando Hernán intenta registrar ese mismo turno a nombre de "Andrés"
  Entonces se rechaza con el mensaje "Este horario ya está reservado por Camilo"

Escenario: El dueño y un cliente reservan el mismo turno al mismo tiempo
  Dado que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán lo registra a mano y Camilo lo reserva desde el link al mismo tiempo
  Entonces solo una de las dos reservas queda confirmada
  Y la otra se rechaza con el mensaje "Este horario ya está reservado"

Escenario: Registrar un turno que ya empezó
  Dado que hoy es sábado 5 de diciembre de 2026 a las 20:15
  Cuando Hernán intenta registrar "Cancha 2" hoy a las 20:00 a nombre de "Andrés", celular "3109876543", con la autorización marcada
  Entonces se rechaza con el mensaje "Este horario ya pasó"

Escenario: Falta el celular
  Dado que "Cancha 2" tiene libre el turno del viernes 11 de diciembre a las 20:00
  Cuando Hernán intenta registrarlo a nombre de "Andrés" sin celular
  Entonces se rechaza con el mensaje "Escribe un celular de 10 dígitos que empiece por 3"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
