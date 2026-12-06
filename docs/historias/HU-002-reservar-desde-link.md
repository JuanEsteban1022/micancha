# HU-002 · Reservar una hora libre desde el link

**Como** capitán de un equipo **quiero** ver los horarios libres en el link del complejo y reservar uno **para** asegurar la cancha sin esperar respuesta por WhatsApp.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001 |

## Notas
- El link es público y no pide crear cuenta.
- El cliente ve los turnos de hoy y de los próximos 7 días. No puede reservar turnos que ya empezaron ni más allá de 7 días.
- Datos obligatorios: nombre y celular colombiano (10 dígitos, empieza por 3). Nombre del equipo: opcional.
- Para reservar, el cliente acepta la autorización de tratamiento de datos personales (Ley 1581 de 2012). El aviso de privacidad está visible en el formulario.
- En el link, un turno ocupado se muestra como "Ocupado", sin el nombre ni el celular de quien reservó.
- **Regla crítica:** en una misma cancha no puede haber dos reservas activas que se solapen en el tiempo. Se garantiza en la base de datos, no solo en la pantalla. Se habla de solapamiento y no de "misma hora de inicio" porque, al cambiar la duración del turno (HU-001), pueden convivir reservas de 60 y de 90 minutos.
- La autorización de datos queda registrada con su fecha y hora.

## Criterios de aceptación

```gherkin
Escenario: Reservar un turno libre
  Dado que hoy es sábado 5 de diciembre de 2026 a las 10:00
  Y que "Cancha 1" tiene libre el turno del jueves 10 de diciembre a las 19:00
  Cuando Camilo reserva ese turno con nombre "Camilo", celular "3001234567", equipo "Los Pibes" y acepta la autorización de datos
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

Escenario: Reservar a más de 7 días
  Dado que hoy es sábado 5 de diciembre de 2026
  Cuando Camilo intenta reservar "Cancha 1" el domingo 13 de diciembre a las 19:00
  Entonces se rechaza con el mensaje "Solo puedes reservar hasta 7 días adelante"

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
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [ ] Pequeña · [x] Verificable
- Es la historia más grande, porque une ver la disponibilidad, reservar, el consentimiento de datos y la concurrencia. Si al estimarla resulta grande, se puede partir en "ver horarios libres" y "reservar un turno".
