# Spec · HU-001 Entrar como dueño y configurar canchas

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-001/spec.md`.
> Fuentes: `docs/historias/HU-001-configurar-canchas.md` y `docs/prd.md`.

## 1. Contexto
El dueño entra con su cuenta única y configura, por cancha, el horario de apertura y la duración del turno.
Así el link público muestra los turnos reales que puede alquilar, y solo él ve los datos de las reservas.
Es la base de HU-002 a HU-005: sin canchas configuradas no hay turnos que reservar, y sin sesión no hay parte privada.

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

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

## 3. Reglas de negocio
**Acceso**
- **R1.** Hay una sola cuenta de dueño por complejo. Se inicia sesión con correo o celular colombiano (10 dígitos, empieza por 3) más contraseña. No hay roles.
- **R2.** La cuenta del piloto se crea por fuera, con el nombre del complejo. No hay autorregistro ni recuperación de contraseña.
- **R3.** La sesión dura 14 días contados desde el inicio de sesión, aunque se use todos los días. Al vencer, se pide iniciar sesión de nuevo con aviso.
- **R4.** El dueño puede cerrar sesión.
- **R5.** Tras 5 intentos fallidos seguidos, el inicio de sesión se bloquea 15 minutos, incluso con la contraseña correcta.
- **R6.** La parte privada (configuración, agenda, registro y cancelación de reservas) exige sesión iniciada. Sin sesión, se pide iniciar sesión sin aviso. El link de reservas es público.

**Complejo y link**
- **R7.** El link público es fijo, se deriva del nombre del complejo (p. ej., `/canchas-el-potrero`) y no se edita en el MVP. El dueño lo ve en la configuración, listo para copiar.
- **R8.** Si el complejo no tiene canchas, el link público muestra un mensaje de espera.

**Canchas**
- **R9.** Un complejo tiene de 1 a 3 canchas, cada una con un nombre obligatorio y distinto.
- **R10.** Una cancha se puede renombrar. Solo se puede eliminar si no tiene reservas futuras activas.

**Horario y turnos**
- **R11.** Cada cancha tiene su propia hora de apertura, hora de cierre y duración del turno, que es de 60 o 90 minutos.
- **R12.** Las horas de apertura y cierre van en punto o y media (:00 o :30).
- **R13.** La apertura y el cierre no pueden ser iguales. Si el cierre es anterior a la apertura, el horario cruza la medianoche y el cierre es máximo a las 06:00.
- **R14.** El horario es el mismo todos los días de la semana.
- **R15.** Los turnos se generan seguidos desde la hora de apertura. No se ofrece un turno que termine después del cierre.
- **R16.** Cambiar la duración o el horario no es retroactivo: las reservas existentes mantienen su horario y duración, y solo se ofrecen los turnos futuros que no se solapan con reservas activas.
- **R17.** Todas las horas son de Colombia (America/Bogota).
- **R18.** Un horario que cruza la medianoche se agrupa en la **jornada** de su fecha de apertura: con apertura de 18:00 a 01:00, el turno de las 00:00 del viernes 11 pertenece a la jornada del jueves 10. La fecha y hora reales se usan para los solapamientos, los horarios y la regla de turno ya pasado. HU-002 (ventana de 7 días) y HU-003 (agenda por día) cuentan por jornadas sin partir la noche.

## 4. Contrato

**Iniciar sesión**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| identificador | texto | Sí | Correo, o celular de 10 dígitos que empieza por 3 (R1) |
| contraseña | texto | Sí | Debe coincidir con la de la cuenta |

| Salida | Tipo | Descripción |
|---|---|---|
| sesión | sesión del dueño | Da acceso a la parte privada. Vence a los 14 días del inicio de sesión (R3) |

**Cerrar sesión:** sin entradas. Termina la sesión actual (R4).

**Configurar cancha** (crear o editar)

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| nombre | texto | Sí | No vacío, distinto de las otras canchas, máximo 3 canchas (R9) |
| apertura | hora (HH:MM) | Sí | :00 o :30 (R12), distinta del cierre (R13) |
| cierre | hora (HH:MM) | Sí | :00 o :30 (R12). Si es anterior a la apertura, máximo 06:00 (R13) |
| duración del turno | entero (minutos) | Sí | 60 o 90 (R11) |

**Eliminar cancha**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| cancha | referencia a una cancha del complejo | Sí | Sin reservas futuras activas (R10) |

| Salida | Tipo | Descripción |
|---|---|---|
| turnos de la cancha | lista de (inicio, fin) | Turnos seguidos desde la apertura que terminan antes o justo al cierre, sin solapar reservas activas (R15, R16). Iguales todos los días (R14) |
| link público | URL | Link fijo del complejo, visible en la configuración (R7) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Credenciales incorrectas | El identificador o la contraseña no coinciden con la cuenta | "Correo, celular o contraseña incorrectos" |
| Datos de inicio de sesión vacíos | Falta el identificador o la contraseña | "Escribe tu correo o celular y tu contraseña" |
| Bloqueo por intentos | Hubo 5 intentos fallidos seguidos y no han pasado 15 minutos desde el último | "Demasiados intentos. Intenta de nuevo en 15 minutos" |
| Sesión vencida | Pasaron 14 días desde el inicio de sesión | "Tu sesión venció. Inicia sesión de nuevo" |
| Nombre vacío | La cancha no tiene nombre | "Escribe el nombre de la cancha" |
| Nombre repetido | Ya existe otra cancha del complejo con ese nombre | "Ya tienes una cancha con ese nombre" |
| Límite de canchas | Se intenta registrar una cuarta cancha | "Puedes registrar máximo 3 canchas" |
| Hora no permitida | La apertura o el cierre no terminan en :00 o :30 | "Escribe la hora en punto o y media (por ejemplo, 16:00 o 16:30)" |
| Apertura igual al cierre | La apertura y el cierre son la misma hora | "La hora de cierre debe ser distinta de la hora de apertura" |
| Cierre muy tarde tras medianoche | El horario cruza la medianoche y el cierre es posterior a las 06:00 | "Si cierras después de medianoche, la hora de cierre debe ser máximo las 06:00" |
| Duración no permitida | La duración no es 60 ni 90 | "La duración del turno debe ser de 60 o 90 minutos" |
| Cancha con reservas futuras | Se intenta eliminar una cancha con reservas futuras activas | "No puedes eliminar una cancha con reservas futuras. Cancélalas primero" |

Mensaje informativo (no es error): un complejo sin canchas muestra en el link público "Este complejo aún no tiene horarios disponibles" (R8).

Sin sesión, la parte privada no muestra datos y se pide iniciar sesión, sin mensaje (R6).

## 5. Fuera de alcance
- Autorregistro del dueño y recuperación de contraseña (PRD §6).
- Editar el nombre del complejo o el link público.
- Roles o varios usuarios por complejo.
- Horario distinto por día de la semana (Could en PRD §5).
- Crear reservas (HU-002, HU-004), ver la agenda (HU-003) y cancelar (HU-005). Esta historia solo garantiza que esas pantallas exigen sesión (R6).

## 6. Preguntas abiertas
Reglas que no salen del PRD ni de la historia. No se implementan hasta tener respuesta.

- Ninguna. Las 12 preguntas de la primera versión se resolvieron con el usuario el 2026-12-05.
