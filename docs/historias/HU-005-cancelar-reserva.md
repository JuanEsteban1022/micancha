# HU-005 · Cancelar una reserva

**Como** dueño del complejo **quiero** cancelar una reserva, anotando el motivo, cuando el cliente me lo pide o cuando es una reserva falsa, **para** liberar la hora y poder alquilarla de nuevo.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001a, HU-001b |

## Notas
- Requiere sesión de dueño iniciada (HU-001a).
- Solo el dueño cancela. El cliente lo pide por fuera (WhatsApp o llamada).
- El motivo es obligatorio y libre (p. ej., "Lluvia", "Falta de quórum", "Reserva falsa").
- Se puede cancelar en cualquier momento antes de que empiece el turno. No hay límite de anticipación.
- La reserva cancelada no se borra: queda con su motivo y el turno vuelve a estar libre.
- La política de devolución del abono la maneja el dueño por fuera (ver §6 del PRD).

## Criterios de aceptación

```gherkin
Escenario: Cancelar a pedido del cliente
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo"
  Cuando Hernán cancela esa reserva con el motivo "Lluvia"
  Entonces la reserva queda cancelada con el motivo "Lluvia"
  Y el turno de las 19:00 en "Cancha 1" vuelve a aparecer libre en el link público

Escenario: Cancelar una reserva falsa
  Dado que hoy es sábado 5 de diciembre de 2026 a las 11:00
  Y que "Cancha 2" tiene reservado hoy el turno de las 20:00 a nombre de "Pepito", celular "3000000000"
  Cuando Hernán cancela esa reserva con el motivo "Reserva falsa"
  Entonces la reserva queda cancelada con el motivo "Reserva falsa"
  Y el turno de las 20:00 en "Cancha 2" vuelve a aparecer libre en el link público

Escenario: Cancelar sin motivo
  Dado que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo"
  Cuando Hernán intenta cancelarla sin escribir un motivo
  Entonces se rechaza con el mensaje "Escribe el motivo de la cancelación"

Escenario: Cancelar un turno que ya empezó
  Dado que hoy es sábado 5 de diciembre de 2026 a las 19:10
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo"
  Cuando Hernán intenta cancelar esa reserva con el motivo "Falta de quórum"
  Entonces se rechaza con el mensaje "No se puede cancelar un turno que ya empezó"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
