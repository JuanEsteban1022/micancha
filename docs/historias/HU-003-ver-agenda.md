# HU-003 · Ver la agenda del día y de la semana

**Como** dueño del complejo **quiero** ver en una sola agenda todas las reservas del día y de la semana **para** hacer el seguimiento sin revisar el chat ni el cuaderno.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001a, HU-001b |

## Notas
- Requiere sesión de dueño iniciada (HU-001a).
- Vista del día: por cancha, cada turno libre u ocupado. Los ocupados muestran el nombre y apellido, el celular y el equipo (si lo hay).
- Vista de la semana: por defecto, los 7 días desde hoy, con los turnos ocupados por cancha. El dueño puede avanzar y retroceder de semana para ver, por ejemplo, las reservas manuales a más de 7 días (HU-004).
- Las reservas pueden venir del link (HU-002) o haberlas registrado el dueño a mano (HU-004). En la agenda se ve el origen.
- Las reservas canceladas (HU-005) no ocupan el turno.
- La agenda se organiza por jornadas (HU-001b): los turnos después de medianoche aparecen en el día en que abrió la cancha, sin partir la noche.
- Solo el dueño ve los datos personales de los clientes.
- Decisiones del 2026-12-07: se muestra nombre y apellido; "hoy" cambia a las 06:00, como en el link; los turnos de hoy que ya pasaron se ven en gris; se puede retroceder de semana sin límite; tocar un día de la semana abre su vista del día, que tiene día anterior y siguiente; las canchas eliminadas aparecen con sus reservas en días pasados, marcadas "(eliminada)"; el celular tiene botones para llamar y abrir WhatsApp (no se envía nada); los escenarios describen qué datos se ven, no un formato exacto de pantalla.
- Tras la revisión de la spec (2026-12-07): los días pasados muestran solo la lista de reservas (con sus horas reales), no turnos libres; los escenarios fijan la hora y el horario de las canchas; se añadieron 3 escenarios (semana pasada, madrugada, cancha eliminada).

## Criterios de aceptación

```gherkin
Escenario: Ver la agenda del día
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" y "Cancha 2" abren de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo Rojas", celular "3001234567", equipo "Los Pibes", desde el link
  Y que "Cancha 2" tiene reservado hoy el turno de las 20:00 a nombre de "Andrés Gómez", celular "3109876543", registrado por el dueño
  Cuando Hernán abre la agenda del día
  Entonces ve "Cancha 1 · 19:00 · Camilo Rojas · 3001234567 · Los Pibes · link"
  Y ve "Cancha 2 · 20:00 · Andrés Gómez · 3109876543 · manual"
  Y los demás turnos aparecen como libres: 18:00, 20:00 y 21:00 en "Cancha 1"; 18:00, 19:00 y 21:00 en "Cancha 2"

Escenario: Ver la agenda de la semana
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que hay una reserva el jueves 10 de diciembre a las 19:00 en "Cancha 1"
  Cuando Hernán abre la agenda de la semana
  Entonces ve los días del sábado 5 al viernes 11 de diciembre
  Y el jueves 10 muestra ocupado el turno de las 19:00 en "Cancha 1"

Escenario: Ver una reserva de una semana posterior
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que Hernán registró a mano una reserva el domingo 20 de diciembre a las 18:00 en "Cancha 1" a nombre de "Andrés Gómez"
  Cuando Hernán abre la agenda de la semana y avanza dos semanas
  Entonces ve los días del sábado 19 al viernes 25 de diciembre
  Y el domingo 20 muestra ocupado el turno de las 18:00 en "Cancha 1" a nombre de "Andrés Gómez"

Escenario: Ver una semana pasada
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que hubo una reserva el martes 1 de diciembre a las 19:00 en "Cancha 1" a nombre de "Andrés Gómez"
  Cuando Hernán abre la agenda de la semana y retrocede una semana
  Entonces ve los días del sábado 28 de noviembre al viernes 4 de diciembre
  Y el martes 1 muestra la reserva de las 19:00 en "Cancha 1" a nombre de "Andrés Gómez"

Escenario: Turno de medianoche en la jornada de apertura
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 3" abre de 18:00 a 01:00 con turnos de 60 minutos
  Y que hay una reserva a nombre de "Camilo Rojas" el viernes 11 de diciembre de 2026 de 00:00 a 01:00, hora de Colombia
  Cuando Hernán abre la agenda del día jueves 10 de diciembre
  Entonces ve "Cancha 3 · 00:00 · Camilo Rojas" como el último turno de "Cancha 3" en la jornada del jueves 10
  Y la agenda del día viernes 11 no muestra esa reserva

Escenario: De madrugada, hoy sigue siendo la jornada anterior
  Dado que son las 00:30 del domingo 6 de diciembre de 2026
  Y que "Cancha 3" abre de 22:00 a 03:00 con turnos de 60 minutos
  Y que hay una reserva a nombre de "Camilo Rojas" el domingo 6 de diciembre de 2026 de 01:00 a 02:00, hora de Colombia
  Cuando Hernán abre la agenda del día
  Entonces ve la jornada del sábado 5 de diciembre
  Y ve "Cancha 3 · 01:00 · Camilo Rojas"

Escenario: Una reserva cancelada no ocupa el turno
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que la reserva de "Camilo Rojas" de hoy a las 19:00 en "Cancha 1" fue cancelada
  Cuando Hernán abre la agenda del día
  Entonces el turno de las 19:00 en "Cancha 1" aparece como libre

Escenario: Una cancha eliminada conserva sus reservas en días pasados
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 3" tuvo una reserva el jueves 3 de diciembre de 19:00 a 20:00 a nombre de "Camilo Rojas"
  Y que Hernán eliminó "Cancha 3" el viernes 4 de diciembre
  Cuando Hernán abre la agenda del día jueves 3 de diciembre
  Entonces ve "Cancha 3 (eliminada) · 19:00 · Camilo Rojas"
  Y la agenda de hoy no muestra "Cancha 3"

Escenario: El link público no muestra datos personales
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo Rojas", celular "3001234567"
  Cuando otro cliente abre el link público del complejo
  Entonces ve el turno de las 19:00 como "Ocupado"
  Y no ve el nombre "Camilo Rojas" ni el celular "3001234567"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
