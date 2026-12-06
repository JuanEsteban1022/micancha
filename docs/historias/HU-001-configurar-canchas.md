# HU-001 · Crear la cuenta del dueño y configurar canchas

**Como** dueño del complejo **quiero** crear mi cuenta y registrar mis canchas, el horario de apertura y la duración del turno **para** que los clientes vean los horarios reales que puedo alquilar y solo yo vea los datos de las reservas.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | ninguna |

## Notas
- Acceso: una sola cuenta de dueño por complejo, con correo o celular más contraseña. La sesión queda abierta en el navegador. No hay roles en el MVP.
- La parte privada (configuración, agenda, registro y cancelación de reservas) exige sesión iniciada. El link de reservas es público.
- El dueño registra de 1 a 3 canchas, cada una con un nombre.
- El horario de apertura tiene una hora de inicio y una de cierre.
- La duración del turno la elige el dueño: 60 o 90 minutos.
- Los turnos se generan seguidos desde la hora de apertura. Un turno que termina después del cierre no se ofrece.
- Cambiar la duración o el horario no tiene efecto retroactivo: las reservas ya creadas mantienen su horario y duración. La nueva configuración aplica solo a los turnos futuros que no se solapan con reservas activas.

## Criterios de aceptación

```gherkin
Escenario: Iniciar sesión como dueño
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando inicia sesión con su correo y su contraseña correcta
  Entonces entra a la configuración de su complejo
  Y la sesión sigue abierta al volver a abrir el navegador

Escenario: Contraseña incorrecta
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando intenta iniciar sesión con una contraseña incorrecta
  Entonces se rechaza con el mensaje "Correo, celular o contraseña incorrectos"

Escenario: Entrar a la parte privada sin sesión
  Dado que nadie ha iniciado sesión en el navegador
  Cuando alguien abre la agenda del complejo
  Entonces se le pide iniciar sesión
  Y no ve ninguna reserva


Escenario: Configurar turnos de 60 minutos
  Dado que Hernán registra "Cancha 1" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 60 minutos y guarda
  Entonces los turnos de "Cancha 1" son 16:00, 17:00, 18:00, 19:00, 20:00, 21:00 y 22:00

Escenario: Turno que no cabe antes del cierre
  Dado que Hernán registra "Cancha 2" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 90 minutos y guarda
  Entonces los turnos de "Cancha 2" son 16:00, 17:30, 19:00 y 20:30
  Y no se ofrece un turno a las 22:00 porque terminaría a las 23:30

Escenario: Cambiar la duración sin afectar reservas existentes
  Dado que "Cancha 1" tiene turnos de 60 minutos de 16:00 a 23:00
  Y que hay una reserva el jueves 10 de diciembre de 19:00 a 20:00 a nombre de "Camilo"
  Cuando Hernán cambia la duración del turno a 90 minutos y guarda
  Entonces la reserva de "Camilo" sigue de 19:00 a 20:00
  Y el jueves 10 de diciembre se ofrecen los turnos de 16:00, 17:30 y 20:30
  Y no se ofrece el turno de 19:00 porque se solapa con la reserva de "Camilo"

Escenario: Horario de cierre anterior a la apertura
  Dado que Hernán registra "Cancha 1"
  Cuando indica un horario de 23:00 a 16:00 y guarda
  Entonces se rechaza con el mensaje "La hora de cierre debe ser posterior a la hora de apertura"

Escenario: Más de 3 canchas
  Dado que Hernán ya registró "Cancha 1", "Cancha 2" y "Cancha 3"
  Cuando intenta registrar "Cancha 4"
  Entonces se rechaza con el mensaje "Puedes registrar máximo 3 canchas"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [ ] Pequeña · [x] Verificable
- Al sumar el acceso del dueño creció. Si al estimarla resulta grande, se parte en "crear cuenta e iniciar sesión" y "configurar canchas".
