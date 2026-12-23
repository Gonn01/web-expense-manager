# Casos de uso

Especificación de los casos de uso del sistema. Los requerimientos que cada uno realiza están en [requerimientos-funcionales.md](requerimientos-funcionales.md); los términos del dominio, en el glosario de [README.md](README.md).

- [Actores](#actores)
- [Diagrama general](#diagrama-general)
- [Catálogo](#catálogo)
- Especificaciones: [Autenticación, configuración y dashboard](#1-autenticación-configuración-y-dashboard) · [Entidades financieras](#2-entidades-financieras) · [Gastos](#3-gastos) · [Sesión de pago](#4-sesión-de-pago) · [Gastos compartidos](#5-gastos-compartidos)
- [Diagramas de comportamiento](#diagramas-de-comportamiento)

## Actores

| Actor | Tipo | Descripción |
| --- | --- | --- |
| **Visitante** | Primario | Persona sin sesión iniciada. Solo puede registrarse (también desde el link de una invitación), iniciar sesión, recuperar su contraseña, o leer los términos y condiciones, la política de privacidad y cómo eliminar la cuenta. |
| **Usuario** | Primario | Persona con sesión iniciada. Gestiona sus entidades, gastos, pagos y sesiones de pago. |
| **Contraparte** | Primario | Otro usuario de la plataforma vinculado a una entidad del Usuario. Aprueba o rechaza los gastos que le comparten y confirma o rechaza los pagos. Es un Usuario visto desde el otro lado de la relación. |
| **Firebase** | Sistema externo | Autentica la identidad de Google del visitante y confirma la del usuario que elimina su cuenta; guarda las contraseñas y borra la cuenta eliminada. |
| **Pusher** | Sistema externo | Entrega las notificaciones en tiempo real a los clientes (Channels) y las push a la app Android (Beams). |

## Diagrama general

![Diagrama general de casos de uso](diagramas/00_general.svg)

## Catálogo

| CU | Nombre | Actor principal | Diagrama |
| --- | --- | --- | --- |
| CU-01 | Registrarse | Visitante | [01](diagramas/01_autenticacion_configuracion.svg) |
| CU-02 | Iniciar sesión con email | Visitante | 01 |
| CU-03 | Iniciar sesión con Google | Visitante | 01 |
| CU-04 | Cerrar sesión | Usuario | 01 |
| CU-05 | Ver perfil | Usuario | 01 |
| CU-06 | Cambiar moneda preferida | Usuario | 01 |
| CU-07 | Registrar sueldo | Usuario | 01 |
| CU-08 | Consultar dashboard | Usuario | 01 |
| CU-09 | Listar y buscar entidades | Usuario | [02](diagramas/02_entidades.svg) |
| CU-10 | Crear entidad | Usuario | 02 |
| CU-11 | Renombrar entidad | Usuario | 02 |
| CU-12 | Eliminar entidad | Usuario | 02 |
| CU-13 | Marcar entidad como favorita | Usuario | 02 |
| CU-14 | Ver detalle de entidad | Usuario | 02 |
| CU-15 | Vincular / desvincular usuario | Usuario | 02 |
| CU-16 | Ver gastos eliminados | Usuario | 02 |
| CU-17 | Crear gasto | Usuario | [03](diagramas/03_gastos.svg) |
| CU-18 | Ver detalle de gasto | Usuario | 03 |
| CU-19 | Editar gasto | Usuario | 03 |
| CU-20 | Eliminar gasto | Usuario | 03 |
| CU-21 | Pagar o cobrar cuota | Usuario | 03 |
| CU-22 | Revertir un pago | Usuario | 03 |
| CU-23 | Postergar gasto | Usuario | 03 |
| CU-24 | Marcar gasto como favorito | Usuario | 03 |
| CU-25 | Gestionar categorías | Usuario | 03 |
| CU-26 | Iniciar sesión de pago | Usuario | [04](diagramas/04_hacer_cuentas.svg) |
| CU-27 | Marcar o desmarcar gastos | Usuario | 04 |
| CU-28 | Finalizar sesión de pago | Usuario | 04 |
| CU-29 | Descartar sesión | Usuario | 04 |
| CU-30 | Consultar historial de sesiones | Usuario | 04 |
| CU-31 | Compartir resumen por WhatsApp | Usuario | 04 |
| CU-32 | Ver compartidos | Usuario | [05](diagramas/05_compartidos.svg) |
| CU-33 | Aprobar gasto compartido | Contraparte | 05 |
| CU-34 | Rechazar gasto compartido | Contraparte | 05 |
| CU-35 | Reintentar gasto rechazado | Usuario | 05 |
| CU-36 | Confirmar pago compartido | Contraparte | 05 |
| CU-37 | Rechazar pago compartido | Contraparte | 05 |
| CU-38 | Recibir notificaciones en tiempo real | Usuario, Contraparte | 05 |
| CU-39 | Elegir tema | Usuario | 01 |
| CU-40 | Retirar pago compartido | Usuario | 05 |
| CU-41 | Pedir reversión de un pago compartido | Usuario | 05 |
| CU-42 | Responder reversión de un pago | Contraparte | 05 |
| CU-43 | Cancelar pedido de reversión | Usuario | 05 |
| CU-44 | Ver tutorial de bienvenida | Usuario | 01 |
| CU-45 | Descartar gasto rechazado | Usuario | 05 |
| CU-46 | Pedir y responder edición de un gasto compartido | Usuario, Contraparte | 05 |
| CU-47 | Elegir idioma | Usuario | 01 |
| CU-48 | Compartir gasto existente | Usuario, Contraparte | 05 |
| CU-49 | Definir o cambiar contraseña | Usuario | 01 |
| CU-50 | Verificar email | Visitante, Firebase | 01 |
| CU-51 | Recuperar contraseña | Visitante, Firebase | 01 |
| CU-52 | Consultar política de privacidad | Visitante, Usuario | 01 |
| CU-53 | Eliminar cuenta | Usuario, Firebase | 01 |
| CU-54 | Consultar cómo eliminar la cuenta | Visitante, Usuario | 01 |
| CU-55 | Consultar términos y condiciones | Visitante, Usuario | 01 |
| CU-56 | Pausar y reanudar gasto | Usuario, Contraparte | 03 |
| CU-57 | Retirar gasto compartido pendiente | Usuario, Contraparte | 05 |
| CU-58 | Ver recorrido guiado del dashboard | Usuario | 01 |
| CU-59 | Consultar plan | Usuario | 01 |
| CU-60 | Invitar a una persona sin cuenta | Usuario, Visitante | 02 |
| CU-61 | Ganar meses de plan pago por invitaciones | Usuario | 02 |

**Precondición común**: salvo CU-01, CU-02, CU-03, CU-50, CU-51, CU-52, CU-54 y CU-55, y el paso 6 de CU-60 (que hace la persona invitada), todos los casos de uso requieren que el actor tenga una sesión iniciada. No se repite en cada especificación.

---

## 1. Autenticación, configuración y dashboard

![Autenticación, configuración y dashboard](diagramas/01_autenticacion_configuracion.svg)

### CU-01 — Registrarse

- **Actores**: Visitante, Firebase
- **Requerimientos**: RF-AUT-01, RF-AUT-02, RF-AUT-10, RF-AUT-12, RF-AUT-16, RF-ENT-17
- **Precondición**: el visitante no tiene sesión iniciada.
- **Flujo principal**
    1. El visitante abre la pantalla de registro.
    2. Ingresa nombre, email y contraseña, marca la casilla «Acepto los términos y condiciones y la política de privacidad» y confirma.
    3. El sistema verifica que el email no esté registrado.
    4. El sistema crea la cuenta en Firebase, que guarda la contraseña, y Firebase manda un mail para verificar el email.
    5. El sistema lleva al visitante al inicio de sesión y le indica que abra el enlace del mail antes de entrar (CU-50).
- **Flujos alternativos**
    - 1a. *Registrarse desde una invitación* («extend»): el visitante abre el link de una invitación (`/invitacion/:token`, solo en la web). El sistema muestra quién lo invitó, avisa que va a quedar vinculado cuando inicie sesión y recibirá los gastos que le compartan desde ese momento, y deja precargado el email invitado, que el visitante puede cambiar. Si el link venció, fue cancelado o la entidad ya no existe, avisa que la invitación no está disponible y deja registrarse igual. Registrarse no vincula nada: la entidad se vincula cuando inicia sesión con ese email (CU-60).
    - 2a. El nombre tiene menos de 2 caracteres, el email no es válido o la contraseña tiene menos de 6 caracteres: el cliente muestra el error en el formulario y no envía nada.
    - 2b. El visitante no marcó la casilla: los botones de registrarse y de continuar con Google están deshabilitados. Puede abrir los términos y condiciones (CU-55) o la política de privacidad (CU-52) desde los enlaces de la casilla.
    - 2c. Con la casilla marcada, el visitante elige "Continuar con Google": sigue CU-03.
    - 3a. El email ya pertenece a una cuenta con contraseña: el sistema muestra el error en el formulario y no crea la cuenta.
    - 3b. El email pertenece a una cuenta que solo entra con Google: el sistema no le agrega la contraseña e indica entrar con Google y definirla en Configuración (CU-49).
    - 3c. Se superó el límite de registros desde esa IP: el sistema indica esperar y no crea la cuenta.
    - 4a. Firebase no está configurado en la API (entorno local o de pruebas): el sistema guarda la contraseña cifrada en la base, no manda mail y el visitante puede entrar directamente.
- **Postcondición**: existe una cuenta nueva con el email sin verificar. El visitante todavía no tiene sesión.

### CU-02 — Iniciar sesión con email

- **Actores**: Visitante, Firebase
- **Requerimientos**: RF-AUT-03, RF-AUT-06, RF-AUT-09, RF-AUT-10, RF-AUT-12, RF-AUT-15, RF-ENT-17
- **Flujo principal**
    1. El visitante ingresa email y contraseña.
    2. El sistema valida las credenciales contra Firebase y comprueba que el email esté verificado.
    3. El sistema emite un token de sesión y devuelve los datos del usuario. Si había invitaciones pendientes para ese email, vincula las entidades que lo invitaban (CU-60, 6).
    4. El cliente guarda el token (en la web, el navegador en una cookie `HttpOnly`) y los datos, y muestra el dashboard.
- **Flujos alternativos**
    - 2a. El email no existe, la contraseña no coincide o la cuenta se creó con Google y no tiene contraseña: el sistema muestra "email o contraseña incorrectos" en el formulario, sin distinguir el motivo.
    - 2b. Se superó el límite de intentos: el sistema indica esperar unos minutos y no inicia sesión, aunque la contraseña sea correcta.
    - 2c. El email no está verificado: el sistema no inicia sesión, indica abrir el enlace del mail y ofrece reenviarlo (CU-50).
    - 2d. La cuenta es anterior al uso de Firebase y su contraseña sigue en la base: si coincide, el sistema la pasa a Firebase con el email verificado, la borra de la base y continúa en 3.
    - 1b. El visitante no recuerda la contraseña: elige "¿Olvidaste tu contraseña?" (CU-51).
    - 1a. El visitante llegó a esta pantalla porque su sesión anterior venció: sobre el formulario se muestra el cartel "Tu sesión venció". Desaparece al iniciar sesión.
- **Postcondición**: el visitante pasa a ser Usuario con sesión iniciada.

### CU-03 — Iniciar sesión con Google

- **Actores**: Visitante, Firebase
- **Requerimientos**: RF-AUT-04, RF-AUT-05, RF-AUT-06, RF-AUT-10, RF-AUT-12, RF-AUT-16, RF-ENT-17
- **Flujo principal**
    1. El visitante elige "Continuar con Google". En el inicio de sesión, un aviso debajo del botón indica que entrar por primera vez crea la cuenta y acepta los términos y condiciones y la política de privacidad; en el registro, el botón requiere la casilla de CU-01.
    2. Firebase autentica al visitante y entrega un ID token, que el cliente envía a la API.
    3. La API verifica el token, toma de él la identidad, y encuentra la cuenta asociada a esa identidad de Google.
    4. El sistema emite el token y devuelve los datos del usuario, incluida su foto; el cliente los guarda y muestra el dashboard. Si había invitaciones pendientes para ese email, vincula las entidades que lo invitaban (CU-60, 6).
- **Flujos alternativos**
    - 1a. Firebase no está configurado en el cliente: "Continuar con Google" aparece deshabilitado y el visitante puede usar email y contraseña.
    - 2a. El visitante cancela o Firebase falla: no se inicia sesión.
    - 3a. *Vincular Google a cuenta existente* («extend»): no hay cuenta con esa identidad pero sí una con el mismo email. Si tiene contraseña, el sistema la pide una sola vez y, si coincide, la conserva. El sistema asocia la identidad de Google a la cuenta, completa el nombre y la foto si faltaban, y continúa en 4.
        - 3a.1. La contraseña no coincide: el sistema muestra el error y permite reintentar.
        - 3a.2. El visitante indica que no la recuerda y confirma: el sistema vincula la cuenta, elimina esa contraseña, invalida las sesiones anteriores y continúa en 4.
        - 3a.3. El visitante cancela: no se vincula ni se inicia sesión.
        - 3a.4. Se superó el límite de contraseñas incorrectas: el sistema indica esperar y no vincula.
    - 3b. No hay cuenta con esa identidad ni con ese email: el sistema crea una cuenta nueva sin contraseña, con los datos del token, y continúa en 4.
    - 3c. El token es inválido, o hay que crear o vincular una cuenta y Google no verificó el email: el sistema rechaza el ingreso.
- **Postcondición**: sesión iniciada. Nunca quedan dos cuentas con el mismo email.

### CU-04 — Cerrar sesión

- **Actor**: Usuario
- **Requerimientos**: RF-AUT-08, RF-AUT-11
- **Flujo principal**
    1. El usuario elige "Cerrar sesión".
    2. El sistema pide confirmación.
    3. El usuario confirma.
    4. El cliente elimina el token y los datos guardados y muestra el inicio de sesión. En la web, la API borra la cookie de sesión.
- **Flujos alternativos**
    - 3a. El usuario cancela: la sesión continúa.
    - 4a. En la web, la API no responde: se muestra el error y la sesión continúa.
    - 1a. *Cerrar todas las sesiones*: en Configuración, el usuario elige cerrar la sesión en todos sus dispositivos y confirma. La API invalida todos sus tokens y el cliente muestra el inicio de sesión. Los demás dispositivos vuelven al inicio de sesión en su próxima petición.
- **Postcondición**: no queda sesión en el dispositivo. Una sesión de pago abierta **no** se pierde (está guardada en el servidor).

### CU-05 — Ver perfil

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-01
- **Flujo principal**
    1. El usuario abre Configuración.
    2. El sistema muestra su foto, nombre y email, su moneda preferida y su sueldo.

### CU-49 — Definir o cambiar contraseña

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-07, RF-AUT-10, RF-AUT-12
- **Flujo principal**
    1. El usuario abre Configuración y el sistema indica si su cuenta ya tiene contraseña.
    2. Ingresa la contraseña nueva y la repite. Si ya tiene una, ingresa también la actual.
    3. El sistema valida los datos, guarda la contraseña en Firebase (cifrada en la base si Firebase no está configurado), invalida las sesiones anteriores y entrega un token nuevo al dispositivo actual.
- **Flujos alternativos**
    - 2a. Falta la contraseña actual, la nueva tiene menos de 6 caracteres o la repetición no coincide: el cliente muestra el error y no envía nada.
    - 3a. La contraseña actual no coincide: el sistema muestra el error y no cambia nada.
    - 3b. Se superó el límite de intentos: el sistema indica esperar y no cambia nada.
- **Postcondición**: la cuenta puede entrar con email y contraseña, y con Google si lo tiene vinculado.

### CU-50 — Verificar email

- **Actores**: Visitante, Firebase
- **Requerimientos**: RF-AUT-01, RF-AUT-03, RF-AUT-12, RF-AUT-13
- **Precondición**: el visitante se registró con email y contraseña y todavía no verificó el email.
- **Flujo principal**
    1. El visitante abre el enlace del mail que Firebase le mandó al registrarse.
    2. Firebase marca el email como verificado.
    3. El visitante inicia sesión (CU-02).
- **Flujos alternativos**
    - 1a. El visitante intenta iniciar sesión sin haber verificado: el sistema lo rechaza y muestra el aviso "Verificá tu email" con el botón "Reenviar mail".
        - 1a.1. El visitante elige reenviar: el sistema vuelve a validar el email y la contraseña del intento y Firebase manda otro mail.
        - 1a.2. El email ya estaba verificado: el sistema lo informa y no manda nada.
        - 1a.3. Se superó el límite de reenvíos: el sistema indica esperar.
    - 1b. Firebase no está configurado en la API: no hay verificación y el reenvío responde que no está disponible.
- **Postcondición**: el email queda verificado y la cuenta puede iniciar sesión con email y contraseña.

### CU-51 — Recuperar contraseña

- **Actores**: Visitante, Firebase
- **Requerimientos**: RF-AUT-07, RF-AUT-12, RF-AUT-14
- **Flujo principal**
    1. En el inicio de sesión, el visitante elige "¿Olvidaste tu contraseña?".
    2. Ingresa su email y confirma.
    3. El sistema pide a Firebase el mail de recuperación y muestra que, si hay una cuenta con ese email, va a llegar un mail.
    4. El visitante abre el enlace del mail y define una contraseña nueva en la página de Firebase.
    5. El visitante inicia sesión con la contraseña nueva (CU-02).
- **Flujos alternativos**
    - 2a. El email no tiene el formato válido: el cliente muestra el error y no envía nada.
    - 3a. No hay cuenta con ese email: el sistema responde lo mismo, sin revelarlo, y no llega ningún mail.
    - 3b. La cuenta todavía tenía la contraseña en la base o solo entraba con Google: el sistema la prepara en Firebase antes de mandar el mail; la contraseña anterior de la base deja de servir.
    - 3c. Se superó el límite de pedidos: el sistema indica esperar.
    - 3d. Firebase no está configurado en la API: el sistema indica que la recuperación no está disponible.
- **Postcondición**: la cuenta tiene una contraseña nueva, guardada en Firebase.

### CU-06 — Cambiar moneda preferida

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-02
- **Flujo principal**
    1. En Configuración, el usuario elige una de las 36 monedas soportadas.
    2. El sistema guarda la preferencia.
    3. El cliente actualiza los datos del usuario guardados en el dispositivo.
- **Flujos alternativos**
    - 2a. La moneda no es una de las admitidas: el sistema la rechaza.
- **Postcondición**: las equivalencias del dashboard se expresan en la nueva moneda.

### CU-07 — Registrar sueldo

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-03
- **Flujo principal**
    1. En Configuración, el usuario ingresa su sueldo y la moneda en la que lo cobra.
    2. El sistema valida que sea un número mayor o igual a cero y lo guarda.
- **Flujos alternativos**
    - 2a. El valor no es numérico o es negativo: el sistema lo rechaza.
- **Postcondición**: las métricas "porcentaje del sueldo" usan el nuevo valor, y el sueldo se suma al «Balance general» del dashboard y a los ingresos de las sesiones futuras en los gráficos del dashboard.

### CU-39 — Elegir tema

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-04
- **Flujo principal**
    1. En Configuración, el usuario elige Sistema, Claro u Oscuro.
    2. El cliente aplica el tema al instante y guarda la elección en el dispositivo.
- **Flujos alternativos**
    - 1a. El usuario elige Sistema: el cliente sigue el tema del dispositivo y lo vuelve a aplicar cada vez que este cambia.
- **Postcondición**: el cliente abre con el tema elegido en ese dispositivo; otros dispositivos de la misma cuenta conservan el suyo.

### CU-44 — Ver tutorial de bienvenida

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-05
- **Flujo principal**
    1. El usuario inicia sesión y entra a la app por primera vez en ese dispositivo.
    2. El cliente muestra el tutorial en el primer paso.
    3. El usuario avanza con Siguiente (o deslizando en la app, o con las flechas del teclado en la web) hasta el último paso y toca Finalizar.
    4. El cliente cierra el tutorial y guarda en el dispositivo que ese usuario ya lo vio.
- **Flujos alternativos**
    - 3a. El usuario toca Saltar (o Escape en la web, o atrás en la app): el tutorial se cierra y se da por visto.
    - 3b. El usuario toca Atrás o un punto del indicador: el cliente muestra ese paso.
    - 1a. El usuario toca "Ver tutorial de nuevo" en Configuración: el cliente muestra el tutorial desde el primer paso, aunque ya lo haya visto.
    - 4a. El usuario tocó Finalizar y todavía no vio el recorrido del dashboard en ese dispositivo: el cliente le pregunta si quiere un recorrido rápido; si toca Empezar, sigue en CU-58; si toca Saltar, lo da por visto.
- **Postcondición**: el tutorial no vuelve a abrirse solo para ese usuario en ese dispositivo.

### CU-47 — Elegir idioma

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-06
- **Flujo principal**
    1. En Configuración, el usuario elige Sistema, Español o English.
    2. El cliente guarda la elección en el dispositivo y aplica el idioma y el formato de fechas y montos. La app móvil lo hace al instante; la web recarga la página.
- **Flujos alternativos**
    - 1a. El usuario elige Sistema: el cliente usa el primer idioma soportado del navegador o del dispositivo y, si no hay ninguno, inglés.
- **Postcondición**: el cliente abre con el idioma elegido en ese dispositivo; otros dispositivos de la misma cuenta conservan el suyo.

### CU-52 — Consultar política de privacidad

- **Actor**: Visitante o Usuario
- **Requerimientos**: RF-CFG-08
- **Flujo principal**
    1. El actor elige "Política de privacidad" en el inicio de sesión, en el registro (también en la casilla de aceptación) o en los términos y condiciones, o "Ver política de privacidad" en Configuración.
    2. El cliente muestra la política en el idioma de la interfaz, con su fecha de última actualización.
    3. El actor vuelve a la pantalla anterior.
- **Flujos alternativos**
    - 1a. En la web, el actor abre directamente la dirección `/privacidad`: la página se muestra sin pedir sesión y "Volver" lleva al inicio de sesión.
    - 3a. El actor elige "Términos y condiciones" al final de la política: sigue CU-55.
    - 3b. En la web, el actor elige "Eliminar tu cuenta": sigue CU-54.
    - 3c. En la app, con una sesión iniciada, el actor elige "Eliminar tu cuenta en Configuración": el cliente cierra la política y abre Configuración, donde está la tarjeta "Eliminar cuenta" (CU-53). Sin sesión, la opción no aparece.
- **Postcondición**: no cambia ningún dato.

### CU-53 — Eliminar cuenta

- **Actores**: Usuario, Firebase
- **Requerimientos**: RF-CFG-09, RF-ENT-05, RF-ENT-17, RF-AUT-12
- **Flujo principal**
    1. El usuario abre Configuración y elige "Eliminar mi cuenta" en la tarjeta "Eliminar cuenta".
    2. El cliente explica que se borran para siempre sus entidades, gastos, pagos, categorías, sesiones de pago y notificaciones, y que las personas con las que compartió gastos conservan su copia.
    3. El usuario confirma su identidad: ingresa su contraseña o, si su cuenta solo entra con Google, vuelve a iniciar sesión con Google.
    4. El sistema verifica la identidad, elimina sus entidades activas cerrando los compartidos, desvincula los gastos y entidades de otras personas, borra todos sus datos (incluidas las invitaciones que envió, con los emails invitados) y su cuenta de Firebase, y deja sin efecto sus tokens y sus dispositivos de notificaciones push.
    5. El cliente cierra la sesión, vuelve al inicio de sesión e informa que la cuenta se eliminó.
- **Flujos alternativos**
    - 2a. El usuario cancela: no cambia nada.
    - 3a. La contraseña no coincide: el sistema muestra el error y no borra nada.
    - 3b. Se superó el límite de intentos: el sistema indica esperar y no borra nada.
    - 3c. El usuario cancela el inicio de sesión con Google: no se envía nada y el diálogo sigue abierto.
    - 3d. El inicio de sesión con Google es de otra cuenta o tiene más de 5 minutos: el sistema pide volver a iniciar sesión con Google y no borra nada.
    - 3e. En la web sin Firebase configurado, una cuenta que solo entra con Google no puede confirmar: el cliente lo indica y sugiere hacerlo desde la app.
    - 4a. Falla el borrado en Firebase o en la base: no se borra nada y el sistema muestra el error.
- **Postcondición**: el usuario y todos sus datos dejan de existir. Las personas vinculadas reciben el aviso `entidad.eliminada` y conservan sus copias, ya desvinculadas.

### CU-54 — Consultar cómo eliminar la cuenta

- **Actor**: Visitante o Usuario
- **Requerimientos**: RF-CFG-10
- **Flujo principal**
    1. El actor abre en la web la dirección `/eliminar-cuenta`, o elige "Eliminar tu cuenta" en la política de privacidad o en los términos y condiciones, o "Qué se borra y qué se conserva" en Configuración.
    2. El cliente muestra los pasos para eliminar la cuenta, qué hacer sin acceso, qué datos se eliminan y cuáles se conservan, en el idioma de la interfaz y con su fecha de última actualización.
    3. El actor vuelve a la pantalla anterior, o al inicio de sesión si abrió la dirección directamente.
- **Postcondición**: no cambia ningún dato.

### CU-55 — Consultar términos y condiciones

- **Actor**: Visitante o Usuario
- **Requerimientos**: RF-CFG-11, RF-AUT-16
- **Flujo principal**
    1. El actor elige "Términos y condiciones" en el inicio de sesión, en el registro (también en la casilla de aceptación) o en la política de privacidad, o "Ver términos y condiciones" en Configuración.
    2. El cliente muestra los términos en el idioma de la interfaz, con su fecha de última actualización.
    3. El actor vuelve a la pantalla anterior.
- **Flujos alternativos**
    - 1a. En la web, el actor abre directamente la dirección `/terminos`: la página se muestra sin pedir sesión y "Volver" lleva al inicio de sesión.
    - 3a. El actor elige "Política de privacidad" al final de los términos: sigue CU-52.
    - 3b. El actor elige la baja de la cuenta: sigue como en CU-52 (3b en la web, 3c en la app).
- **Postcondición**: no cambia ningún dato.

### CU-08 — Consultar dashboard

- **Actor**: Usuario
- **Requerimientos**: RF-DSH-01 a RF-DSH-08, RF-DSH-10, RF-PLN-04, RF-PLN-05
- **Flujo principal**
    1. El usuario abre el dashboard.
    2. El sistema obtiene las entidades con sus gastos activos y las ordena (favoritas primero, luego por gasto más reciente).
    3. El sistema calcula por moneda los totales de egreso, de ingreso y el balance, sin contar los gastos postergados.
    4. El sistema obtiene la cotización de las 35 monedas extranjeras soportadas.
    5. El sistema muestra los balances, los gastos agrupados por entidad y, si corresponde, cuántos gastos compartidos esperan respuesta en cada entidad. Esos gastos no cuentan en balances, totales ni contadores.
- **Flujos alternativos**
    - 5a. *Cambiar moneda de visualización* («extend»): el usuario elige una moneda; el sistema muestra solo los gastos y totales de esa moneda.
    - 5b. El usuario filtra por texto, por moneda, por tipo, por gasto fijo o por fecha de creación (desde / hasta): el sistema muestra solo los gastos que coinciden. Si la fecha inicial es posterior a la final, lo avisa y usa el rango entre las dos. No deja elegir fechas posteriores a hoy. Una entidad con gastos esperando respuesta sigue visible con cualquier filtro de moneda, tipo, frecuencia o fecha; con el filtro por texto, solo si coincide su nombre.
    - 5e. Una entidad solo tiene gastos esperando respuesta: el sistema la muestra con una tarjeta que lo indica, sin balance ni acciones de pago.
    - 5f. La otra persona aprueba o rechaza un gasto compartido mientras el dashboard está abierto: el sistema actualiza el contador y, si lo aprobó, pide solo esa entidad para mostrar el gasto nuevo, sin recargar el dashboard (CU-38).
    - 5c. El usuario abre los gráficos: el sistema muestra cuotas, montos y la distribución por categoría de los egresos de la próxima sesión de pago, con el porcentaje del sueldo que representan si el usuario lo cargó. Con un único selector, el usuario puede avanzar a las sesiones siguientes con cuotas pendientes o retroceder a las sesiones pasadas del historial de sesiones, que se cargan a medida que las pide y muestran solo los pagos y cobros confirmados; los tres gráficos se mueven con el selector, y tocar un punto de los gráficos de evolución elige esa sesión.
    - 5g. El usuario tiene el plan Gratis y abre los gráficos: el sistema muestra solo la distribución por categoría, con los gráficos de cuotas y de montos bloqueados, y el historial que recorre el selector llega solo hasta 3 meses atrás (RF-PLN-04, RF-PLN-05).
    - 5d. El usuario oculta o muestra la columna de balances: el cliente recuerda la preferencia (solo en la web).
    - 4a. No se pudo obtener la cotización: el dashboard se muestra sin equivalencias.
    - 2a. No tiene gastos activos: el sistema muestra un estado vacío que explica qué va a ver y un botón para crear un gasto (CU-17). Si tiene gastos pero ninguno coincide con los filtros, solo lo avisa.

### CU-59 — Consultar plan

- **Actor**: Usuario
- **Requerimientos**: RF-PLN-01, RF-PLN-03, RF-PLN-06, RF-PLN-07
- **Flujo principal**
    1. El usuario abre Configuración.
    2. El sistema pide el plan del usuario y muestra la tarjeta «Tu plan»: el plan actual, el uso de cada límite sobre su máximo (entidades, gastos activos y categorías propias), los meses de historial, los gráficos disponibles y si tiene notificaciones.
- **Flujos alternativos**
    - 2a. El usuario tiene el plan Pago: cada límite figura como «Ilimitado», el historial como «Todo» y las notificaciones como «Sí».
    - 2b. El usuario tiene el plan Gratis: la tarjeta explica que para pasar a Pago hay que transferir el pago y avisarle al equipo, que lo activa en la cuenta, y muestra el alias para transferir con un botón «Copiar alias», que lo copia al portapapeles.
    - 2c. No se pudo obtener el plan: la tarjeta usa el plan que llegó al iniciar sesión, sin el uso actual.
    - 2d. *Premio por invitaciones*: la tarjeta muestra cuántos invitados lleva para el próximo mes gratis (CU-61); si tiene un premio vigente, el plan figura como «Pago (por invitaciones)» con la fecha hasta la que dura, y si ganó meses estando en Pago, cuántos tiene guardados.
- **Postcondición**: ninguna; es una consulta.

---

## 2. Entidades financieras

![Entidades financieras](diagramas/02_entidades.svg)

### CU-09 — Listar y buscar entidades

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-01, RF-ENT-13, RF-ENT-17
- **Flujo principal**
    1. El usuario abre Entidades.
    2. El sistema trae sus entidades en una sola consulta (activas y eliminadas) y muestra las activas con la cantidad de gastos, los pendientes y a quién está vinculada cada una o, si tiene una invitación pendiente, «Invitación pendiente» (las acciones de CU-60 están en el detalle).
    3. El usuario escribe en el buscador; el sistema filtra por nombre.
- **Flujos alternativos**
    - 2a. No tiene entidades: el sistema muestra un estado vacío que explica qué es una entidad, con un botón para crear la primera.
    - 3a. Ninguna entidad coincide con la búsqueda: el sistema lo avisa con el texto buscado.
    - 2b. El usuario alterna entre vista de lista y de grilla (solo en la web).
    - 2c. El usuario elige "Ver eliminadas": el sistema muestra las entidades eliminadas ya traídas en el paso 2, sin otra consulta. Al elegir restaurar una y confirmar, el sistema la reactiva, lo registra en su historial y la entidad vuelve al listado de activas, sin vínculo, aunque ahora haya otra entidad vinculada a esa persona. Si hay una activa con el mismo nombre, no la restaura y lo informa (`ENTITY_ALREADY_EXISTS`).

### CU-10 — Crear entidad

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-02, RF-ENT-03, RF-ENT-16, RF-ENT-17, RF-GAS-03, RF-PLN-02
- **Flujo principal**
    1. El usuario elige "Nueva entidad" (desde Entidades, o desde el formulario de un gasto).
    2. Ingresa el nombre y, opcionalmente, el email de un usuario a vincular.
    3. El sistema verifica que no tenga otra entidad con ese nombre.
    4. Si se indicó un email, el sistema verifica que se pueda vincular con las reglas de CU-15.
    5. En una sola operación, el sistema crea la entidad, registra su creación en el historial y, si se indicó un email, la vincula (CU-15).
- **Flujos alternativos**
    - 3a. Ya existe una entidad con ese nombre: el sistema lo informa y no la crea.
    - 3b. El usuario tiene el plan Gratis y ya tiene 10 entidades activas: el sistema lo informa (`PLAN_ENTITY_LIMIT`, RF-PLN-02) y no crea nada. Las personas vinculadas no tienen límite.
    - 4a. *Invitar a una persona sin cuenta* («extend»): no hay usuario con ese email. El sistema no crea nada y pregunta si quiere invitar a esa persona. El usuario elige:
        - **Invitar**: el sistema crea la entidad (pasos 3 y 5, sin vínculo) con una invitación pendiente para ese email y el cliente abre el diálogo para compartir el link (CU-60).
        - **Crear sin vincular**: el sistema crea la entidad sin vínculo ni invitación (pasos 3 y 5).
        - **Cancelar**: no se crea nada y el formulario sigue abierto, con los datos cargados.
    - 4b. El vínculo no se puede hacer por otro motivo (es la propia cuenta o ya hay otra entidad vinculada a ese usuario) o falla cualquier paso: el sistema no crea nada y explica el motivo sin cerrar el formulario. El usuario elige:
        - **Usar otro email**: corrige el email y vuelve al paso 3.
        - **Crear sin vincular**: el sistema crea la entidad sin email (pasos 3 y 5).
        - Si cierra el formulario sin elegir, no se crea nada.
    - 4c. El email no tiene formato válido: el sistema no crea nada, no pregunta si invitar y avisa «Ingresá un email válido» en el campo.
- **Postcondición**: la entidad existe y está disponible para asignarle gastos; si se pidió un vínculo, quedó vinculada, quedó con una invitación pendiente (si el usuario eligió invitar), quedó sin vínculo (si eligió crear sin vincular) o no se creó.

### CU-11 — Renombrar entidad

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-04
- **Precondición**: la entidad pertenece al usuario.
- **Flujo principal**
    1. En el detalle de la entidad, el usuario elige editar e ingresa el nuevo nombre.
    2. El sistema verifica que ninguna otra entidad suya tenga ese nombre.
    3. El sistema guarda el nombre y registra en el historial el nombre anterior y el nuevo.
- **Flujos alternativos**
    - 2a. El nombre ya está en uso: el sistema lo informa y no cambia nada.

### CU-12 — Eliminar entidad

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-05, RF-ENT-17
- **Precondición**: la entidad pertenece al usuario.
- **Flujo principal**
    1. En el detalle de la entidad, el usuario elige "Eliminar entidad".
    2. El sistema pide confirmación y avisa que también se eliminan sus gastos y, si la entidad está vinculada, que se desvincula, que los compartidos dejan de estar vinculados con los de la otra persona y que, si la restaura, vuelven como gastos individuales.
    3. El usuario confirma; el sistema da de baja la entidad y sus gastos, la desvincula y lo registra en su historial, cancela su invitación pendiente si tenía una (el link deja de funcionar), cierra los compartidos con las reglas de CU-20 y los quita de la sesión de pago abierta. Registra la eliminación en el historial de la entidad y envía a la persona vinculada un solo aviso que le pregunta si quiere eliminar también su entidad vinculada, con sus gastos (CU-38).
    4. El sistema vuelve al listado de entidades.
- **Postcondición**: la entidad y sus gastos dejan de mostrarse. Los datos se conservan; al restaurar la entidad vuelve sin vínculo, con la restauración registrada en su historial y con todos los gastos que se eliminaron con ella. Los que fueron compartidos vuelven como gastos individuales: activos, sin relación con el de la otra persona, cuyo gasto también pasa a ser individual.

### CU-13 — Marcar entidad como favorita

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-06, RF-DSH-10
- **Flujo principal**
    1. El usuario toca la estrella de una entidad.
    2. El cliente envía el cambio al sistema y lo refleja cuando este responde.
- **Flujos alternativos**
    - 2a. El sistema rechaza el cambio: el cliente muestra el error y el estado no cambia.
- **Postcondición**: la entidad favorita aparece primero y se muestra en el dashboard aunque no tenga gastos activos.

### CU-14 — Ver detalle de entidad

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-07, RF-ENT-08, RF-ENT-14, RF-ENT-15, RF-ENT-17, RF-CMP-20, RF-PLN-05
- **Precondición**: la entidad pertenece al usuario.
- **Flujo principal**
    1. El usuario abre una entidad.
    2. El sistema muestra sus totales, a quién está vinculada (o, si tiene una invitación pendiente, el email invitado y su vencimiento, con las acciones de CU-60) y sus gastos separados en activos, finalizados, pendientes de aprobación, pausados y eliminados. Carga a la vez la primera página de cada pestaña.
    3. El usuario abre el historial; el sistema muestra la primera página de movimientos de la entidad.
- **Flujos alternativos**
    - 2f. *Cargar más* («extend»): hay más gastos en la pestaña o más movimientos en el historial; el usuario elige «Cargar más» y el sistema agrega al final la página siguiente solo de esa pestaña (o del historial), sin repetir ni saltear elementos.
    - 3a. *Filtrar por rango de fechas* («extend»): el usuario indica desde y hasta (hasta el día de hoy como máximo); el sistema busca en todo el historial y muestra la primera página de los movimientos de ese período.
    - 2a. El usuario copia el resumen de la entidad (CU-31), agrega un gasto (CU-17) o paga una cuota (CU-21, siempre directo).
    - 2e. El usuario busca gastos por nombre o los filtra por moneda, tipo, gasto fijo o fecha de creación: el sistema busca en todos los gastos de la entidad (no solo en los cargados), muestra en las pestañas de activos, finalizados, pendientes, pausados y eliminados solo los gastos que coinciden, de a una página, indica en cada pestaña cuántos coinciden y el total, y avisa si en la pestaña abierta no coincide ninguno. El usuario puede limpiar búsqueda y filtros de una vez. Los totales no cambian.
    - 2b. El usuario carga, cambia o quita el alias de Mercado Pago: el sistema valida el formato, lo guarda y registra el cambio en el historial. Si el formato es inválido, lo informa y no cambia nada.
    - 2d. La persona vinculada envió gastos pendientes: el usuario los aprueba (CU-33) o rechaza (CU-34) desde la pestaña Pendientes.
    - 2c. Con un alias cargado, el usuario elige **Transferir**: el sistema copia el alias y abre Mercado Pago, donde el usuario completa la transferencia. Si no puede copiarlo, lo informa y no abre Mercado Pago en la web. En la app, si no puede abrir Mercado Pago, avisa que el alias quedó copiado. La transferencia no registra un pago.
    - 2g. El usuario abre los gráficos de la entidad: el sistema los muestra como en CU-08 (5c), y con el plan Gratis solo la distribución por categoría (RF-PLN-05).
    - 1a. La entidad no existe o no es suya: el sistema informa que no la encuentra.

### CU-15 — Vincular / desvincular usuario

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-09, RF-ENT-10, RF-ENT-03, RF-ENT-17, RF-NOT-06
- **Precondición**: la entidad pertenece al usuario.
- **Flujo principal (vincular)**
    1. En el detalle de la entidad, el usuario elige "Vincular" e ingresa el email de la contraparte.
    2. El sistema verifica que el email sea de un usuario registrado, que no sea el propio y que ese usuario no esté ya vinculado a otra de sus entidades.
    3. El sistema vincula la entidad, cancela su invitación pendiente si tenía una y lo registra en el historial indicando con quién.
- **Flujo principal (desvincular)**
    1. El usuario elige "Desvincular".
    2. El sistema advierte y pide confirmación.
    3. El usuario confirma; el sistema quita el vínculo y lo registra en el historial.
- **Flujos alternativos**
    - 2a. *Invitar a una persona sin cuenta* («extend»): no hay usuario con ese email. El sistema no vincula y pregunta si quiere invitar a esa persona, con **Invitar** o **Cancelar** (no se ofrece crear sin vincular, porque la entidad ya existe). Con **Invitar**, la entidad queda con una invitación pendiente para ese email y el cliente abre el diálogo para compartir el link (CU-60).
    - 2b. El email es el del propio usuario: el sistema lo impide.
    - 2c. Ese usuario ya está vinculado a otra entidad: el sistema informa a cuál.
    - 2d. El usuario tiene el plan Gratis: vincula igual, porque ningún plan limita las personas vinculadas.
    - 2e. El email no tiene formato válido: el sistema no vincula, no pregunta si invitar y avisa «Ingresá un email válido».
- **Postcondición**: con la entidad vinculada, los gastos que se creen en ella serán compartidos (CU-17). Desvincular no modifica los gastos ya compartidos.

### CU-16 — Ver gastos eliminados

- **Actor**: Usuario
- **Requerimientos**: RF-ENT-11, RF-ENT-15, RF-GAS-10
- **Precondición**: la entidad pertenece al usuario.
- **Flujo principal**
    1. En el detalle de la entidad, el usuario abre "Eliminados".
    2. El sistema muestra la primera página de gastos dados de baja de esa entidad, del más reciente al más antiguo; «Cargar más» trae la siguiente.
- **Flujos alternativos**
    - 2a. *Restaurar gasto eliminado* («extend»): el usuario elige restaurar uno; el sistema lo vuelve a activar, lo registra en el historial de la entidad y el gasto reaparece entre los activos o finalizados. Si estaba postergado, vuelve sin postergar: la confirmación lo avisa y el fin de la postergación queda en los dos historiales.
    - 2b. El gasto es o fue compartido: se muestra sin la opción de restaurar y el sistema rechaza el intento (`SHARED_EXPENSE_NOT_RESTORABLE`).
    - 2c. El usuario busca o filtra los eliminados con la búsqueda y los filtros del detalle (CU-14, 2e): el sistema muestra solo los que coinciden.

### CU-60 — Invitar a una persona sin cuenta

- **Actores**: Usuario; Visitante (la persona invitada)
- **Requerimientos**: RF-ENT-17, RF-ENT-03, RF-ENT-09, RF-NOT-01
- **Precondición**: la entidad pertenece al usuario y no está vinculada. Se llega desde CU-10 (4a) o desde CU-15 (2a), con un email que no corresponde a ningún usuario.
- **Flujo principal**
    1. El usuario elige **Invitar**. El diálogo avisa «Invitá solo a personas que conozcas. Usamos su email solo para vincular la entidad.».
    2. El sistema verifica que el email no sea de un usuario registrado, que el usuario no tenga otra invitación pendiente a ese email en otra entidad, el límite del plan y el de 20 invitaciones por día.
    3. El sistema guarda la invitación pendiente de la entidad, con vencimiento a los 90 días, elimina las invitaciones canceladas y vencidas, y devuelve el link.
    4. El cliente abre el diálogo para compartir el link: en la web, **Enviar por WhatsApp** o **Copiar link**; en la app, el menú de compartir del sistema o **Copiar link**. El usuario lo manda por donde quiera; el sistema no envía mails.
    5. La entidad muestra «Invitación pendiente» en el listado (CU-09), y en el detalle (CU-14) el email invitado y el vencimiento, con **Reenviar**, **Cambiar email** y **Cancelar invitación**.
    6. La persona invitada se registra (CU-01, 1a, o CU-03) e inicia sesión con ese email (CU-02 o CU-03). El sistema vincula la entidad como en CU-15, con el mismo historial; la persona recibe el aviso de entidad vinculada y el usuario el aviso `invitacion.aceptada` (CU-38). Los gastos cargados en la entidad mientras la invitación estaba pendiente siguen siendo individuales; los que se creen desde ahí nacen pendientes de aprobación de la persona (CU-17). Si con esa aceptación el usuario llega a 3, 6, 9… invitaciones efectivas, gana meses de plan Pago (CU-61).
- **Flujos alternativos**
    - 2a. El email ya es de un usuario registrado (`INVITED_EMAIL_REGISTERED`) o es el propio (`CANNOT_LINK_OWN_ACCOUNT`): el sistema lo informa y no invita.
    - 2b. El usuario ya tiene una invitación pendiente a ese email en otra entidad: el sistema lo informa (`INVITATION_ALREADY_PENDING`) y no invita.
    - 2c. La entidad ya está vinculada: el sistema lo informa (`ENTITY_ALREADY_HAS_LINK`) y no invita.
    - 2d. El usuario tiene el plan Gratis: invita igual, porque ningún plan limita las invitaciones ni las personas vinculadas; solo rige el tope diario (2e).
    - 2e. El usuario ya emitió 20 invitaciones en el día: el sistema indica esperar (`TOO_MANY_ATTEMPTS`) y no invita.
    - 2f. El email no tiene formato válido, por ejemplo al cambiarlo (5b): el sistema avisa «Ingresá un email válido» (`VALIDATION_ERROR`) y no invita.
    - 4a. El usuario cierra el diálogo sin compartir: la invitación queda pendiente y puede compartirla después con **Reenviar**.
    - 5a. *Reenviar* («extend»): el sistema genera un link nuevo, renueva los 90 días y el cliente vuelve a abrir el diálogo de compartir (4). El link anterior deja de funcionar. Si la invitación estaba vencida, se vuelve a controlar el límite del plan.
    - 5b. *Cambiar email* («extend»): el usuario escribe otro email; el sistema reemplaza la invitación por una nueva para ese email, con las verificaciones del paso 2, y el cliente abre el diálogo de compartir (4). El link anterior deja de funcionar.
    - 5c. *Cancelar invitación* («extend»): el sistema pide confirmación y la cancela; el link deja de funcionar y la entidad queda sin vínculo ni invitación.
    - 5d. La invitación ya no está pendiente (la cancelaron o se aceptó en otro dispositivo): el sistema lo informa (`INVITATION_NOT_FOUND`) y el cliente actualiza la entidad.
    - 5e. El usuario vincula la entidad a un usuario registrado (CU-15) o la elimina (CU-12): la invitación queda cancelada.
    - 6a. La persona abre el link después de los 90 días o de que se canceló: la pantalla de registro avisa que la invitación no está disponible y deja registrarse igual, sin vínculo.
    - 6e. Alguien consulta links de invitación más de 30 veces en 15 minutos desde la misma IP: el sistema indica esperar (`TOO_MANY_ATTEMPTS`).
    - 6b. La persona se registra con otro email: no se vincula nada.
    - 6c. Al iniciar sesión, la entidad ya está vinculada o eliminada, o el usuario ya tiene otra entidad vinculada a esa persona: el sistema no la vincula y cancela la invitación.
    - 6d. Varios usuarios invitaron a la misma persona: al iniciar sesión se vinculan todas las entidades que la invitaban, cada una con su aviso.
- **Postcondición**: la entidad tiene una invitación pendiente, o quedó vinculada a la persona invitada, o la invitación quedó cancelada o vencida y la entidad sigue sin vínculo.

### CU-61 — Ganar meses de plan pago por invitaciones

- **Actor**: Usuario (quien invitó)
- **Requerimientos**: RF-PLN-07, RF-ENT-17, RF-NOT-01
- **Precondición**: el usuario invitó a personas sin cuenta (CU-60). Este caso extiende el paso 6 de CU-60.
- **Flujo principal**
    1. Una persona invitada inicia sesión con una cuenta con ese email creada después de la invitación, entre o no por el link, y el sistema acepta la invitación (CU-60, 6).
    2. En la misma operación, el sistema cuenta las invitaciones efectivas del usuario: personas distintas que aceptaron una invitación suya con una cuenta creada después de esa invitación. Para distinguir personas normaliza el email: sin alias con «+» y, en Gmail, sin puntos.
    3. Las efectivas llegan a un nuevo múltiplo de 3 (3, 6, 9…): el sistema otorga 1 mes de plan Pago por cada múltiplo nuevo. Si el usuario tiene el plan Gratis, lo suma a la fecha de su premio: desde ahora o, si tiene uno vigente, desde que vence.
    4. El sistema avisa al usuario «¡Ganaste un mes de plan pago gratis por invitar a 3 personas!», o «¡Ganaste N meses de plan pago gratis por tus invitaciones!» si otorgó varios juntos (`plan.premio_ganado`), en la campana y por push; tocarlo lleva a Configuración, y el cliente vuelve a pedir el plan.
    5. Mientras el premio está vigente, el usuario tiene el plan Pago: sin límites, con notificaciones, historial y gráficos completos.
- **Flujos alternativos**
    - 2a. La persona ya tenía cuenta cuando se creó la invitación, o ya había contado para este usuario por otra entidad o con otro alias del mismo email (ana+1@gmail.com, a.na@gmail.com): no suma.
    - 3a. Las efectivas no llegan a un nuevo múltiplo de 3: no hay premio; el resumen del plan informa cuántas faltan para el próximo mes.
    - 3b. El usuario tiene el plan Pago: el mes queda guardado. Cuando el equipo lo pasa a Gratis con `npm run plan:set`, los meses guardados se suman a la fecha del premio y la consola lo informa.
    - 3c. Dos personas invitadas inician sesión al mismo tiempo: el sistema procesa una aceptación por vez y no otorga dos veces el mismo mes.
    - 5a. Vence el premio: el usuario vuelve al plan Gratis y conserva lo que creó, pero no puede crear más allá de los límites (RF-PLN-02).
- **Postcondición**: el usuario tiene otorgados, una sola vez, los meses que le corresponden, vigentes o guardados.

---

## 3. Gastos

![Gastos](diagramas/03_gastos.svg)

### CU-17 — Crear gasto

- **Actores**: Usuario; Contraparte (si la entidad está vinculada)
- **Requerimientos**: RF-GAS-01 a RF-GAS-06, RF-GAS-17, RF-GAS-18, RF-GAS-20, RF-CAT-03, RF-CMP-01, RF-DSH-10, RF-ENT-16, RF-ENT-17, RF-PLN-02
- **Flujo principal**
    1. El usuario elige "Crear gasto" (desde el dashboard o desde una entidad).
    2. Elige el tipo (egreso o ingreso), que no viene marcado de antemano, e indica el nombre, elige la modalidad (pago único, en cuotas o gasto fijo) antes de cargar el monto, y después indica monto, moneda (y, en cuotas, la cantidad de cuotas) y entidad.
    3. Opcionalmente indica cuotas ya pagas, categorías y si queda postergado. Si el gasto queda con todas sus cuotas pagas, la opción de postergar se deshabilita.
    4. El sistema verifica que la entidad exista y sea del usuario.
    5. El sistema crea el gasto como activo, registra su creación y un pago por cada cuota indicada como paga.
    6. El sistema registra "gasto creado" en el historial de la entidad y muestra el gasto en pantalla.
- **Flujos alternativos**
    - 2a. La entidad no existe todavía: el usuario la crea en el mismo formulario (CU-10).
    - 2f. La entidad elegida está vinculada, sea nueva o existente: el formulario avisa con quién se comparte el gasto y que esa persona lo tiene que aprobar (RF-CMP-01).
    - 2g. La entidad elegida, sea nueva o existente, tiene una invitación pendiente (CU-60): debajo del campo Entidad el formulario avisa «Cuando {entidad} acepte la invitación vas a poder compartir este gasto.». El gasto se crea como individual (activo), igual que en cualquier entidad sin vínculo.
    - 5a. *Pagar con otra entidad* («extend»): el usuario eligió otra entidad propia como medio de pago; si no existe todavía, la crea en el mismo formulario (CU-10) y queda elegida como entidad de pago. El sistema verifica esa entidad y crea además un gasto en ella, con el tipo opuesto y los mismos datos. Los dos gastos quedan independientes: no se enlazan.
    - 5b. *Compartir con la contraparte* («extend»): la entidad está vinculada. El gasto se crea pendiente de aprobación, el sistema genera una copia pendiente con el tipo opuesto para la contraparte y la notifica (CU-38). El gasto no aparece como activo hasta que sea aprobado (CU-33).
    - 4a. La entidad, o la entidad de pago, no existe o fue eliminada: el sistema lo informa y no crea nada.
    - 4b. El usuario tiene el plan Gratis y ya tiene 50 gastos activos: el sistema lo informa (`PLAN_EXPENSE_LIMIT`, RF-PLN-02) y no crea nada.
    - 2b. Faltan datos obligatorios o son inválidos (RF-GAS-17): el sistema no crea el gasto, marca cada campo con error con un mensaje concreto, lleva la vista al primero y muestra un resumen de lo que falta, siempre visible. Los mensajes se actualizan a medida que el usuario corrige.
    - 2c. La API recibe un monto que no es mayor a 0 o, en un gasto no fijo, una cantidad de cuotas que no es un entero entre 1 y 360: responde 400 `VALIDATION_ERROR` con un mensaje claro y no crea nada.
    - 2d. *Monto por cuota* (modalidad en cuotas): el usuario carga el monto por cuota en lugar del total; el sistema completa el monto total multiplicándolo por la cantidad de cuotas. Si en cambio carga el total, el sistema completa el monto por cuota. Al cambiar la cantidad de cuotas se recalcula el campo calculado (RF-GAS-18).
    - 2e. *Monto variable* (modalidad gasto fijo): el usuario marca «Monto variable», y el monto que carga pasa a ser el monto estimado. Cada pago pide después el monto pagado (RF-GAS-20).
    - 3a. El gasto llega postergado y con todas sus cuotas pagas: el sistema lo rechaza (`PAID_EXPENSE_NOT_POSTPONABLE`) y no crea nada.
- **Postcondición**: el gasto existe; según el caso, también el gasto independiente en la entidad de pago y/o la copia de la contraparte.

### CU-18 — Ver detalle de gasto

- **Actor**: Usuario
- **Requerimientos**: RF-GAS-07, RF-GAS-13
- **Flujo principal**
    1. El usuario abre un gasto.
    2. El sistema muestra nombre, entidad, tipo, monto, moneda, categorías, progreso de pago (cuotas pagas, pendientes de confirmación y restantes) y la primera página del historial de movimientos, del más reciente al más antiguo.
- **Flujos alternativos**
    - 2a. El gasto es fijo: el progreso muestra cuántas veces se pagó.
    - 2c. El gasto es compartido: el historial muestra cada paso de sus pagos y de su aprobación como una línea propia, con quién lo hizo y cuándo.
    - 2d. *Cargar más* («extend»): hay más movimientos; el usuario elige «Cargar más» y el sistema agrega la página siguiente, con la numeración de cuotas calculada sobre todo el historial.
    - 2b. El usuario filtra el historial por rango de fechas: el sistema busca en todo el historial y muestra solo los movimientos de ese rango, incluido todo el día final; si la fecha inicial es posterior a la final, lo avisa y usa el rango entre las dos. No deja elegir fechas posteriores a hoy. Si no hay movimientos, informa que no hay actividad en ese rango.
    - 1a. El gasto no existe o fue eliminado: el sistema lo informa.
    - 1b. El gasto no es del usuario: el sistema lo impide.

### CU-19 — Editar gasto

- **Actor**: Usuario
- **Requerimientos**: RF-GAS-08, RF-GAS-15, RF-GAS-16, RF-GAS-17, RF-GAS-18, RF-GAS-20, RF-CAT-03, RF-CTA-13, RF-CMP-22, RF-ENT-17
- **Flujo principal**
    1. En el detalle del gasto, el usuario elige editar.
    2. Modifica nombre, monto, moneda, tipo, modalidad, cuotas, entidad y/o categorías. Los campos bloqueados se ven deshabilitados, con el motivo.
    3. El sistema valida los datos y guarda los cambios en el historial del gasto. Si cambió el nombre, lo registra en el historial de la entidad.
- **Flujos alternativos**
    - 1a. El usuario elige **Transferir** en lugar de editar: el sistema le ofrece las entidades a las que se puede mover el gasto; el usuario elige una (en la app móvil, además, confirma) y el sistema cambia solo la entidad, como en 3d. Si el gasto está marcado en la sesión de pago abierta, se avisa que sigue marcado y que al terminar la sesión de pago el pago se registra en la entidad nueva; si está postergado, que no pierde la postergación. Si el gasto no se puede mover (bloqueo de RF-GAS-15 o entidad vinculada a otro usuario), la acción aparece atenuada y, al elegirla, el sistema muestra el motivo (en un snackbar en la web y en un diálogo en la app móvil), por ejemplo que el gasto está compartido con otro usuario.
    - 2a. Faltan datos obligatorios o son inválidos (RF-GAS-17): el sistema no guarda e indica qué falta, igual que en CU-17 (2b).
    - 2b. *Monto por cuota* (modalidad en cuotas): el usuario cambia el monto por cuota o el total y el sistema completa el otro, igual que en CU-17 (2d) (RF-GAS-18).
    - 2c. El gasto está marcado en la sesión de pago abierta: el sistema avisa que, si cambia el monto, la moneda o el tipo, al terminar la sesión de pago el pago se registra con los datos nuevos, y deja editarlo. Si está postergado, avisa que editarlo no le quita la postergación (RF-CTA-13).
    - 2e. La entidad del gasto, o la que elige al editarlo, tiene una invitación pendiente (CU-60): el formulario muestra debajo del campo Entidad el mismo aviso que CU-17 (2g). El gasto se guarda como individual.
    - 2d. El gasto es fijo y el usuario marca o desmarca «Monto variable». El sistema guarda el cambio aunque el gasto tenga pagos y lo registra en el historial del gasto. En un gasto compartido, el cambio se pide con una solicitud de edición (CU-46) (RF-GAS-20).
    - 1b. El gasto es compartido y la contraparte todavía no lo aceptó o lo rechazó (el usuario lo envió): el usuario también puede llegar desde Compartidos con «Editar». El formulario avisa que el cambio le llega a la contraparte sin pedirle aprobación y solo bloquea la entidad (más los bloqueos por pagos o finalización). Al guardar, el sistema aplica el cambio también a la copia de la contraparte, con el tipo opuesto, lo registra en el historial de los dos gastos y le avisa (CU-38) (RF-CMP-22).
    - 3a. El gasto se creó junto con otro mediante "pagar con otra entidad": el sistema cambia solo este; el otro no se toca.
    - 3b. El usuario intenta cambiar un campo bloqueado (gasto con pagos, finalizado o compartido): el sistema rechaza la edición y explica el motivo.
    - 3c. El gasto tiene pagos y cambió el monto: el sistema avisa que los pagos ya registrados conservan su valor y guarda el cambio.
    - 3d. Cambió la entidad: el sistema mueve el gasto y lo registra en el historial de ambas entidades. Si alguna de las dos está vinculada a otro usuario, lo impide.
    - 3e. Algún dato es inválido (nombre vacío, monto no positivo, menos cuotas que las ya pagadas o pendientes): el sistema lo rechaza sin guardar nada.

### CU-20 — Eliminar gasto

- **Actor**: Usuario
- **Requerimientos**: RF-GAS-09, RF-CTA-13
- **Flujo principal**
    1. En el detalle del gasto, el usuario elige eliminar.
    2. El sistema pide confirmación e indica si el gasto se podrá restaurar.
    3. El usuario confirma; el sistema da de baja el gasto y lo registra en el historial de la entidad.
    4. El sistema vuelve a la entidad.
- **Flujos alternativos**
    - 2a. El gasto se creó junto con otro mediante "pagar con otra entidad": se elimina solo este; el otro sigue activo.
    - 2b. El gasto es o fue compartido: la confirmación advierte que no se podrá restaurar y, si sigue compartido, qué le pasa a la otra persona.
    - 2c. El gasto está marcado en la sesión de pago abierta o postergado: la confirmación lo avisa; si está marcado, aclara que al eliminarlo no se registra al terminar la sesión de pago; si está postergado, que al restaurarlo vuelve sin postergar.
    - 3a. El gasto está compartido y activo: el sistema confirma los pagos pendientes de la contraparte, retira los propios, cancela las reversiones y la edición pendientes, deja la copia de la otra persona como gasto no compartido y se lo notifica (CU-38), preguntándole si quiere eliminar la suya también (RF-NOT-07).
    - 3b. La otra persona todavía no aceptó el gasto o lo rechazó: el sistema da de baja su copia y se lo notifica (CU-38).
    - 3c. El gasto estaba marcado en la sesión de pago: el sistema le quita la marca en la misma operación y el cliente deja de mostrarlo como marcado. Restaurarlo no la devuelve.
- **Postcondición**: un gasto que nunca fue compartido puede restaurarse desde CU-16. Uno compartido queda guardado y no se puede restaurar.

### CU-56 — Pausar y reanudar gasto

- **Actores**: Usuario; Contraparte (solo si el gasto está compartido)
- **Requerimientos**: RF-GAS-19, RF-CMP-18, RF-ENT-07, RF-CTA-13
- **Precondición**: el gasto está activo, pertenece a una entidad del usuario, no tiene pagos ni reversiones esperando confirmación, no tiene otra solicitud de edición pendiente y, si no es fijo, le queda al menos una cuota sin pagar.
- **Flujo principal**
    1. En el detalle del gasto, el usuario elige pausar.
    2. El sistema pide confirmación y explica que el gasto deja de contar y de poder pagarse hasta que se reanude desde Pausados.
    3. El usuario confirma; el sistema da de baja el gasto como pausado, le quita la postergación si la tenía y lo registra en el historial del gasto y de la entidad.
    4. El sistema vuelve a la entidad, donde el gasto aparece en la pestaña "Pausados".
- **Flujos alternativos**
    - 2a. El gasto está marcado en la sesión de pago abierta o postergado: la confirmación lo avisa; si está marcado, aclara que al pausarlo no se registra al terminar la sesión de pago; si está postergado, que pausarlo le quita la postergación.
    - 2b. El gasto está compartido con la contraparte: la confirmación explica que se le va a pedir que confirme y que, cuando acepte, se pausa en los dos lados.
    - 3a. El gasto estaba marcado en la sesión de pago: el sistema le quita la marca en la misma operación y el cliente deja de mostrarlo como marcado.
    - 3b. El gasto tiene todas sus cuotas pagas, o pagos o reversiones esperando confirmación: el sistema rechaza la pausa (`PAID_EXPENSE_NOT_PAUSABLE`, `EXPENSE_PAYMENTS_IN_PROGRESS`). Los clientes no ofrecen la opción en esos casos.
    - 3c. *Gasto compartido* («extend» Confirmar pausa o reanudación): el sistema no pausa el gasto; registra el pedido como solicitud de edición (CU-46) y notifica a la contraparte (CU-38). El usuario sigue en el detalle, que muestra que la pausa espera su confirmación. Cuando la contraparte la aprueba, el sistema pausa los dos gastos (3 y 3a para cada lado) y los dos vuelven a su entidad. Si la rechaza o el usuario la cancela, no cambia nada. Si la contraparte todavía no aceptó el gasto, el sistema rechaza el pedido (`SHARED_EXPENSE_NOT_PAUSABLE`).
    - 4a. *Reanudar*: en la pestaña "Pausados" del detalle de la entidad, el usuario elige reanudar un gasto y confirma; el sistema lo vuelve a activar, lo registra en los dos historiales y el gasto reaparece entre los activos, sin la marca ni la postergación que perdió al pausarse.
    - 4b. *Reanudar un gasto compartido*: como 3c, la reanudación se pide a la contraparte y se aplica en los dos gastos cuando la aprueba. Mientras tanto, en "Pausados" el gasto indica con quién está compartido y que la reanudación espera su confirmación (o, para la contraparte, que debe responder en Compartidos).
    - 4c. *Eliminar un pausado*: en "Pausados", el usuario elige eliminar un gasto y confirma; el sistema lo pasa a "Eliminados" (CU-16) y lo registra en los dos historiales. Se puede restaurar desde ahí, salvo que haya sido compartido. Si estaba compartido, se desvincula como en CU-20: se cancela la reanudación pendiente y se le pregunta a la contraparte si quiere eliminar el suyo (RF-NOT-07); el suyo sigue pausado y se reanuda sin confirmación.
    - 4d. Se intenta restaurar un gasto pausado: el sistema lo rechaza (`PAUSED_EXPENSE_NOT_RESTORABLE`); se reanuda en lugar de restaurarse.
    - 4e. Se abre el detalle de un gasto pausado (por ejemplo, desde una notificación vieja o porque la contraparte aprobó la pausa con el detalle abierto): el sistema responde `EXPENSE_PAUSED` y el cliente vuelve a la entidad.
- **Postcondición**: el gasto pausado no aparece en el dashboard, en los totales ni en la sesión de pago, no está postergado y no se puede abrir ni pagar hasta que se reanude.

### CU-21 — Pagar o cobrar cuota

- **Actores**: Usuario; Contraparte (si el gasto es compartido)
- **Requerimientos**: RF-PAG-01 a RF-PAG-08, RF-PAG-11, RF-PAG-12, RF-PAG-13, RF-CMP-17, RF-CTA-13
- **Precondición**: el gasto está activo y, si no es fijo, tiene cuotas sin pagar.
- **Flujo principal (pago directo)**
    1. El usuario elige pagar (egreso) o registrar cobro (ingreso) desde el detalle de una entidad o desde el detalle de un gasto, haya o no una sesión de pago abierta.
    2. El sistema pide confirmación mostrando el gasto y el monto de la cuota, con un campo opcional para un comentario de hasta 200 caracteres.
    3. El sistema registra el pago de una cuota con la fecha actual y, si lo hay, el comentario, que se ve en el historial del gasto.
    4. Si con ese pago el gasto queda saldado, deja de ser favorito.
    5. El sistema actualiza el progreso del gasto.
- **Flujos alternativos**
    - 1a. **Pago diferido**: hay una sesión de pago abierta y el usuario paga desde el dashboard. El sistema solo marca el gasto en la sesión (CU-27) e informa que se registrará al terminar la sesión de pago.
    - 1b. El usuario intenta pagar desde el dashboard sin sesión abierta: el sistema lo impide y le indica que inicie una sesión de pago.
    - 1c. Pago diferido de un gasto postergado: el dashboard no ofrece pagarlo mientras la sesión está abierta, y si se intenta marcarlo el sistema lo impide (`EXPENSE_POSTPONED`).
    - 1d. El gasto no es de una entidad del usuario: el sistema lo impide.
    - 1e. El gasto no es fijo y ya tiene todas sus cuotas pagas: el sistema lo impide, tanto para el pago directo como para el diferido.
    - 1f. El gasto es compartido y las cuotas que quedan ya están cubiertas por pagos propios pendientes de confirmación: el sistema lo impide (`EXPENSE_QUOTAS_COVERED`).
    - 1g. El gasto es compartido y fue rechazado: el sistema lo impide (`EXPENSE_NOT_ACTIVE`).
    - 1h. El gasto es compartido y la otra persona todavía no lo aprobó: el sistema avisa que el pago va a quedar pendiente hasta que lo acepte y lo confirme; si el usuario sigue, continúa como en 3b, pero sin notificar a la contraparte hasta que apruebe el gasto.
    - 1i. El gasto está marcado en la sesión de pago abierta: la confirmación avisa que, al pagarlo, se quita de la sesión. Al registrar el pago, el sistema lo desmarca, así no se vuelve a pagar al terminar la sesión de pago.
    - 2a. El comentario supera los 200 caracteres: el sistema lo rechaza sin registrar el pago (`VALIDATION_ERROR`).
    - 2b. *Pagar varias cuotas* (solo desde el detalle de un gasto fijo, o de uno en cuotas con más de una cuota libre): el usuario elige cuántas cuotas paga, hasta las que no están pagas ni pendientes (en un gasto fijo, hasta 360), y la confirmación muestra el monto total. El sistema registra un pago por cuota, todos con el mismo comentario, y cada uno sigue el resto del flujo (en un gasto compartido, 3b o 3c por cada cuota). Si la cantidad supera las cuotas libres, por ejemplo porque otro pago se registró mientras tanto, el sistema lo rechaza sin registrar ningún pago (`VALIDATION_ERROR`).
    - 2c. *Monto variable*: el gasto es fijo de monto variable. La confirmación pide el monto pagado, con el monto estimado como referencia, y no ofrece pagar varias cuotas. No deja confirmar sin un monto mayor a 0; si la API no recibe el monto, responde `VARIABLE_AMOUNT_REQUIRED` sin registrar el pago. El pago se registra por el monto escrito (RF-PAG-13).
    - 3a. Pago directo de un gasto postergado: el pago no quita la postergación, que solo afecta a la sesión de pago, aunque salde el gasto. La postergación termina al finalizar la sesión (CU-28).
    - 3b. *Registrar pago pendiente de confirmación* («extend»): el gasto es compartido. El pago se registra como pendiente, con su comentario, se notifica a la contraparte (CU-38) y la cuota no cuenta como paga hasta que la confirme (CU-36). La contraparte ve el comentario en el pago recibido y en el pago registrado en su copia al confirmarlo.
    - 3c. El gasto es compartido y la contraparte ya registró un pago pendiente sobre él: en lugar de crear otro pendiente, el sistema confirma el más antiguo de la contraparte, como en CU-36, y se lo notifica.
- **Postcondición**: en el pago directo, la cuota (o cada una de las cuotas elegidas) queda paga o pendiente de confirmación y el pago no integra ningún snapshot.

### CU-22 — Revertir un pago

- **Actor**: Usuario
- **Requerimientos**: RF-PAG-09, RF-CTA-13, RF-CMP-12, RF-CMP-13
- **Precondición**: el gasto tiene al menos un pago.
- **Flujo principal**
    1. En el historial del detalle del gasto, el usuario elige revertir uno de los pagos.
    2. El sistema pide confirmación y avisa que, si el pago se registró al terminar una sesión de pago, el historial de sesiones lo va a mostrar como revertido.
    3. El usuario confirma; el sistema deja de contar ese pago, conserva en el historial una línea del pago revertido y registra un reembolso.
    4. El sistema actualiza el progreso; si el gasto estaba finalizado, vuelve a estar activo.
- **Flujos alternativos**
    - 1a. No hay pagos para revertir: el sistema lo informa.
    - 1b. El pago no existe o es de otro gasto: el sistema lo informa.
    - 2a. El gasto está marcado en la sesión de pago abierta: la confirmación avisa que revertir el pago no le quita la marca y que al terminar la sesión de pago se registra igual el pago de otra cuota. Si está postergado, avisa que no pierde la postergación.
    - 3a. *Pedir reversión de un pago compartido* («extend»): el gasto es compartido y el pago está confirmado. El sistema no lo elimina: pide la reversión a la otra persona (CU-41).
    - 3b. *Retirar pago compartido* («extend»): el gasto es compartido y el pago es propio y está pendiente de confirmación. El sistema lo retira (CU-40).
    - 3c. El pago es un pendiente que registró la contraparte: el sistema lo impide e indica que se confirme o rechace desde Compartidos o desde el detalle del gasto.
    - 3d. El pago ya tiene una reversión pendiente: la interfaz no ofrece revertirlo hasta que se resuelva.
- **Postcondición**: la reversión es inmediata aun con una sesión de pago abierta. Los snapshots que incluían ese pago lo muestran como revertido (RF-CTA-12).

### CU-23 — Postergar gasto

- **Actor**: Usuario
- **Requerimientos**: RF-DSH-04, RF-GAS-06, RF-GAS-11, RF-PAG-06, RF-DSH-10
- **Precondición**: el gasto pertenece a una entidad del usuario y, si es en cuotas o de pago único, le queda al menos una cuota sin pagar.
- **Flujo principal**
    1. El usuario activa "postergar" en un gasto.
    2. El sistema marca el gasto como postergado y lo registra en el historial del gasto y de la entidad.
    3. Si el gasto estaba marcado en la sesión de pago, el sistema le quita la marca en la misma operación y el cliente deja de mostrarlo como marcado.
    4. Si el gasto es compartido, el de la otra persona no cambia y no se le avisa.
- **Flujos alternativos**
    - 1a. El usuario quita la postergación: el sistema la revierte y lo registra. La marca que se quitó al postergar no vuelve.
    - 2a. El sistema rechaza el cambio: el gasto no se posterga, la marca de la sesión se conserva y el cliente muestra el error.
    - 2b. El gasto ya tiene todas sus cuotas pagas: el sistema rechaza la postergación (`PAID_EXPENSE_NOT_POSTPONABLE`).
- **Postcondición**: el gasto sigue visible, con la etiqueta «Postergada» en el dashboard, y no puede marcarse en la sesión; cuenta como decidido en la barra de progreso de la sesión (RF-CTA-04). La postergación termina sola al finalizar la sesión (CU-28), y queda registrado en el historial del gasto y de la entidad. Un pago directo no la quita, aunque salde el gasto (CU-21, 3a).

### CU-24 — Marcar gasto como favorito

- **Actor**: Usuario
- **Requerimientos**: RF-GAS-12, RF-DSH-10
- **Flujo principal**
    1. El usuario toca la estrella de un gasto.
    2. El cliente envía el cambio al sistema y lo refleja cuando este responde.
- **Flujos alternativos**
    - 2a. El sistema rechaza el cambio: el cliente muestra el error y el estado no cambia.
- **Postcondición**: el gasto favorito aparece primero dentro de su entidad, hasta que se finalice.

### CU-25 — Gestionar categorías

- **Actor**: Usuario
- **Requerimientos**: RF-CAT-01, RF-CAT-02, RF-PLN-02
- **Flujo principal**
    1. Al crear o editar un gasto, el usuario abre el selector de categorías.
    2. El sistema muestra sus categorías.
    3. El usuario selecciona las que correspondan.
- **Flujos alternativos**
    - 3a. La categoría no existe: el usuario indica nombre y color, el sistema la crea y queda seleccionada.
    - 3b. El usuario tiene el plan Gratis y ya tiene 5 categorías propias: el sistema lo informa (`PLAN_CATEGORY_LIMIT`, RF-PLN-02) y no la crea.

---

## 4. Sesión de pago

![Sesión de pago](diagramas/04_hacer_cuentas.svg)

### CU-26 — Iniciar sesión de pago

- **Actor**: Usuario
- **Requerimientos**: RF-CTA-01, RF-CTA-02, RF-CTA-04
- **Flujo principal**
    1. En el dashboard, el usuario inicia una sesión de pago.
    2. El sistema crea una sesión abierta con la fecha de inicio.
    3. La aplicación muestra la barra de la sesión y habilita las marcas en los gastos.
- **Flujos alternativos**
    - 2a. Ya había una sesión abierta: el sistema la devuelve con sus marcas, sin crear otra.
    - 1a. Al entrar a la aplicación con una sesión abierta (iniciada antes o en otro dispositivo), el sistema la recupera y continúa en 3.
- **Postcondición**: hay exactamente una sesión abierta para el usuario.

### CU-27 — Marcar o desmarcar gastos

- **Actor**: Usuario
- **Requerimientos**: RF-CTA-03, RF-CTA-04, RF-CTA-14, RF-PAG-02, RF-PAG-06, RF-PAG-07, RF-PAG-08, RF-PAG-10, RF-PAG-13, RF-CMP-17
- **Precondición**: hay una sesión de pago abierta.
- **Flujo principal**
    1. El usuario marca un gasto del dashboard.
    2. El cliente envía la marca al sistema.
    3. El sistema guarda la marca en la sesión y devuelve el estado actualizado.
    4. El cliente muestra la marca y la barra de la sesión actualiza el contador de marcados. Los postergados también avanzan la barra, en su propio color.
- **Flujos alternativos**
    - 1a. El usuario desmarca un gasto: el sistema quita la marca.
    - 1b. *Marcar gastos en lote* («extend»): el usuario marca o desmarca todos los gastos de una entidad; el sistema procesa todos juntos. Los postergados quedan fuera de la selección.
    - 1c. El gasto está postergado: el dashboard no ofrece marcarlo y el marcado en lote lo omite. Pagarlo desde el detalle del gasto o de la entidad es un pago directo: no lo marca ni le quita la postergación (CU-21, 3a). Si el cliente intenta marcarlo desde la sesión, el sistema lo rechaza (`EXPENSE_POSTPONED`); en un lote, lo omite y marca el resto.
    - 1d. El gasto, o alguno de los del lote, no es de una entidad del usuario: el sistema lo impide y no marca ninguno.
    - 1e. Las cuotas que quedan del gasto ya están cubiertas por pagos propios pendientes de confirmación: el sistema no lo marca; en un lote, lo omite y marca el resto.
    - 1f. El gasto es compartido y la otra persona ya registró un pago: el dashboard lo indica, y marcarlo confirma ese pago al finalizar (CU-28, 2d).
    - 1g. El gasto es compartido y fue rechazado: el sistema no lo marca (`EXPENSE_NOT_ACTIVE`); en un lote, lo omite y marca el resto. Si la otra persona todavía no lo aprobó, lo marca: al terminar la sesión de pago, el pago queda pendiente de confirmación.
    - 1h. El gasto es de monto variable: al marcarlo, el cliente pide el monto pagado, como en CU-21 (2c), y el sistema lo guarda junto con la marca. Si la marca llega sin monto, el sistema la rechaza (`VARIABLE_AMOUNT_REQUIRED`). En un lote, la confirmación recorre los gastos variables de a uno (gasto N de M, con anterior y siguiente) pidiendo el monto de cada uno, y no deja confirmar hasta tenerlos todos; el sistema guarda cada monto con su marca. Si al sistema le llega un gasto variable sin monto en un lote, lo omite y marca el resto (RF-PAG-13).
    - 1i. *Registrar pago parcial de la entidad* («extend»): en una entidad propia no vinculada con egresos, marcados o no, el usuario elige «Pago parcial», elige la moneda si hay más de una, escribe cuánto pagó y el nombre del gasto remanente. El cliente muestra el total de la entidad y el remanente, y no deja guardar un monto que no sea mayor a 0 y menor al total. El sistema marca los egresos de la entidad que faltaban (los variables, con su monto estimado), guarda el pago parcial en la sesión y el dashboard muestra la entidad marcada, con lo pagado, el total y el remanente. Con el pago parcial guardado (o toda la entidad marcada) el cliente ofrece «Revertir» en lugar de «Pago parcial»: revertir desmarca todos los gastos de la entidad y quita su pago parcial. Si el usuario desmarca algún gasto, puede volver a abrirlo para cambiarlo o quitarlo; quitarlo no desmarca los gastos. Si la entidad no tiene egresos para pagar en esa moneda (`PARTIAL_PAYMENT_NOTHING_TO_PAY`), la entidad está vinculada o alguno es compartido (`PARTIAL_PAYMENT_SHARED`), o el monto no es menor al total (`PARTIAL_PAYMENT_NOT_LESS`), el sistema lo rechaza (RF-CTA-14).
    - 3a. El sistema rechaza la marca: el gasto queda como estaba y el cliente muestra el error.
- **Postcondición**: las marcas, y los pagos parciales si los hay, quedan guardados. No se registró ningún pago.

### CU-28 — Finalizar sesión de pago

- **Actores**: Usuario; Contraparte (por los gastos compartidos)
- **Requerimientos**: RF-CTA-05, RF-CTA-06, RF-CTA-07, RF-CTA-11, RF-CTA-14, RF-PAG-08, RF-PAG-13, RF-CMP-08, RF-CMP-17
- **Precondición**: hay una sesión de pago abierta.
- **Flujo principal**
    1. El usuario elige "Terminar" y confirma.
    2. *Registrar pagos marcados* («include»): por cada gasto marcado, el sistema registra el pago de una cuota, todos con la misma fecha. Un gasto de monto variable se paga por el monto guardado con la marca. En los gastos compartidos queda como pago pendiente de confirmación.
    3. *Generar snapshot* («include»): el sistema guarda el mes, el inicio y el fin de la sesión, los totales por moneda y el detalle por gasto, con el pago que se registró en cada uno.
    4. El sistema cierra la sesión.
    5. *Liberar gastos postergados* («include»): todos los gastos postergados del usuario dejan de estarlo, y cada uno lo registra en el historial del gasto y de la entidad.
    6. La aplicación sale de la sesión de pago y muestra el snapshot generado.
- **Flujos alternativos**
    - 2a. Un gasto marcado fue eliminado, no es del usuario, es compartido y fue rechazado, está postergado, ya está saldado o es compartido con las cuotas restantes cubiertas por pagos propios pendientes: el sistema lo quita de la sesión y no lo incluye en el snapshot.
    - 2d. Un gasto marcado es compartido y la contraparte ya registró un pago pendiente sobre él: el sistema confirma ese pago en lugar de crear otro (CU-36, sin pasar por Compartidos) y el snapshot lo muestra como la confirmación del pago de la otra persona.
    - 2e. La contraparte cierra su sesión al mismo tiempo con el mismo gasto marcado: uno de los cierres espera al otro; el primero registra el pendiente y el segundo lo confirma.
    - 2b. Falla cualquier paso del cierre (pagos, snapshot o cierre de la sesión): no se guarda nada, porque todo el cierre es una transacción. El sistema informa el error y la sesión sigue abierta para reintentar.
    - 1c. Se pide terminar la misma sesión dos veces a la vez (por ejemplo, desde dos dispositivos): el segundo pedido espera al primero y responde que no hay sesión abierta. Los pagos se registran una sola vez.
    - 1a. No hay sesión abierta: el sistema lo informa.
    - 1b. No hay gastos marcados: la aplicación avisa que hay que marcar al menos uno o descartar la sesión, y no pide confirmación. La sesión sigue abierta.
    - 2c. Después de 2a no queda ningún gasto marcado: el sistema no genera el snapshot ni cierra la sesión y responde `SETTLEMENT_EMPTY`. La aplicación recarga las marcas y muestra el mismo aviso que en 1b.
    - 2f. *Crear gasto remanente* («extend»): la sesión tiene un pago parcial de una entidad (CU-27, 1i). Después de registrar los pagos, el sistema suma los egresos pagados de esa entidad en esa moneda y, si lo pagado no los cubre, crea en la misma entidad un gasto de 1 cuota por la diferencia, con el nombre elegido y la referencia a la sesión. El snapshot guarda el pago parcial y suma el remanente a los totales de la moneda. Si ya no se pagó ninguno de esos egresos o lo pagado los cubre, no crea nada.
    - 2g. La entidad del pago parcial quedó vinculada o alguno de sus egresos pagados es compartido: el sistema rechaza el cierre (`PARTIAL_PAYMENT_SHARED`) sin registrar nada, como en 2b; el usuario quita el pago parcial y vuelve a terminar.
- **Postcondición**: los pagos quedan en el historial de cada gasto, existe un snapshot nuevo, cada pago parcial que dejó remanente creó su gasto, y no hay sesión abierta.

### CU-29 — Descartar sesión

- **Actor**: Usuario
- **Requerimientos**: RF-CTA-08
- **Precondición**: hay una sesión de pago abierta.
- **Flujo principal**
    1. El usuario elige descartar la sesión.
    2. El sistema pide confirmación.
    3. El usuario confirma; el sistema elimina la sesión y sus marcas.
- **Postcondición**: no se registró ningún pago ni snapshot. Los gastos postergados siguen postergados.

### CU-30 — Consultar historial de sesiones

- **Actor**: Usuario
- **Requerimientos**: RF-CTA-09, RF-CTA-12, RF-CTA-14, RF-CTA-06, RF-PLN-04
- **Flujo principal**
    1. El usuario abre "Historial de sesiones".
    2. El sistema lista la primera página de sesiones finalizadas, de la más reciente a la más antigua, con su mes, fecha y totales por moneda.
    3. El usuario abre una; el sistema muestra el detalle agrupado por entidad, con el estado actual de cada pago compartido (pendiente, aprobado, rechazado, retirado, reversión pendiente o revertido) y, por moneda, el neto marcado y el neto confirmado.
    4. Opcionalmente, el usuario elige una entidad o un gasto del detalle; el sistema abre el detalle de esa entidad o de ese gasto.
- **Flujos alternativos**
    - 2d. *Cargar más* («extend»): hay más sesiones; el usuario elige «Cargar más» y el sistema agrega la página siguiente.
    - 2a. *Filtrar por rango de fechas* («extend»): el sistema busca en todo el historial y muestra solo las sesiones finalizadas en ese período, incluido todo el día final; si la fecha inicial es posterior a la final, lo avisa y usa el rango entre las dos. No deja elegir fechas posteriores a hoy. Si no hay ninguna, informa que no hay sesiones de pago terminadas en ese rango.
    - 2b. No hay sesiones finalizadas: el sistema muestra un estado vacío.
    - 2c. Un snapshot tiene pagos compartidos sin confirmar: el listado lo indica con la cantidad.
    - 3a. El snapshot no existe o no es del usuario: el sistema lo informa.
    - 2e. El usuario tiene el plan Gratis: el sistema lista solo las sesiones finalizadas en los últimos 3 meses, lo avisa con una leyenda y rechaza abrir una más vieja (`PLAN_HISTORY_LIMIT`, RF-PLN-04).
    - 3b. La otra persona responde un pago mientras el detalle está abierto: el estado se actualiza sin recargar (CU-38).
    - 3c. La sesión tuvo pagos parciales: los totales de cada moneda muestran lo pagado neto del remanente y una fila con el remanente, y la entidad muestra la línea del pago parcial; el usuario puede abrir desde ahí el gasto remanente, cuyo detalle enlaza de vuelta a este snapshot.

### CU-31 — Compartir resumen por WhatsApp

- **Actor**: Usuario
- **Requerimientos**: RF-DSH-09, RF-DSH-11, RF-CTA-10
- **Flujo principal**
    1. En el detalle de un snapshot, el usuario elige "Exportar".
    2. El sistema arma un texto con el resumen del mes, con formato de WhatsApp, y lo copia al portapapeles.
    3. El sistema confirma que se copió; el usuario lo pega donde quiera.
- **Flujos alternativos**
    - 1a. El usuario elige "Copiar" en una entidad del snapshot: el texto incluye solo esa entidad.
    - 1b. El usuario elige "Copiar" en una entidad del dashboard o en el detalle de una entidad: el texto resume los gastos activos de esa entidad y lista aparte los postergados, que no suman al total. En el dashboard, con una sesión de pago abierta, los gastos ya marcados en la sesión aparecen aparte como «Ya pagado en esta sesión» y no cuentan en los totales.
    - 1c. En la app, o en la web si el navegador soporta compartir, el usuario elige "Compartir" en el snapshot o en una de sus entidades: el sistema abre el menú nativo para compartir con el mismo texto y el usuario elige la app (por ejemplo WhatsApp). Si cierra el menú, no pasa nada; si compartir falla, el sistema copia el texto al portapapeles y confirma que se copió.
    - 1d. El usuario elige "Exportar a Excel" en el dashboard, en una entidad o en el detalle de un snapshot: el sistema genera un `.xlsx` con los gastos y el total neto por moneda. En el dashboard, antes elige qué entidades incluir y si incluye los postergados, que no suman al total. La web lo descarga y la app abre el menú de compartir. Si falla, el sistema lo avisa.
- **Nota**: el sistema no envía mensajes por su cuenta: deja el texto en el portapapeles o lo entrega al menú de compartir del sistema.

---

## 5. Gastos compartidos

![Gastos compartidos](diagramas/05_compartidos.svg)

### CU-32 — Ver compartidos

- **Actor**: Usuario
- **Requerimientos**: RF-CMP-02, RF-CMP-11, RF-DSH-08, RF-NOT-07
- **Flujo principal**
    1. El usuario abre Compartidos.
    2. El sistema muestra los gastos recibidos y los emitidos, con su estado, los pagos "por confirmar" y "esperando", las solicitudes de reversión por responder y las propias, y las bajas por responder (CU-38, 5e y 5f), cada uno con su tipo (egreso o ingreso) visto desde el lado del usuario.
    3. El sistema actualiza los contadores de pendientes de la navegación.

### CU-33 — Aprobar gasto compartido

- **Actores**: Contraparte (receptor); Usuario (emisor)
- **Requerimientos**: RF-CMP-03, RF-CMP-04, RF-CMP-07, RF-CMP-20, RF-DSH-08
- **Precondición**: el gasto fue compartido con el actor y está pendiente de aprobación.
- **Flujo principal**
    1. El receptor elige aprobar un gasto recibido, desde Compartidos, el dashboard (al desplegar la entidad vinculada al emisor), el detalle de la entidad vinculada o el detalle del gasto.
    2. El sistema le pide elegir a qué entidad propia asignarlo.
    3. El receptor elige una entidad existente.
    4. El sistema asigna la copia a esa entidad y activa tanto la copia como el gasto original.
    5. El sistema registra el gasto en el historial de la entidad del receptor y notifica al emisor (CU-38).
- **Flujos alternativos**
    - 2b. El receptor ya tiene una entidad vinculada al emisor: el sistema no le pide elegir, muestra que el gasto se agrega a esa entidad y continúa en 4 cuando el receptor confirma.
    - 2a. El receptor no tiene entidades: el sistema no muestra el selector y propone crear una entidad con el nombre del emisor (o su email si no tiene nombre), que el receptor puede editar. Continúa en 3a.
    - 3a. El receptor indica el nombre de una entidad nueva: el sistema la crea, la vincula al emisor y continúa en 4. El historial de la entidad muestra, en ese orden, la creación, la vinculación y el gasto aceptado.
    - 4a. La entidad existente elegida no está vinculada a nadie y el receptor no tiene otra entidad vinculada al emisor: el sistema la vincula al emisor y lo registra en su historial. Los demás gastos pendientes de ese emisor pasan a sugerir esta entidad.
    - 4b. El emisor ya había registrado cuotas pagas (al crear el gasto o pagándolo mientras esperaba la aprobación): la tarjeta y la confirmación lo indican antes de aprobar, y en el paso 4 el sistema confirma esos pagos y los registra también en la copia, sin que el receptor tenga que confirmarlos aparte.
    - 3b. No elige entidad ni indica nombre: el sistema lo informa.
    - 3c. La entidad elegida no existe o no es suya: el sistema lo informa.
    - 1a. El actor no es el receptor: el sistema lo impide.
    - 1b. El gasto ya no está pendiente: el sistema lo informa.
- **Postcondición**: ambos usuarios ven el gasto como activo, cada uno en su entidad.

### CU-34 — Rechazar gasto compartido

- **Actores**: Contraparte (receptor); Usuario (emisor)
- **Requerimientos**: RF-CMP-05, RF-CMP-07, RF-CMP-20, RF-DSH-08
- **Precondición**: el gasto fue compartido con el actor y está pendiente de aprobación.
- **Flujo principal**
    1. El receptor elige rechazar un gasto recibido, desde Compartidos, el dashboard (al desplegar la entidad vinculada al emisor), el detalle de la entidad vinculada o el detalle del gasto.
    2. El sistema pide confirmación, explicando que no se puede deshacer.
    3. El receptor confirma; el sistema marca como rechazados la copia y el gasto original.
    4. El sistema notifica al emisor (CU-38).
- **Flujos alternativos**
    - 2a. El receptor cancela: el gasto sigue pendiente.
    - 3a. El original se creó con "pagar con otra entidad": el gasto de esa entidad es independiente y sigue activo y contando.
- **Postcondición**: el gasto compartido no cuenta para ninguno de los dos. El emisor puede reintentarlo (CU-35) o descartarlo (CU-45).

### CU-35 — Reintentar gasto rechazado

- **Actores**: Usuario (emisor); Contraparte (receptor)
- **Requerimientos**: RF-CMP-06, RF-CMP-07
- **Precondición**: el actor emitió el gasto y la contraparte lo rechazó.
- **Flujo principal**
    1. El emisor elige reintentar un gasto emitido rechazado.
    2. El sistema vuelve a dejar pendientes de aprobación el original y la copia.
    3. El sistema notifica al receptor (CU-38).
- **Flujos alternativos**
    - 1a. El gasto no es de una entidad del actor: el sistema lo impide.
    - 2a. El gasto no tiene copia compartida o no está rechazado: el sistema lo informa.
    - 1b. La entidad ya no está vinculada al receptor: la interfaz solo ofrece descartar (CU-45) y el sistema rechaza el reintento (`SHARED_EXPENSE_UNLINKED`).
- **Postcondición**: el gasto vuelve a estar pendiente para las dos partes; ningún otro gasto cambia.

### CU-36 — Confirmar pago compartido

- **Actores**: Contraparte; Usuario (quien registró el pago)
- **Requerimientos**: RF-CMP-08, RF-CMP-10, RF-CMP-20, RF-PAG-08
- **Precondición**: existe un pago pendiente registrado por el otro usuario sobre un gasto compartido con el actor.
- **Flujo principal**
    1. La contraparte elige confirmar un pago desde la lista "por confirmar" de Compartidos o desde el detalle del gasto.
    2. El sistema convierte el pago pendiente en un pago efectivo.
    3. El sistema registra el mismo pago en la copia del gasto de la contraparte y vincula los dos pagos.
    4. Si alguno de los dos gastos queda saldado, deja de ser favorito.
    5. Si la contraparte tenía su copia marcada en la sesión de pago abierta, el sistema quita la marca.
    6. El sistema notifica a quien registró el pago (CU-38).
- **Flujos alternativos**
    - 1a. El actor es quien registró el pago, o no es la contraparte del gasto: el sistema lo impide.
    - 1b. La contraparte marca su copia en la sesión de pago en lugar de confirmar desde Compartidos: la confirmación ocurre al finalizar la sesión (CU-28, 2d).
    - 1c. La copia ya está marcada en la sesión de pago abierta: antes de confirmar, el sistema avisa que la cuota queda paga y el gasto se quita de la sesión, y pide confirmación. Si la contraparte cancela, no pasa nada.
    - 2a. El pago pendiente ya no existe: el sistema lo informa.
    - 3a. La copia de la contraparte ya está saldada: no se le registra el pago.
- **Postcondición**: la cuota cuenta como paga en los dos gastos.

### CU-37 — Rechazar pago compartido

- **Actores**: Contraparte; Usuario (quien registró el pago)
- **Requerimientos**: RF-CMP-09, RF-CMP-10, RF-CMP-20
- **Precondición**: igual que CU-36.
- **Flujo principal**
    1. La contraparte elige rechazar un pago desde la lista "por confirmar" de Compartidos o desde el detalle del gasto.
    2. El sistema deja el pago como rechazado.
    3. Si la contraparte tenía su copia marcada en la sesión de pago abierta, el sistema quita la marca.
    4. El sistema notifica a quien registró el pago (CU-38).
- **Flujos alternativos**: los de CU-36; en 1c, el aviso dice que el gasto se quita de la sesión y que, para registrar un pago propio, hay que volver a marcarlo.
- **Postcondición**: la cuota vuelve a estar impaga y el snapshot de quien registró el pago lo muestra como rechazado.

### CU-38 — Recibir notificaciones en tiempo real

- **Actores**: Usuario, Contraparte, Pusher
- **Requerimientos**: RF-NOT-01, RF-NOT-02, RF-NOT-03, RF-NOT-04, RF-NOT-05, RF-NOT-06, RF-NOT-07, RF-ENT-17, RF-PLN-03
- **Precondición**: para el aviso inmediato, el cliente está abierto y suscrito al canal privado del usuario, con la suscripción autorizada por la API, o la app Android tiene una sesión iniciada y push activas. El historial de la campana no lo requiere.
- **Flujo principal**
    1. Otro usuario realiza una acción que afecta al actor.
    2. El sistema guarda la notificación del actor y publica en su canal, a través de Pusher, un evento que solo lleva identificadores.
    3. Pusher entrega el evento al cliente.
    4. El cliente vuelve a obtener los datos de las pantallas afectadas y actualiza los contadores.
    5. El cliente obtiene la notificación guardada, avisa quién hizo la acción (snackbar en la web, notificación del sistema en la app) y la notificación aparece sin leer en la campana de notificaciones.
    6. El actor toca la notificación: queda leída y el cliente lo lleva a Compartidos si requiere una acción, o al gasto o la entidad relacionados. También puede marcar todas como leídas.
- **Eventos**

    | Evento | Lo origina | Lo recibe |
    | --- | --- | --- |
    | `compartido.nuevo` | CU-17, CU-35, CU-48 | Receptor |
    | `compartido.aprobado` | CU-33 | Emisor |
    | `compartido.rechazado` | CU-34 | Emisor |
    | `compartido.descartado` | CU-45 | Las dos partes |
    | `compartido.desvinculado` | CU-20 | La otra parte |
    | `compartido.retirado` | CU-57 | Las dos partes |
    | `compartido.editado` | CU-19 | Receptor |
    | `entidad.eliminada` | CU-12 | Usuario vinculado |
    | `pago.pendiente` | CU-21, CU-28 | Contraparte |
    | `pago.confirmado` | CU-36 | Quien registró el pago |
    | `pago.rechazado` | CU-37 | Quien registró el pago |
    | `pago.retirado` | CU-40 | Contraparte |
    | `pago.reversion_solicitada` | CU-41 | La otra parte |
    | `pago.reversion_cancelada` | CU-43 | La otra parte |
    | `pago.reversion_aceptada` | CU-42 | Quien pidió la reversión |
    | `pago.reversion_rechazada` | CU-42 | Quien pidió la reversión |
    | `edicion.solicitada` | CU-46, CU-56 | La otra parte |
    | `edicion.cancelada` | CU-46, CU-56 | La otra parte |
    | `edicion.aprobada` | CU-46, CU-56 | Las dos partes |
    | `edicion.rechazada` | CU-46, CU-56 | Quien pidió la edición |
    | `entidad.vinculada` | CU-15 | Usuario vinculado |
    | `entidad.desvinculada` | CU-15 | Usuario desvinculado |
    | `invitacion.aceptada` | CU-60 (al iniciar sesión la persona invitada) | Quien invitó |
    | `plan.premio_ganado` | CU-61 (al llegar a 3, 6, 9… invitaciones efectivas) | Quien invitó |
    | `notificacion.nueva` | Cualquiera de los anteriores, si se guardó | Destinatario (solo para refrescar la campana) |

- **Flujos alternativos**
    - 2a. Pusher no está disponible: la acción de origen igual se completa; el actor verá el cambio al recargar o navegar.
    - 2b. El actor tiene el plan Gratis: el sistema no guarda la notificación ni manda push, y el cliente no muestra el aviso ni la campana (RF-PLN-03). Los pasos 3 y 4 siguen igual: las pantallas se actualizan y, si la acción pide una respuesta, aparece en Compartidos.
    - 5a. La app Android está en segundo plano o cerrada y tiene push activas: el aviso llega como notificación push. Al tocarla, la app abre Notificaciones.
    - 5b. La app Flutter está en primer plano, o en segundo plano sin push activas: el aviso es una notificación local del sistema. Al tocarla, la app abre Notificaciones.
    - 5c. La app no tiene push activas y el sistema la cerró o cortó su conexión: el aviso inmediato no llega; el actor ve la notificación en la campana al volver a abrirla.
    - 5g. El aviso es por varios pagos registrados o confirmados juntos: llega uno solo y dice cuántos son.
    - 5h. El teléfono tiene bloqueadas las notificaciones de la app: la pantalla Notificaciones lo indica y permite activarlas (RF-NOT-04).
    - 5d. La notificación es `entidad.desvinculada` y el actor sigue vinculado a esa persona: puede elegir "Desvincular también" y confirmar (RF-NOT-06).
    - 5e. La notificación es `compartido.desvinculado` porque la otra persona eliminó el gasto compartido: la notificación lleva a Compartidos, donde el actor elige "Sí, eliminarlo", y el sistema da de baja su gasto y actualiza sus pantallas, o "No, conservarlo", y el gasto queda como individual. La notificación queda leída y muestra la respuesta (RF-NOT-07).
    - 5f. La notificación es `entidad.eliminada` y el actor tiene una entidad vinculada a quien eliminó: también se responde en Compartidos. Con "Sí, eliminarlo" el sistema elimina esa entidad con todos sus gastos, sin avisarle a la otra persona, y actualiza sus pantallas; con "No, conservarlo" todo queda y los gastos pasan a ser individuales (RF-NOT-07).

### CU-40 — Retirar pago compartido

- **Actores**: Usuario (quien registró el pago); Contraparte
- **Requerimientos**: RF-CMP-12, RF-PAG-09
- **Precondición**: el usuario registró un pago de un gasto compartido que sigue pendiente de confirmación.
- **Flujo principal**
    1. El usuario elige retirar el pago desde la lista "esperando" de Compartidos o desde el detalle del gasto (CU-22).
    2. El sistema pide confirmación.
    3. El usuario confirma; el sistema deja el pago como retirado.
    4. El sistema notifica a la contraparte (CU-38).
- **Flujos alternativos**
    - 1a. El actor no registró ese pago: el sistema lo impide.
    - 3a. El pago ya no está pendiente (la contraparte lo confirmó o rechazó): el sistema lo informa.
- **Postcondición**: la cuota vuelve a quedar sin pagar y el snapshot que incluía el pago lo muestra como retirado.

### CU-41 — Pedir reversión de un pago compartido

- **Actores**: Usuario; Contraparte
- **Requerimientos**: RF-PAG-09, RF-CMP-13
- **Precondición**: el gasto es compartido y tiene un pago confirmado sin reversión pendiente.
- **Flujo principal**
    1. Desde el detalle de su gasto, el usuario elige revertir un pago confirmado (CU-22).
    2. El sistema pide confirmación, explicando que la otra persona tiene que aceptarla.
    3. El usuario confirma; el sistema registra la solicitud en el pago y en el pago vinculado de la copia.
    4. El sistema notifica a la otra parte (CU-38).
- **Flujos alternativos**
    - 3a. Ya hay una solicitud pendiente para ese pago: el sistema lo impide.
    - 3b. El actor no es parte del gasto: el sistema lo impide.
- **Postcondición**: el pago sigue contando como pago, con la reversión pendiente, hasta que la otra parte responda (CU-42) o el usuario la cancele (CU-43).

### CU-42 — Responder reversión de un pago

- **Actores**: Contraparte; Usuario (quien pidió la reversión)
- **Requerimientos**: RF-CMP-14, RF-CMP-20
- **Precondición**: la otra parte pidió revertir un pago de un gasto compartido con el actor.
- **Flujo principal**
    1. La contraparte elige aceptar la solicitud desde Compartidos o desde el detalle del gasto.
    2. El sistema pide confirmación.
    3. La contraparte confirma; el sistema deja de contar el pago y su pago vinculado, conserva una línea del pago revertido y registra un reembolso en el historial de cada gasto.
    4. El sistema notifica a quien pidió la reversión (CU-38).
- **Flujos alternativos**
    - 1a. La contraparte rechaza la solicitud: el pago se mantiene, la solicitud se borra y se notifica a quien la pidió.
    - 1b. El actor es quien pidió la reversión: el sistema lo impide.
    - 3a. La solicitud ya no está pendiente: el sistema lo informa.
    - 3b. El pago no tiene pago vinculado en la copia: se revierte solo ese pago (limitación conocida de RF-CMP-14).
- **Postcondición**: si se aceptó, la cuota vuelve a quedar sin pagar en los dos gastos y los snapshots que la incluían la muestran como revertida.

### CU-43 — Cancelar pedido de reversión

- **Actores**: Usuario (quien pidió la reversión); Contraparte
- **Requerimientos**: RF-CMP-15
- **Precondición**: el usuario pidió revertir un pago y la otra parte todavía no respondió.
- **Flujo principal**
    1. El usuario elige cancelar el pedido desde la lista "esperando" de Compartidos o desde el detalle del gasto.
    2. El sistema borra la solicitud.
    3. El sistema notifica a la otra parte (CU-38).
- **Flujos alternativos**
    - 1a. El actor no pidió esa reversión: el sistema lo impide.
- **Postcondición**: el pago queda confirmado, como estaba.

### CU-45 — Descartar gasto rechazado

- **Actores**: Usuario (emisor); Contraparte (receptor)
- **Requerimientos**: RF-CMP-07, RF-CMP-16
- **Precondición**: el actor emitió el gasto y la contraparte lo rechazó.
- **Flujo principal**
    1. El emisor elige descartar un gasto emitido rechazado.
    2. El sistema pide confirmación.
    3. El emisor confirma; el sistema da de baja el gasto y lo registra en el historial de la entidad.
    4. El sistema notifica a las dos partes (CU-38).
- **Flujos alternativos**
    - 1a. El actor no es el emisor: el sistema lo impide.
    - 3a. El gasto ya no está rechazado: el sistema lo informa.
    - 3b. El gasto se creó con "pagar con otra entidad": se descarta solo este; el gasto de esa entidad sigue activo y, si hace falta, se elimina aparte (CU-20).
- **Postcondición**: el gasto deja de aparecer para las dos partes, queda guardado y no se puede restaurar.

### CU-58 — Ver recorrido guiado del dashboard

- **Actor**: Usuario
- **Requerimientos**: RF-CFG-12
- **Flujo principal**
    1. El usuario acepta el recorrido al terminar el tutorial de bienvenida (CU-44) o toca "Ver recorrido de nuevo" en Configuración.
    2. El cliente abre el dashboard, oscurece la pantalla y resalta el primer elemento con su globito.
    3. El usuario avanza con Siguiente por crear gasto, la lista de entidades, los balances, la sesión de pago, los gráficos y cada opción del menú (Dashboard, Entidades Financieras, Historial de sesiones, Compartidos y Configuración).
    4. En el último paso toca Listo: el cliente cierra el recorrido y guarda en el dispositivo que ese usuario ya lo vio.
- **Flujos alternativos**
    - 2a. Un elemento no está en pantalla (por ejemplo, la columna de balances oculta): el cliente saltea ese paso. En la web en el celular, con el menú cerrado, resalta el botón del menú en un solo paso que nombra todas las opciones.
    - 3a. El usuario toca Anterior: el cliente vuelve al paso anterior.
    - 3b. El usuario toca Saltar (o Escape en la web): el recorrido se cierra y se da por visto.
- **Postcondición**: el recorrido no se vuelve a ofrecer solo al terminar el tutorial; se puede ver de nuevo desde Configuración.

### CU-46 — Pedir y responder edición de un gasto compartido

- **Actores**: Usuario (quien pide); Contraparte (quien responde)
- **Requerimientos**: RF-CMP-18, RF-CMP-20, RF-GAS-15, RF-GAS-19
- **Precondición**: el gasto está compartido, activo y sin otra solicitud de edición pendiente. Pedir pausar o reanudar un gasto compartido (CU-56) sigue este mismo flujo, con la pausa o la reanudación como único cambio.
- **Flujo principal**
    1. El usuario edita nombre, monto, moneda, tipo, frecuencia o cuotas y guarda.
    2. El sistema registra la solicitud sin modificar los gastos y notifica a la contraparte (CU-38).
    3. La contraparte ve los cambios en Compartidos o en el detalle del gasto y los aprueba, previa confirmación.
    4. El sistema aplica los cambios en los dos gastos, lo registra en ambos historiales y notifica a las dos partes.
- **Flujos alternativos**
    - 3a. La contraparte rechaza: los gastos no cambian y se notifica a quien pidió la edición.
    - 3b. Quien la pidió la cancela mientras está pendiente: los gastos no cambian y se notifica a la contraparte.
    - 2a o 4a. Un bloqueo de cualquiera de los dos gastos impide el cambio: el sistema lo informa y no aplica nada.
- **Postcondición**: la solicitud queda resuelta y cada paso permanece en el historial de los dos gastos.

### CU-48 — Compartir gasto existente

- **Actores**: Usuario (emisor); Contraparte (receptor)
- **Requerimientos**: RF-CMP-19, RF-CTA-13
- **Precondición**: el gasto está activo, su entidad está vinculada a la contraparte y nunca fue compartido.
- **Flujo principal**
    1. En el detalle del gasto, el usuario elige "Sincronizar con <nombre de la contraparte>".
    2. El sistema pide confirmación, indicando quién recibe la copia y que el gasto queda pendiente hasta que la acepte.
    3. El usuario confirma; el sistema crea la copia con el tipo opuesto y las mismas cuotas pagas, y deja el original y la copia pendientes de aprobación.
    4. El sistema notifica a la contraparte (CU-38), que puede aprobarlo (CU-33) o rechazarlo (CU-34).
- **Flujos alternativos**
    - 1a. El gasto no cumple la precondición: la interfaz no ofrece la acción y el sistema rechaza el pedido (`EXPENSE_NOT_SHAREABLE`).
    - 2a. El usuario cancela: el gasto no cambia.
    - 2b. El gasto está marcado en la sesión de pago abierta: la confirmación avisa que sigue marcado y que, al terminar la sesión de pago, el pago va a quedar pendiente hasta que la contraparte acepte el gasto y lo confirme. Si está postergado, avisa que no pierde la postergación.
- **Postcondición**: el gasto no cuenta en los saldos hasta que la contraparte lo apruebe. Compartirlo no cambia su marca ni su postergación en la sesión de pago.

### CU-57 — Retirar gasto compartido pendiente

- **Actores**: Usuario (emisor); Contraparte (receptor)
- **Requerimientos**: RF-CMP-07, RF-CMP-21
- **Precondición**: el actor emitió el gasto y la contraparte todavía no lo aceptó ni lo rechazó.
- **Flujo principal**
    1. En Compartidos ("esperando"), el emisor elige retirar un gasto emitido pendiente.
    2. El sistema pide confirmación, indicando que el gasto se elimina para las dos partes y no se puede restaurar.
    3. El emisor confirma; el sistema da de baja el gasto y la copia de la contraparte, retira los pagos del emisor que esperaban confirmación, quita el gasto de la sesión de pago abierta y registra la baja en el historial de los dos gastos y de la entidad.
    4. El sistema notifica a las dos partes (CU-38).
- **Flujos alternativos**
    - 1a. El actor no es el emisor: el sistema lo impide (`NOT_AUTHORIZED`).
    - 2a. El emisor cancela: el gasto no cambia.
    - 3a. La contraparte ya lo aceptó o lo rechazó: el sistema lo informa (`EXPENSE_NOT_PENDING_APPROVAL`). Un rechazado se descarta (CU-45).
- **Postcondición**: el gasto deja de aparecer para las dos partes, queda guardado y no se puede restaurar.

---

## Diagramas de comportamiento

Complementan a los diagramas de casos de uso mostrando los estados y el orden de las interacciones en los flujos menos evidentes.

### Estados de un gasto compartido

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL: CU-17 crear gasto en entidad vinculada
    ACTIVE --> PENDING_APPROVAL: CU-48 compartir un gasto existente
    PENDING_APPROVAL --> [*]: CU-20 el emisor lo elimina
    PENDING_APPROVAL --> [*]: CU-57 el emisor lo retira
    ACTIVE --> [*]: CU-20 una de las partes lo elimina
    PENDING_APPROVAL --> ACTIVE: CU-33 la contraparte aprueba
    PENDING_APPROVAL --> REJECTED: CU-34 la contraparte rechaza
    REJECTED --> PENDING_APPROVAL: CU-35 el emisor reintenta
    REJECTED --> [*]: CU-45 el emisor descarta
    ACTIVE --> [*]: todas las cuotas pagas
```

El gasto original y su copia cambian de estado siempre juntos. El gasto que se crea en la entidad de pago con "pagar con otra entidad" es independiente y no sigue estos estados: nace `ACTIVE`. Un gasto creado en una entidad **no** vinculada nace directamente `ACTIVE`.

### Estados de un pago compartido

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: CU-21 / CU-28 quien paga registra el pago
    PENDING_PAYMENT --> PAYMENT: CU-36 la contraparte confirma, paga su copia (CU-21 3c, CU-28 2d) o elimina su copia (CU-20)
    PENDING_PAYMENT --> PAYMENT_REJECTED: CU-37 la contraparte rechaza
    PENDING_PAYMENT --> PAYMENT_WITHDRAWN: CU-40 quien pagó lo retira, o elimina o retira su gasto (CU-20, CU-57)
    PAYMENT --> ReversionPendiente: CU-41 cualquiera de las dos partes pide revertirlo
    ReversionPendiente --> PAYMENT: CU-42 la otra parte rechaza, CU-43 se cancela, o una parte elimina el gasto (CU-20)
    ReversionPendiente --> Revertido: CU-42 la otra parte acepta
    PAYMENT_REJECTED --> [*]
    PAYMENT_WITHDRAWN --> [*]
    Revertido --> [*]
```

Al confirmarse, el pago se registra también en la copia de la contraparte y los dos quedan vinculados: la reversión los marca juntos como revertidos, sin borrarlos, y deja un reembolso en cada gasto. Cada transición agrega su línea al historial del gasto (RF-GAS-07), sin perder el paso anterior. Estos estados son los que muestra cada ítem compartido en el detalle de un snapshot (RF-CTA-12).

### Pago diferido en una sesión de pago

```mermaid
sequenceDiagram
    actor U as Usuario
    participant C as Cliente (web / app)
    participant A as API
    actor X as Contraparte

    U->>C: Iniciar sesión de pago (CU-26)
    C->>A: POST /settlement/session
    A-->>C: sesión abierta

    loop por cada gasto (CU-27)
        U->>C: Marcar gasto
        C->>A: PUT /settlement/session/items
        A-->>C: marcas actualizadas
        Note over A: no se registra ningún pago
    end

    opt pago parcial de una entidad (CU-27, 1i)
        U->>C: Pago parcial: monto pagado y nombre
        C->>A: PUT /settlement/session/partials
        A-->>C: pagos parciales actualizados
    end

    U->>C: Terminar (CU-28)
    C->>A: POST /settlement/session/finish
    loop por cada gasto marcado
        alt gasto propio
            A->>A: registra PAYMENT
        else gasto compartido, la contraparte ya registró un pago
            A->>A: confirma ese PENDING_PAYMENT y registra PAYMENT en la copia
            A-)X: pago.confirmado (CU-38)
        else gasto compartido
            A->>A: registra PENDING_PAYMENT
            A-)X: pago.pendiente (CU-38)
        end
    end
    alt no quedó ningún gasto marcado (RF-CTA-11)
        A-->>C: 409 SETTLEMENT_EMPTY, la sesión sigue abierta
        C-->>U: aviso: marcar al menos un gasto o descartar
    else hay gastos marcados
        A->>A: crea los gastos remanentes (RF-CTA-14)
        A->>A: genera snapshot, cierra sesión, libera postergados
        A-->>C: snapshot
        C-->>U: resumen de la sesión
    end

    X->>A: confirmar pago (CU-36)
    A-)C: pago.confirmado (CU-38)
```

### Estados de una invitación

```mermaid
stateDiagram-v2
    [*] --> PENDING: CU-60 invitar (desde CU-10 o CU-15)
    PENDING --> PENDING: reenviar, link nuevo y 90 días más
    PENDING --> CANCELLED: cancelar, cambiar email, vincular la entidad (CU-15) o eliminarla (CU-12)
    PENDING --> ACCEPTED: la persona inicia sesión con ese email y la entidad queda vinculada
    PENDING --> CANCELLED: al iniciar sesión la entidad ya no se puede vincular
    PENDING --> [*]: vencida, se elimina en la siguiente limpieza
    CANCELLED --> [*]: se elimina en la siguiente limpieza
    ACCEPTED --> [*]
```

Una invitación `PENDING` con más de 90 días está vencida: su link responde `INVITATION_EXPIRED`, no se activa al iniciar sesión y deja de contar para el límite del plan Gratis; reenviarla antes de la siguiente limpieza la vuelve a dejar vigente. Solo las `PENDING` guardan el email invitado: al pasar a `CANCELLED` o `ACCEPTED` se borra, y la limpieza (al crear o reenviar una invitación, al iniciar sesión o con `npm run invitations:purge` en la API) elimina las `CANCELLED` y las vencidas; de una `ACCEPTED` queda solo el registro de que se aceptó. Cambiar el email cancela la invitación anterior y crea una nueva `PENDING`. Cada entidad tiene como máximo una invitación `PENDING`.
