# HU-001a · Iniciar sesión como dueño

**Como** dueño del complejo **quiero** entrar con mi cuenta y que la parte privada quede protegida **para** que solo yo vea los datos de las reservas.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | ninguna |

> Esta historia y HU-001b salieron de dividir la HU-001 original el 2026-12-06. Los escenarios se repartieron sin reescribirlos.

## Notas
- Acceso: una sola cuenta de dueño por complejo, con correo o celular colombiano (10 dígitos, empieza por 3) más contraseña. No hay roles en el MVP.
- Para el piloto, la cuenta se crea por fuera, sin pantalla de registro, e incluye el nombre del complejo. El autorregistro y la recuperación de contraseña quedan fuera del MVP (ver §6 del PRD).
- La sesión dura 14 días contados desde el inicio de sesión, aunque se use todos los días. Después hay que volver a iniciar sesión.
- El dueño puede cerrar sesión.
- Tras 5 intentos fallidos seguidos de inicio de sesión, se bloquea el inicio de sesión durante 15 minutos.
- La parte privada (configuración, agenda, registro y cancelación de reservas) exige sesión iniciada. El link de reservas es público.
- Todas las horas son de Colombia (America/Bogota).

## Criterios de aceptación

```gherkin
Escenario: Iniciar sesión como dueño
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando inicia sesión con su correo y su contraseña correcta
  Entonces entra a la configuración de su complejo
  Y la sesión sigue abierta si vuelve a abrir el navegador dentro de los 14 días siguientes

Escenario: Iniciar sesión con celular
  Dado que Hernán tiene una cuenta con el celular "3151234567"
  Cuando inicia sesión con su celular y su contraseña correcta
  Entonces entra a la configuración de su complejo

Escenario: Sesión vencida
  Dado que Hernán inició sesión el sábado 5 de diciembre de 2026 a las 10:00
  Y que usó la agenda todos los días hasta el viernes 18 de diciembre
  Cuando abre la agenda el sábado 19 de diciembre de 2026 a las 10:01
  Entonces se le pide iniciar sesión de nuevo
  Y ve el mensaje "Tu sesión venció. Inicia sesión de nuevo"

Escenario: Cerrar sesión
  Dado que Hernán inició sesión
  Cuando cierra sesión
  Y luego abre la agenda del complejo
  Entonces se le pide iniciar sesión
  Y no ve ninguna reserva

Escenario: Contraseña incorrecta
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando intenta iniciar sesión con una contraseña incorrecta
  Entonces se rechaza con el mensaje "Correo, celular o contraseña incorrectos"

Escenario: Datos de inicio de sesión vacíos
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando intenta iniciar sesión con su correo y sin contraseña
  Entonces se rechaza con el mensaje "Escribe tu correo o celular y tu contraseña"

Escenario: Bloqueo tras 5 intentos fallidos
  Dado que Hernán falló 5 veces seguidas al iniciar sesión, la última el sábado 5 de diciembre de 2026 a las 10:00
  Cuando intenta iniciar sesión con su contraseña correcta a las 10:05
  Entonces se rechaza con el mensaje "Demasiados intentos. Intenta de nuevo en 15 minutos"
  Y si lo intenta de nuevo con su contraseña correcta a las 10:16, entra a la configuración de su complejo

Escenario: Entrar a la parte privada sin sesión
  Dado que nadie ha iniciado sesión en el navegador
  Cuando alguien abre la agenda del complejo
  Entonces se le pide iniciar sesión
  Y no ve ninguna reserva
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
