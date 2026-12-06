# Spec · HU-001a Iniciar sesión como dueño

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-001a/spec.md`.
> Fuentes: `docs/historias/HU-001a-iniciar-sesion.md` y `docs/prd.md`. Sale de dividir la spec de HU-001 (2026-12-06), sin cambiar reglas ni mensajes.

## 1. Contexto
El dueño entra con la única cuenta del complejo, con correo o celular y contraseña.
La sesión protege la parte privada (configuración, agenda, registro y cancelación), donde están los datos personales de los clientes.
Incluye vencimiento fijo a 14 días, bloqueo tras intentos fallidos y cierre de sesión.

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
```

## 3. Reglas de negocio
- **R1.** Hay una sola cuenta de dueño por complejo. Se inicia sesión con correo o celular colombiano (10 dígitos, empieza por 3) más contraseña. No hay roles.
- **R2.** La cuenta del piloto se crea por fuera, con el nombre del complejo. No hay autorregistro ni recuperación de contraseña.
- **R3.** La sesión dura 14 días contados desde el inicio de sesión, aunque se use todos los días. Al vencer, se pide iniciar sesión de nuevo con aviso.
- **R4.** El dueño puede cerrar sesión.
- **R5.** Tras 5 intentos fallidos seguidos, el inicio de sesión se bloquea 15 minutos, incluso con la contraseña correcta.
- **R6.** La parte privada (configuración, agenda, registro y cancelación de reservas) exige sesión iniciada. Sin sesión, se pide iniciar sesión sin aviso. El link de reservas es público.
- **R7.** Todas las horas son de Colombia (America/Bogota).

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

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Credenciales incorrectas | El identificador o la contraseña no coinciden con la cuenta | "Correo, celular o contraseña incorrectos" |
| Datos de inicio de sesión vacíos | Falta el identificador o la contraseña | "Escribe tu correo o celular y tu contraseña" |
| Bloqueo por intentos | Hubo 5 intentos fallidos seguidos y no han pasado 15 minutos desde el último | "Demasiados intentos. Intenta de nuevo en 15 minutos" |
| Sesión vencida | Pasaron 14 días desde el inicio de sesión | "Tu sesión venció. Inicia sesión de nuevo" |

Sin sesión, la parte privada no muestra datos y se pide iniciar sesión, sin mensaje (R6).

## 5. Fuera de alcance
- Autorregistro del dueño y recuperación de contraseña (PRD §6).
- Roles o varios usuarios por complejo.
- Configurar canchas (HU-001b), crear reservas (HU-002, HU-004), ver la agenda (HU-003) y cancelar (HU-005). Esta historia solo garantiza que esas pantallas exigen sesión (R6).

## 6. Preguntas abiertas
- Ninguna. Las preguntas de la spec original de HU-001 se resolvieron con el usuario el 2026-12-05.
