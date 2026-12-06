# HU-001 · Entrar como dueño y configurar canchas

**Como** dueño del complejo **quiero** entrar con mi cuenta y configurar mis canchas, su horario y la duración del turno **para** que los clientes vean en mi link los horarios reales que puedo alquilar y solo yo vea los datos de las reservas.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | ninguna |

## Notas
- Acceso: una sola cuenta de dueño por complejo, con correo o celular colombiano (10 dígitos, empieza por 3) más contraseña. No hay roles en el MVP.
- Para el piloto, la cuenta se crea por fuera, sin pantalla de registro, e incluye el nombre del complejo. El autorregistro y la recuperación de contraseña quedan fuera del MVP (ver §6 del PRD).
- El link público es fijo y se deriva del nombre del complejo (p. ej., termina en `/canchas-el-potrero`). No se edita en el MVP.
- La sesión dura 14 días contados desde el inicio de sesión, aunque se use todos los días. Después hay que volver a iniciar sesión.
- El dueño puede cerrar sesión.
- Tras 5 intentos fallidos seguidos de inicio de sesión, se bloquea el inicio de sesión durante 15 minutos.
- La parte privada (configuración, agenda, registro y cancelación de reservas) exige sesión iniciada. El link de reservas es público.
- Al configurar, el dueño ve el link público de su complejo para compartirlo.
- El dueño registra de 1 a 3 canchas, cada una con un nombre distinto. Puede renombrarlas. Solo puede eliminar una cancha si no tiene reservas futuras activas.
- **Por cancha:** horario de apertura (hora de inicio y de cierre) y duración del turno (60 o 90 minutos).
- Las horas de apertura y cierre van en punto o y media (:00 o :30).
- El horario puede cruzar la medianoche (p. ej., de 18:00 a 01:00). En ese caso el cierre es máximo a las 06:00. La apertura y el cierre no pueden ser iguales.
- **Jornada:** un horario que cruza la medianoche se agrupa en la jornada de su fecha de apertura. Si "Cancha 3" abre de 18:00 a 01:00, el turno de las 00:00 del viernes 11 pertenece a la jornada del jueves 10. La fecha y hora reales (America/Bogota) se usan para los solapamientos, los horarios y la regla de turno ya pasado.
- El horario es el mismo todos los días de la semana. Un horario distinto por día es un Could.
- Los turnos se generan seguidos desde la hora de apertura. Un turno que termina después del cierre no se ofrece.
- Cambiar la duración o el horario no tiene efecto retroactivo: las reservas ya creadas mantienen su horario y duración. La nueva configuración aplica solo a los turnos futuros que no se solapan con reservas activas.
- Si el complejo aún no tiene canchas, el link público muestra "Este complejo aún no tiene horarios disponibles".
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

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [ ] Pequeña · [x] Verificable
- Es grande: 25 escenarios entre acceso y configuración. Al estimarla se recomienda partirla en "iniciar sesión como dueño" (acceso, sesión, bloqueo, cierre de sesión) y "configurar canchas" (horario, turnos, canchas y link).
