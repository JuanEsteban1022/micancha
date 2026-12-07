# HU-003 · Ver la agenda del día y de la semana

**Como** dueño del complejo **quiero** ver en una sola agenda todas las reservas del día y de la semana **para** hacer el seguimiento sin revisar el chat ni el cuaderno.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001a, HU-001b |

## Notas
- Requiere sesión de dueño iniciada (HU-001a).
- Vista del día: por cancha, cada turno libre u ocupado. Los ocupados muestran el nombre, el celular y el equipo (si lo hay).
- Vista de la semana: por defecto, los 7 días desde hoy, con los turnos ocupados por cancha. El dueño puede avanzar y retroceder de semana para ver, por ejemplo, las reservas manuales a más de 7 días (HU-004).
- Las reservas pueden venir del link (HU-002) o haberlas registrado el dueño a mano (HU-004). En la agenda se ve el origen.
- Las reservas canceladas (HU-005) no ocupan el turno.
- La agenda se organiza por jornadas (HU-001b): los turnos después de medianoche aparecen en el día en que abrió la cancha, sin partir la noche.
- Solo el dueño ve los datos personales de los clientes.
- Decisiones del 2026-12-07: se muestra nombre y apellido; "hoy" cambia a las 06:00, como en el link; los turnos de hoy que ya pasaron se ven en gris; se puede retroceder de semana sin límite; tocar un día de la semana abre su vista del día, que tiene día anterior y siguiente; las canchas eliminadas aparecen con sus reservas en días pasados, marcadas "(eliminada)"; el celular tiene botones para llamar y abrir WhatsApp (no se envía nada); los escenarios describen qué datos se ven, no un formato exacto de pantalla.

## Criterios de aceptación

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

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
