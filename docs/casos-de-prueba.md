# Casos de prueba

Casos de prueba funcionales y no funcionales del sistema completo (web, app Flutter y API). Cada caso sale del flujo principal o de un flujo alternativo de un caso de uso de [casos-de-uso.md](casos-de-uso.md), y verifica lo que dicen sus requerimientos en [requerimientos-funcionales.md](requerimientos-funcionales.md) y [requerimientos-no-funcionales.md](requerimientos-no-funcionales.md).

Salvo que el caso diga lo contrario, se ejecuta igual en la web y en la app: los dos clientes tienen la misma funcionalidad (RNF-CON-01), y las reglas las hace cumplir la API.

## Cómo leerlos

- **ID**: `CP-<número de CU>-NN` para los funcionales (por ejemplo, `CP-21-03` es el tercer caso de CU-21) y `CP-RNF-NN` para los no funcionales.
- **Flujo**: el paso o flujo alternativo del caso de uso que se prueba (`FP` es el flujo principal).
- **Automatización**: la prueba que ya cubre el caso, con el mismo formato que [trazabilidad.md](trazabilidad.md#cómo-leerla): `integration/…` son pruebas de integración de la API, `e2e/…` flujos completos de la web, `integration_test/…` el flujo completo de la app, y los demás, pruebas unitarias o de componentes del proyecto que indica la extensión (`.test.js` de la API o la web, `.test.jsx` de la web, `_test.dart` de la app). **Manual** indica que no hay prueba automatizada y el caso se ejecuta a mano.
- El encabezado de cada caso de uso indica sus requerimientos y la precondición común de sus casos.

## Entorno y datos de prueba

| Elemento | Valor |
| --- | --- |
| API | `api-plataformas-desarrollo` con una base PostgreSQL de prueba. Los casos marcados **[Firebase]** necesitan Firebase configurado en la API; los marcados **[sin Firebase]**, que no lo esté |
| Web | `npm run dev` apuntando a esa API (`VITE_API_BASE_URL`), con `VITE_PUSHER_*` para los casos de tiempo real |
| App | Emulador Android o dispositivo con la URL de esa API |
| Usuario A | `ana@ejemplo.com`, contraseña `secreta1`, moneda preferida ARS |
| Usuario B | `bruno@ejemplo.com`, contraseña `secreta1`. Es la contraparte de A |
| Usuario C | `carla@ejemplo.com`. Tercero ajeno a los gastos de A y B |
| Entidades de A | «Bruno» vinculada a B; «Tarjeta Visa» y «Banco» sin vincular |
| Entidad de B | «Ana» vinculada a A |
| Gastos de A | «Notebook»: egreso en «Tarjeta Visa», 6 cuotas, 1 paga, ARS 600.000 · «Alquiler»: egreso fijo en «Banco», ARS 300.000 · «Luz»: egreso fijo de monto variable en «Banco», estimado ARS 40.000 · «Cena»: egreso compartido en «Bruno», pago único, ARS 20.000, aprobado por B |

Las pruebas automatizadas crean sus propios datos. Las de integración de la API y los flujos `e2e/` levantan una API y una base temporales.

## Suite de humo

Casos mínimos para verificar una versión antes de publicarla, en este orden: CP-01-01, CP-02-01, CP-10-01, CP-17-01, CP-21-01, CP-26-01, CP-27-01, CP-28-01, CP-30-01, CP-17-06, CP-33-01, CP-36-01, CP-38-01, CP-04-01.

## 1. Autenticación, configuración y dashboard

### CU-01 — Registrarse

RF-AUT-01, RF-AUT-02, RF-AUT-10, RF-AUT-12, RF-AUT-16, RF-ENT-17 · Precondición: el visitante no tiene sesión.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-01-01 | **[Firebase]** Registrarse con nombre «Dana», un email nuevo y contraseña de 6 caracteres, con la casilla de términos marcada | Se crea la cuenta, llega el mail de verificación y el cliente vuelve al inicio de sesión pidiendo abrir el enlace | FP | `auth.service.test.js` |
| CP-01-02 | Nombre de 1 carácter, email sin `@` o contraseña de 5 caracteres | El formulario marca el error y no envía nada | 2a | Manual |
| CP-01-03 | Completar el formulario sin marcar la casilla de términos | Los botones de registrarse y de continuar con Google quedan deshabilitados; los enlaces abren términos y privacidad | 2b | `RegisterForm.test.jsx` |
| CP-01-04 | Registrarse con `ANA@ejemplo.com ` (otra capitalización y espacio final) | Error de email ya registrado en el formulario; no se crea otra cuenta | 3a | `auth.service.test.js`, `integration/auth.test.js` |
| CP-01-05 | Registrarse con el email de una cuenta que solo entra con Google | No se agrega la contraseña; indica entrar con Google y definirla en Configuración | 3b | `auth.service.test.js` |
| CP-01-06 | Superar el límite de registros desde la misma IP | Rechazo `TOO_MANY_ATTEMPTS` con aviso de esperar; no se crea la cuenta | 3c | Manual |
| CP-01-07 | **[sin Firebase]** Registrarse con datos válidos | Se crea la cuenta sin mail de verificación y se puede iniciar sesión enseguida | 4a | `auth.service.test.js` |
| CP-01-08 | Abrir el link de una invitación vigente de A para `dana@ejemplo.com` (solo web) | La pantalla de registro dice que A lo invitó y trae el email precargado, que se puede cambiar | 1a | `use-register-data.test.jsx`, `InvitationBanner.test.jsx`, `RegisterForm.test.jsx`, `integration/invitaciones.test.js` |
| CP-01-09 | Abrir el link de una invitación vencida o cancelada | Avisa que la invitación no está disponible y deja registrarse igual, sin email precargado | 1a | `use-register-data.test.jsx`, `InvitationBanner.test.jsx`, `integration/invitaciones.test.js` |

### CU-02 — Iniciar sesión con email

RF-AUT-03, RF-AUT-06, RF-AUT-09, RF-AUT-10, RF-AUT-12, RF-AUT-15, RF-ENT-17 · Precondición: el visitante no tiene sesión.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-02-01 | Iniciar sesión como A con su contraseña | Se muestra el dashboard; el cliente guarda el token y los datos del usuario | FP | `e2e/auth.spec.js`, `LoginForm.test.jsx`, `integration_test/shared_flow_test.dart` |
| CP-02-02 | Contraseña incorrecta, email inexistente o cuenta solo de Google | El mismo mensaje «email o contraseña incorrectos» en los tres casos | 2a | `auth.service.test.js` |
| CP-02-03 | Seis intentos fallidos seguidos y después la contraseña correcta | Desde el sexto intento rechaza con aviso de esperar, aunque la contraseña sea correcta | 2b | `integration/auth.test.js`, `e2e/auth.spec.js` |
| CP-02-04 | **[Firebase]** Iniciar sesión con una cuenta sin verificar | No entra; muestra «Verificá tu email» con «Reenviar mail» | 2c | `auth.service.test.js`, `VerificationNotice.test.jsx` |
| CP-02-05 | **[Firebase]** Cuenta anterior a Firebase con la contraseña todavía en la base | Entra; la contraseña pasa a Firebase y se borra de la base | 2d | `auth.service.test.js` |
| CP-02-06 | Con sesión iniciada, provocar un 401 (token vencido o revocado) | El cliente cierra la sesión y muestra el inicio de sesión con «Tu sesión venció» | 1a | `verify-token.test.js` (API); cliente: Manual |
| CP-02-07 | Dana, invitada por A en «Mamá», se registra con ese email e inicia sesión | «Mamá» queda vinculada a Dana con el vínculo en su historial; A recibe `invitacion.aceptada` | FP 3 | `auth.service.test.js`, `invitaciones.service.test.js`, `integration/invitaciones.test.js` |

### CU-03 — Iniciar sesión con Google

RF-AUT-04, RF-AUT-05, RF-AUT-06, RF-AUT-10, RF-AUT-12, RF-AUT-16 · Precondición: el visitante no tiene sesión.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-03-01 | Entrar con una cuenta de Google ya vinculada | Muestra el dashboard con la foto del usuario | FP | `auth.service.test.js` |
| CP-03-02 | Cliente sin las variables de Firebase | «Continuar con Google» aparece deshabilitado; el inicio con email funciona | 1a | `create-firebase-auth.test.js` |
| CP-03-03 | Entrar con Google con el email de A, que tiene contraseña, e ingresar la contraseña correcta | Vincula Google a la cuenta de A y conserva la contraseña | 3a | `auth.service.test.js`, `auth_google_link_test.dart` |
| CP-03-04 | Igual que CP-03-03 con una contraseña incorrecta | Error y permite reintentar; no vincula | 3a.1 | `auth.service.test.js` |
| CP-03-05 | Igual que CP-03-03 eligiendo «No la recuerdo» y confirmando | Vincula, elimina la contraseña e invalida las sesiones anteriores | 3a.2 | `integration/auth.test.js` |
| CP-03-06 | Entrar con una cuenta de Google cuyo email no existe | Crea una cuenta nueva sin contraseña | 3b | `auth.service.test.js` |
| CP-03-07 | Token de Google con el email sin verificar, para una cuenta a crear o vincular | Rechaza el ingreso sin crear ni vincular | 3c | `auth.service.test.js` |

### CU-04 — Cerrar sesión

RF-AUT-08, RF-AUT-11 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-04-01 | Elegir «Cerrar sesión» y confirmar | Vuelve al inicio de sesión; el dispositivo no conserva token ni datos (en la web tampoco la cookie) | FP | Web: `e2e/auth.spec.js`, `use-auth-store.test.js`; app: Manual |
| CP-04-02 | Elegir «Cerrar sesión» y cancelar | La sesión continúa | 3a | Manual |
| CP-04-03 | Con una sesión de pago abierta, cerrar sesión y volver a entrar | La sesión de pago sigue abierta con sus marcas | Postcondición | Manual |
| CP-04-04 | Con A abierto en dos dispositivos, elegir «Cerrar todas las sesiones» en uno | Los dos vuelven al inicio de sesión; el segundo en su próxima petición | 1a | `e2e/auth.spec.js`, `integration/auth.test.js`, `configuracion_sessions_test.dart` |
| CP-04-05 | En la web, cerrar sesión con la API caída | Muestra el error y la sesión continúa | 4a | `use-auth-store.test.js` |

### CU-05 — Ver perfil

RF-CFG-01 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-05-01 | Abrir Configuración | Muestra foto, nombre, email, moneda preferida y sueldo de A | FP | Manual |

### CU-49 — Definir o cambiar contraseña

RF-CFG-07, RF-AUT-10, RF-AUT-12 · Precondición: el usuario tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-49-01 | A cambia su contraseña con la actual correcta | Guarda la nueva, invalida las demás sesiones y el dispositivo actual sigue con un token nuevo | FP | `user.password.test.js`, `integration/auth.test.js`, `PasswordCard.test.jsx` |
| CP-49-02 | Una cuenta solo de Google define su contraseña | No pide la actual; después puede entrar con email y contraseña | FP | `user.password.test.js`, `integration/auth.test.js` |
| CP-49-03 | Dejar vacía la actual, usar una nueva de 5 caracteres o una repetición distinta | El formulario marca el error y no envía nada | 2a | `PasswordCard.test.jsx`, `validate-password-change.test.js` |
| CP-49-04 | Contraseña actual incorrecta | Error; no cambia nada | 3a | `user.password.test.js` |
| CP-49-05 | Superar el límite de intentos con la contraseña actual | Indica esperar; no cambia nada | 3b | `user.password.test.js` |

### CU-50 — Verificar email

RF-AUT-01, RF-AUT-03, RF-AUT-12, RF-AUT-13 · Precondición: **[Firebase]**, cuenta registrada sin verificar.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-50-01 | Abrir el enlace del mail e iniciar sesión | Inicia sesión normalmente | FP | Manual |
| CP-50-02 | Intentar entrar sin verificar y elegir «Reenviar mail» | Llega otro mail de verificación | 1a.1 | `auth.service.test.js`, `VerificationNotice.test.jsx`, `auth_email_verification_test.dart` |
| CP-50-03 | Reenviar cuando el email ya está verificado | Informa que ya está verificado y no manda nada | 1a.2 | `auth.service.test.js` |
| CP-50-04 | Superar el límite de reenvíos | Indica esperar | 1a.3 | `auth.service.test.js` |

### CU-51 — Recuperar contraseña

RF-AUT-07, RF-AUT-12, RF-AUT-14 · Precondición: el visitante no tiene sesión.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-51-01 | **[Firebase]** Pedir la recuperación para A, abrir el enlace y definir otra contraseña | Llega el mail; A entra con la contraseña nueva | FP | Manual |
| CP-51-02 | Email con formato inválido | El formulario marca el error y no envía nada | 2a | `ForgotPasswordForm.test.jsx` |
| CP-51-03 | Email sin cuenta | Misma respuesta que con una cuenta existente; no llega ningún mail | 3a | `auth.service.test.js` |
| CP-51-04 | Cuenta con la contraseña todavía en la base | La prepara en Firebase y manda el mail; la contraseña vieja deja de servir | 3b | `auth.service.test.js` |
| CP-51-05 | **[sin Firebase]** Pedir la recuperación | Indica que la recuperación no está disponible | 3d | `auth.service.test.js` |

### CU-06 — Cambiar moneda preferida

RF-CFG-02 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-06-01 | Cambiar la moneda preferida de ARS a USD | Se guarda; las equivalencias del dashboard pasan a USD | FP | `user.controller.test.js` |
| CP-06-02 | Enviar a la API una moneda que no está entre las 36 | Rechazo 400; la preferencia no cambia | 2a | `user.controller.test.js` |

### CU-07 — Registrar sueldo

RF-CFG-03 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-07-01 | Cargar un sueldo de ARS 1.000.000 | Se guarda; el «Balance general» del dashboard lo suma y los gráficos muestran el porcentaje del sueldo | FP | `user.controller.test.js`, `salary.test.js`, `configuracion_sueldo_test.dart` |
| CP-07-02 | Enviar a la API un sueldo negativo o no numérico | Rechazo; el sueldo no cambia | 2a | `user.controller.test.js` |

### CU-39 — Elegir tema

RF-CFG-04 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-39-01 | Elegir Oscuro y reabrir el cliente | El tema cambia al instante y se conserva al reabrir | FP | Manual |
| CP-39-02 | Elegir Sistema y cambiar el tema del dispositivo | El cliente sigue el cambio sin reabrirse | 1a | Manual |

### CU-44 — Ver tutorial de bienvenida

RF-CFG-05 · Precondición: A inicia sesión por primera vez en el dispositivo.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-44-01 | Recorrer el tutorial hasta Finalizar y volver a entrar | Se muestra una sola vez en ese dispositivo para ese usuario | FP | Manual |
| CP-44-02 | Tocar Saltar (o Escape en la web) | Se cierra y se da por visto | 3a | Manual |
| CP-44-03 | Elegir «Ver tutorial de nuevo» en Configuración | Se abre desde el primer paso | 1a | Manual |

### CU-47 — Elegir idioma

RF-CFG-06 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-47-01 | Elegir English | Textos, fechas y montos en inglés (`en-US`); la web recarga la página y la app cambia al instante | FP | `locale.test.js` |
| CP-47-02 | Elegir Sistema con el navegador en francés y luego en español | Con francés usa inglés; con español, español | 1a | `locale.test.js` |

### CU-52 — Consultar política de privacidad

RF-CFG-08 · Precondición: ninguna.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-52-01 | Abrir la política desde el inicio de sesión | Se muestra en el idioma de la interfaz con su fecha de actualización | FP | `Privacidad.test.jsx` |
| CP-52-02 | Abrir `/privacidad` sin sesión en la web y elegir «Volver» | Se muestra sin pedir sesión y «Volver» lleva al inicio de sesión | 1a | `Privacidad.test.jsx` |
| CP-52-03 | En la app con sesión, elegir «Eliminar tu cuenta en Configuración» | Abre Configuración con la tarjeta «Eliminar cuenta»; sin sesión la opción no aparece | 3c | Manual |
| CP-52-04 | Leer las secciones de conservación y derechos | Explican que el email invitado lo carga el usuario, se usa solo para vincular la entidad, no recibe comunicaciones y se borra al aceptarse, cancelarse o vencer (90 días); que la persona invitada puede pedir su eliminación sin cuenta, y nombran a la AAIP como órgano de control | FP 2 | `Privacidad.test.jsx` |

### CU-53 — Eliminar cuenta

RF-CFG-09, RF-ENT-05, RF-ENT-17, RF-AUT-12 · Precondición: el usuario tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-53-01 | A elimina su cuenta con la contraseña correcta | Se borran sus datos y su cuenta; vuelve al inicio de sesión; su token deja de servir | FP | `integration/cuenta.test.js`, `user.delete-account.test.js`, `EliminarCuentaDialog.test.jsx` |
| CP-53-02 | Después de CP-53-01, B abre la entidad «Ana» | B recibió `entidad.eliminada` y conserva su copia de «Cena», sin vínculo | FP 4 | `integration/cuenta.test.js` |
| CP-53-03 | Cancelar en el diálogo | No cambia nada | 2a | `EliminarCuentaDialog.test.jsx` |
| CP-53-04 | Contraseña incorrecta | Error; no se borra nada | 3a | `integration/cuenta.test.js` |
| CP-53-05 | Cuenta solo de Google: confirmar con un inicio de sesión de Google de otra cuenta o de más de 5 minutos | Pide volver a iniciar sesión con Google; no borra nada | 3d | `user.delete-account.test.js` |
| CP-53-06 | Web sin Firebase, cuenta solo de Google | No deja confirmar y sugiere hacerlo desde la app | 3e | `EliminarCuentaDialog.test.jsx` |
| CP-53-07 | Falla el borrado en Firebase | No se borra nada y se muestra el error | 4a | `user.delete-account.test.js` |
| CP-53-08 | A tiene una invitación pendiente para `dana@ejemplo.com` y elimina su cuenta | Se borran sus invitaciones con los emails invitados; el link deja de funcionar | FP 4 | Manual |

### CU-59 — Consultar plan

RF-PLN-01, RF-PLN-06 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-59-01 | Con el plan Gratis, 1 entidad y 1 gasto, abrir Configuración | «Tu plan» muestra Gratis, 1 de 10 entidades, 1 de 50 gastos activos, 0 de 5 categorías, últimos 3 meses, 1 gráfico, notificaciones No y cómo pasar a Pago | FP, 2b | `integration/planes.test.js`, `planes.service.test.js`, `plan.test.js`, `plan_cubit_test.dart` |
| CP-59-02 | Pasar a A a Pago con `npm run plan:set` y volver a abrir Configuración sin cerrar sesión | Muestra Pago con todo «Ilimitado», historial «Todo» y notificaciones Sí; los gráficos quedan disponibles y aparece la campana | 2a | `integration/planes.test.js`, `plan_cubit_test.dart` |
| CP-59-03 | Con el plan Gratis, abrir Configuración y tocar «Copiar alias» | «Tu plan» muestra el alias `gonzalo.rigoni01` y lo copia al portapapeles; con el plan Pago el alias no aparece | 2b | `PlanCard.test.jsx`; app Flutter: Manual |

### CU-54 — Consultar cómo eliminar la cuenta

RF-CFG-10 · Solo web. Precondición: ninguna.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-54-01 | Abrir `/eliminar-cuenta` sin sesión y elegir «Volver» | Muestra los pasos, qué se borra y qué se conserva; «Volver» lleva al inicio de sesión | FP | `EliminarCuenta.test.jsx` |

### CU-55 — Consultar términos y condiciones

RF-CFG-11, RF-AUT-16 · Precondición: ninguna.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-55-01 | Abrir `/terminos` sin sesión en la web | Se muestran sin pedir sesión, con enlaces a la privacidad y a la baja de la cuenta | FP, 1a | `Terminos.test.jsx` |

### CU-08 — Consultar dashboard

RF-DSH-01 a RF-DSH-08, RF-DSH-10 · Precondición: A tiene sesión iniciada con los datos de prueba.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-08-01 | Abrir el dashboard | Entidades con gastos activos, favoritas primero; totales de egreso, ingreso y balance por moneda | FP | `dashboard.controller.test.js`, `dashboard-groups.test.js` |
| CP-08-02 | Postergar «Notebook» y mirar los totales | Los totales no incluyen el gasto postergado | FP 3 | `dashboard-groups.test.js` |
| CP-08-03 | Elegir USD como moneda de visualización | Solo gastos y totales en USD | 5a | Manual |
| CP-08-04 | Filtrar por texto «visa», por tipo y por fecha con el desde posterior al hasta | Solo los gastos que coinciden; avisa el rango invertido y usa el rango entre las dos fechas; no deja elegir fechas futuras | 5b | `expense-filters.test.js`, `date-range.test.js`, `expense_filters_test.dart` |
| CP-08-05 | Una entidad cuyo único gasto espera respuesta | Se muestra con una tarjeta que lo indica, sin balance ni acciones de pago; sigue visible con filtros salvo el de texto | 5e, 5b | `dashboard-groups.test.js`, `EntityPendingBar.test.jsx`, `dashboard_pending_test.dart` |
| CP-08-06 | Una entidad favorita sin gastos activos, sin filtros ni sesión abierta | Se muestra; con un rango de fechas aplicado se oculta | RF-DSH-03 | `dashboard-groups.test.js`, `dashboard_visibility_test.dart` |
| CP-08-07 | Abrir los gráficos y moverse con el selector de sesiones | Cuotas, montos y categorías de la sesión elegida, con el porcentaje del sueldo | 5c | `chart-sessions.test.js`, `chart_data_test.dart`, `chart_history_cubit_test.dart` |
| CP-08-08 | Sin acceso al servicio de cotizaciones | El dashboard se muestra sin equivalencias | 4a | `convert-currency.test.js`, `exchange_rates_cubit_test.dart` |
| CP-08-09 | Con el dashboard abierto, B aprueba un gasto que A le envió | El contador se actualiza y aparece el gasto sin recargar el dashboard | 5f | `dashboard-groups.test.js`, `dashboard_after_compartidos_test.dart` |
| CP-08-10 | Con el plan Gratis, abrir los gráficos | Solo se ve la distribución por categoría; los gráficos de cuotas y montos aparecen bloqueados | 5g | Manual |

## 2. Entidades financieras

### CU-09 — Listar y buscar entidades

RF-ENT-01, RF-ENT-13 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-09-01 | Abrir Entidades y buscar «ban» | Solo las propias y activas, con cantidad de gastos, pendientes y vínculo; el buscador deja «Banco» | FP | `integration/gastos.test.js` |
| CP-09-02 | Usuario sin entidades | Estado vacío con la opción de crear una | 2a | Manual |
| CP-09-03 | «Ver eliminadas», restaurar una y confirmar | Vuelve a las activas, sin vínculo, con la restauración en su historial | 2c | `integration/gastos.test.js`, `integration/compartidos.test.js` |
| CP-09-04 | Con el plan Gratis, «Ver eliminadas», restaurar una y confirmar | Se restaura igual que en Pago: restaurar no depende del plan | 2c | `integration/planes.test.js` |
| CP-09-05 | Eliminar «Bruno», crear otra entidad vinculada a B y restaurar «Bruno» | Vuelve sin vínculo; la nueva sigue vinculada. Si la nueva también se llama «Bruno», responde `ENTITY_ALREADY_EXISTS` y no restaura | 2c | `integration/entidades.test.js` |

### CU-10 — Crear entidad

RF-ENT-02, RF-ENT-03, RF-ENT-17, RF-GAS-03 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-10-01 | Crear «Supermercado» | Se crea con su creación en el historial | FP | `entidades-financieras.operaciones.test.js` |
| CP-10-02 | Crear una entidad con el email de C | Se crea ya vinculada a C en una sola operación | FP 5 | `integration/entidades.test.js` |
| CP-10-03 | Crear otra «Banco» | Informa el nombre repetido y no la crea | 3a | `entidades-financieras.operaciones.test.js` |
| CP-10-04 | Crear con el email de B (ya vinculado a «Bruno») y con el propio | No crea nada, explica el motivo y el formulario sigue abierto | 4b | `integration/entidades.test.js`, `NewEntityModal.test.jsx` |
| CP-10-05 | Después de CP-10-04, elegir «Crear sin vincular» y, en otro intento, «Usar otro email» | Crea sin vínculo, o vincula con el email nuevo | 4b | `integration/entidades.test.js`, `NewEntityModal.test.jsx` |
| CP-10-06 | Después de CP-10-04, cerrar el formulario sin elegir | No se crea nada | 4b | `NewEntityModal.test.jsx` |
| CP-10-07 | Con el plan Gratis y 10 entidades activas, crear otra | Diálogo «Límite del plan Gratis» (`PLAN_ENTITY_LIMIT`); no se crea nada | 3b | `integration/planes.test.js`, `planes.service.test.js` |
| CP-10-08 | Crear «Mamá» con `dana@ejemplo.com`, que no tiene cuenta | No crea nada y pregunta si quiere invitarla, con Invitar, Crear sin vincular y Cancelar | 4a | `integration/invitaciones.test.js`, `use-invitation-store.test.js`, `InviteUnknownEmailDialog.test.jsx`, `invite_unknown_email_dialog_test.dart` |
| CP-10-09 | Después de CP-10-08, elegir «Invitar» | Crea «Mamá» con una invitación pendiente para ese email en la misma operación y abre el diálogo para compartir el link | 4a | `entidades-financieras.invitaciones.test.js`, `integration/invitaciones.test.js`, `use-invitation-store.test.js`, `entidades_invitaciones_test.dart`, `share_invitation_dialog_test.dart` |
| CP-10-10 | Después de CP-10-08, elegir «Crear sin vincular» y, en otro intento, «Cancelar» | Crea «Mamá» sin vínculo ni invitación; con Cancelar no crea nada y el formulario sigue abierto | 4a | `use-invitation-store.test.js` |
| CP-10-11 | Crear «Juan» con `juan` o `juan@gmail`, también con `invitar: true` | Rechazo `VALIDATION_ERROR` (400) antes de buscar al usuario: no se crea la entidad ni la invitación, no se pregunta si invitar y el campo muestra «Ingresá un email válido» | 4c | `entidades-financieras.controller.test.js`, `integration/invitaciones.test.js`, `use-invitation-store.test.js`, `NewEntityModal.test.jsx`, `email.test.js`, `new_expense_sheet_test.dart`, `email_validation_test.dart` |

### CU-11 — Renombrar entidad

RF-ENT-04 · Precondición: la entidad es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-11-01 | Renombrar «Banco» a «Banco Nación» | Se guarda y el historial registra el nombre anterior y el nuevo | FP | `entidades-financieras.operaciones.test.js` |
| CP-11-02 | Renombrar «Banco» a «Tarjeta Visa» | Informa el nombre en uso; no cambia nada | 2a | `entidades-financieras.operaciones.test.js` |

### CU-12 — Eliminar entidad

RF-ENT-05, RF-ENT-17 · Precondición: la entidad es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-12-01 | Eliminar «Tarjeta Visa» y confirmar | La entidad y sus gastos dejan de mostrarse; se vuelve al listado | FP | `integration/gastos.test.js` |
| CP-12-02 | Restaurar «Tarjeta Visa» | Vuelven solo los gastos que se eliminaron con ella | Postcondición | `integration/gastos.test.js` |
| CP-12-03 | Eliminar «Bruno» con un pago pendiente de B en «Cena» | Confirma el pago de B, desvincula la entidad y B recibe un solo aviso que pregunta si elimina la suya | FP 3 | `integration/compartidos.test.js`, `integration/notificaciones.test.js` |
| CP-12-04 | Restaurar «Bruno» | Vuelve sin vínculo y «Cena» queda como gasto individual en las dos partes | Postcondición | `integration/compartidos.test.js` |
| CP-12-05 | Eliminar una entidad con un gasto marcado en la sesión abierta | El gasto sale de la sesión | FP 3 | `integration/gastos.test.js` |
| CP-12-06 | Eliminar una entidad con una invitación pendiente | La invitación queda cancelada y su link deja de funcionar | FP 3 | `integration/invitaciones.test.js` |

### CU-13 — Marcar entidad como favorita

RF-ENT-06, RF-DSH-10 · Precondición: la entidad es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-13-01 | Tocar la estrella de «Banco» | Aparece primero en el dashboard y en el listado | FP | `entidades-financieras.operaciones.test.js` |
| CP-13-02 | La API rechaza el cambio (por ejemplo, sin conexión) | Se muestra el error y la estrella no cambia | 2a | Manual |

### CU-14 — Ver detalle de entidad

RF-ENT-07, RF-ENT-08, RF-ENT-14, RF-ENT-15, RF-CMP-20 · Precondición: la entidad es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-14-01 | Abrir «Banco» | Totales, vínculo y las pestañas activos, finalizados, pendientes, pausados y eliminados con su primera página | FP | `integration/paginacion.test.js`, `entidad_detalle_paging_test.dart` |
| CP-14-02 | Con más de 10 gastos activos, elegir «Cargar más» | Agrega la página siguiente de esa pestaña sin repetir ni saltear | 2f | `integration/paginacion.test.js`, `paged-list.test.js`, `paged_list_test.dart` |
| CP-14-03 | Buscar «%» y filtrar por moneda | Busca en el servidor sobre todos los gastos, trata `%` como texto y muestra cuántos coinciden por pestaña | 2e | `integration/paginacion.test.js` |
| CP-14-04 | Filtrar el historial por un rango de fechas | Primera página de los movimientos de ese período | 3a | `integration/paginacion.test.js` |
| CP-14-05 | Cargar el alias `ana.mp` y después uno con espacios | El primero se guarda y queda en el historial; el segundo se rechaza sin cambios | 2b | `mercado-pago-alias.test.js`, `mercado-pago.test.js`, `mercado_pago_alias_test.dart` |
| CP-14-06 | Con alias cargado, elegir «Transferir» | Copia el alias y abre Mercado Pago; no registra ningún pago | 2c | Manual |
| CP-14-07 | Abrir la entidad de otro usuario por su URL | Informa que no la encuentra | 1a | `integration/paginacion.test.js`, `integration/gastos.test.js` |
| CP-14-08 | B abre «Ana» con un gasto que A le envió | Lo ve en Pendientes y puede aprobarlo o rechazarlo | 2d | `entity_shared_pending_test.dart` |

### CU-15 — Vincular / desvincular usuario

RF-ENT-09, RF-ENT-10, RF-ENT-03, RF-ENT-17, RF-NOT-06 · Precondición: la entidad es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-15-01 | Vincular «Banco» con el email de C | Queda vinculada y el historial dice con quién; C recibe `entidad.vinculada` | FP | `entidades-financieras.operaciones.test.js` |
| CP-15-02 | Desvincular «Banco» y confirmar | Se quita el vínculo y queda en el historial; los gastos ya compartidos no cambian | FP | `entidades-financieras.operaciones.test.js` |
| CP-15-03 | Vincular con el propio email y con el de B | Rechazo en los dos casos; en el último indica que B ya está en «Bruno» | 2b, 2c | `entidades-financieras.operaciones.test.js` |
| CP-15-04 | Vincular dos entidades con C al mismo tiempo | Solo una queda vinculada | 2c | `integration/concurrency.test.js` |
| CP-15-05 | Con el plan Gratis y 8 entidades vinculadas, vincular una novena | Se vincula: el plan Gratis no limita las personas vinculadas | 2d | `integration/planes.test.js`, `planes.service.test.js` |
| CP-15-06 | Vincular «Banco» con `dana@ejemplo.com`, que no tiene cuenta | No vincula y pregunta si quiere invitarla, con Invitar y Cancelar (sin Crear sin vincular); con Invitar, «Banco» queda con la invitación pendiente | 2a | `integration/invitaciones.test.js`, `entidad_detalle_invitacion_test.dart`, `use-entity-invitation.test.jsx` |
| CP-15-07 | Vincular a C una entidad que tiene una invitación pendiente | Queda vinculada a C y la invitación se cancela | FP 3 | `entidades-financieras.invitaciones.test.js`, `entidad_detalle_invitacion_test.dart` |
| CP-15-08 | Vincular «Banco» con `juan@gmail` | Rechazo `VALIDATION_ERROR` (400) sin buscar al usuario; no se pregunta si invitar y se avisa «Ingresá un email válido» | 2e | `entidades-financieras.controller.test.js`, `integration/invitaciones.test.js`, `LinkUserDialog.test.jsx`, `entidad_detalle_invitacion_test.dart` |

### CU-16 — Ver gastos eliminados

RF-ENT-11, RF-ENT-15, RF-GAS-10 · Precondición: la entidad es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-16-01 | Abrir «Eliminados» de «Banco» | Primera página de eliminados, del más reciente al más antiguo | FP | `integration/paginacion.test.js` |
| CP-16-02 | Restaurar un gasto que estaba postergado | Vuelve a activos sin postergar; la confirmación lo avisa | 2a | `integration/gastos.test.js` |
| CP-16-03 | Intentar restaurar un gasto que fue compartido | Sin la opción en pantalla; la API responde `SHARED_EXPENSE_NOT_RESTORABLE` | 2b | `integration/compartidos.test.js`, `delete-expense-notice.test.js` |
| CP-16-04 | Con el plan Gratis, abrir los eliminados y restaurar uno | Se restaura igual que en Pago: restaurar no depende del plan | 2a | `integration/planes.test.js` |

### CU-60 — Invitar a una persona sin cuenta

RF-ENT-17, RF-ENT-03, RF-ENT-09, RF-NOT-01 · Precondición: A tiene sesión iniciada; `dana@ejemplo.com` no tiene cuenta.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-60-01 | Invitar a Dana desde «Banco» y compartir el link | La invitación queda pendiente por 90 días; la web ofrece WhatsApp y Copiar link, y la app el menú de compartir y Copiar link. La base guarda solo el hash del token | FP | `invitaciones.service.test.js`, `integration/invitaciones.test.js`, `use-entity-invitation.test.jsx`, `ShareInvitationModal.test.jsx`, `share_invitation_dialog_test.dart` |
| CP-60-02 | Ver «Banco» en el listado y en el detalle | El listado solo muestra «Invitación pendiente», sin acciones; el detalle muestra el email invitado y el vencimiento, con Reenviar, Cambiar email y Cancelar invitación | FP 5 | `EntityCard.test.jsx`, `PendingInvitationNotice.test.jsx`, `pending_invitation_notice_test.dart` |
| CP-60-03 | Invitar a B (ya tiene cuenta) o al propio email | Rechazo `INVITED_EMAIL_REGISTERED` o `CANNOT_LINK_OWN_ACCOUNT`; no se invita | 2a | `invitaciones.service.test.js` |
| CP-60-04 | Con Dana invitada en «Banco», invitarla también desde «Tarjeta Visa» | Rechazo `INVITATION_ALREADY_PENDING` | 2b | `invitaciones.service.test.js`, `integration/invitaciones.test.js` |
| CP-60-05 | Invitar desde una entidad vinculada | Rechazo `ENTITY_ALREADY_HAS_LINK` | 2c | `invitaciones.service.test.js` |
| CP-60-06 | Con el plan Gratis, invitar a 8 personas desde 8 entidades | Las 8 invitaciones quedan pendientes: el plan Gratis no limita las invitaciones (solo el tope diario, CP-60-07) | 2d | `invitaciones.service.test.js`, `integration/invitaciones.test.js` |
| CP-60-07 | Emitir la invitación número 21 del día | Rechazo `TOO_MANY_ATTEMPTS`; no se invita | 2e | `invitaciones.service.test.js` |
| CP-60-08 | Reenviar la invitación | Link nuevo y 90 días más; el link anterior responde `INVITATION_NOT_FOUND` | 5a | `invitaciones.service.test.js`, `integration/invitaciones.test.js`, `use-entity-invitation.test.jsx`, `entidades_invitaciones_test.dart` |
| CP-60-09 | Cambiar el email a `eva@ejemplo.com` | La invitación anterior queda cancelada y hay una nueva para Eva | 5b | `integration/invitaciones.test.js`, `use-entity-invitation.test.jsx`, `InvitationEmailDialog.test.jsx`, `entidades_invitaciones_test.dart` |
| CP-60-10 | Cancelar la invitación y confirmar | La entidad queda sin vínculo ni invitación y el link deja de funcionar | 5c | `integration/invitaciones.test.js`, `use-entity-invitation.test.jsx`, `entidades_invitaciones_test.dart`, `entidad_detalle_invitacion_test.dart` |
| CP-60-11 | Reenviar o cancelar cuando la invitación ya no está pendiente | Rechazo `INVITATION_NOT_FOUND`; el cliente no cambia la entidad y lo avisa | 5d | `invitaciones.service.test.js`, `use-entity-invitation.test.jsx`, `entidades_invitaciones_test.dart` |
| CP-60-12 | Dana abre el link después de 90 días | `INVITATION_EXPIRED`: el registro avisa que no está disponible; al iniciar sesión no se vincula nada | 6a | `invitaciones.service.test.js`, `integration/invitaciones.test.js` |
| CP-60-13 | A y C invitan a Dana desde una entidad cada uno; Dana inicia sesión | Se vinculan las dos entidades, cada una con su aviso `invitacion.aceptada` | 6d | `invitaciones.service.test.js`, `integration/invitaciones.test.js` |
| CP-60-14 | Dana se registra y, antes de que inicie sesión, A la vincula en otra entidad, o la entidad invitada ya está vinculada o eliminada | Al iniciar sesión no se vincula la entidad invitada y la invitación queda cancelada | 6c | `invitaciones.service.test.js` |
| CP-60-15 | Abrir el diálogo de invitar y el de cambiar el email | Los dos muestran «Invitá solo a personas que conozcas. Usamos su email solo para vincular la entidad.» | FP 1, 5b | `InviteUnknownEmailDialog.test.jsx`, `InvitationEmailDialog.test.jsx`, `invite_unknown_email_dialog_test.dart`, `invitation_flows_test.dart` |
| CP-60-16 | Dana inicia sesión y acepta la invitación de «Banco» | La invitación queda `ACCEPTED` sin el email de Dana | FP 6 | `integration/invitaciones.test.js` |
| CP-60-17 | Cancelar la invitación de «Banco», o cambiar su email | La invitación cancelada pierde el email en el momento y se elimina en la siguiente limpieza (al invitar, reenviar o iniciar sesión) | 5b, 5c | `integration/invitaciones.test.js` |
| CP-60-18 | C tiene una invitación vencida y otra cancelada; A invita a Dana | Se eliminan la vencida y la cancelada, también las de otras personas, y queda la vigente; si la limpieza falla al iniciar sesión, las invitaciones pendientes se activan igual | FP 3, 6 | `invitaciones.service.test.js`, `integration/invitaciones.test.js` |
| CP-60-19 | Consultar `GET /invitaciones/:token` 31 veces en 15 minutos desde la misma IP | La consulta 31 responde 429 `TOO_MANY_ATTEMPTS` sin buscar la invitación | 6e | `invitaciones.service.test.js`, `invitaciones.controller.test.js`, `integration/invitaciones.test.js` |
| CP-60-20 | Cambiar el email de la invitación por `juan@gmail`, o invitar con un email mal escrito desde la API | El cliente avisa «Ingresá un email válido» y no envía nada; la API responde `VALIDATION_ERROR` y no crea la invitación | 2f | `invitaciones.service.test.js`, `InvitationEmailDialog.test.jsx`, `invitation_flows_test.dart` |
| CP-60-21 | Con la red lenta, tocar dos veces Reenviar, Cambiar email o Cancelar invitación en el detalle de la entidad en la app | Se hace un solo pedido: no se genera un segundo link ni se gasta otra de las 20 invitaciones del día, y cancelar no muestra `INVITATION_NOT_FOUND`; mientras espera, las acciones de esa entidad quedan deshabilitadas, como en la web | 5a, 5b, 5c | `entidad_detalle_invitacion_test.dart` |

### CU-61 — Ganar meses de plan pago por invitaciones

RF-PLN-07, RF-ENT-17, RF-NOT-01 · Precondición: A tiene sesión iniciada e invitó a personas sin cuenta (CU-60).

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-61-01 | Caro, invitada por A, se registra con el email invitado e inicia sesión | Cuenta como invitación efectiva: el resumen del plan de A muestra 1, el próximo mes a las 3 y faltan 2 | FP 1-2 | `integration/premio-invitaciones.test.js`, `planes.service.test.js` |
| CP-61-02 | La invitación se aceptó con una cuenta creada antes que la invitación | La invitación queda aceptada pero no suma | 2a | `integration/premio-invitaciones.test.js` |
| CP-61-03 | La misma persona aceptó dos invitaciones de A | Suma una sola | 2a | `integration/premio-invitaciones.test.js` |
| CP-61-04 | A tiene el plan Gratis y aceptan su tercera invitación efectiva | Gana 1 mes: `plan_bonus_until` a un mes, `GET /user/plan` responde Pago con `bonus: true` y sin límites, y recibe el aviso `plan.premio_ganado` | FP 3-5 | `integration/premio-invitaciones.test.js`, `planes.service.test.js`, `invitaciones.service.test.js`, `push-messages.test.js` |
| CP-61-05 | Aceptan la sexta invitación efectiva | Suma 2 meses en total, uno por cada 3, con un aviso por cada mes | FP 3 | `integration/premio-invitaciones.test.js`, `planes.service.test.js` |
| CP-61-06 | A tiene un premio vigente por 10 días y gana otro mes | La fecha se corre un mes desde el vencimiento; con un premio ya vencido, el mes corre desde ahora | FP 3 | `integration/premio-invitaciones.test.js` |
| CP-61-07 | A tiene el plan Pago y llega a 3 invitaciones efectivas | El mes queda guardado (`banked_months` 1) sin fecha de premio | 3b | `integration/premio-invitaciones.test.js`, `planes.service.test.js` |
| CP-61-08 | Pasar a A a Gratis con `npm run plan:set` con 2 meses guardados | Los meses se suman a la fecha del premio (desde su vencimiento si tenía uno vigente), quedan en 0 y A ve el plan Pago por invitaciones; sin meses guardados, el cambio no toca el premio | 3b | `integration/premio-invitaciones.test.js` |
| CP-61-09 | A tiene 2 efectivas y dos invitadas inician sesión a la vez | Gana un solo mes y recibe un solo aviso | 3c | `integration/premio-invitaciones.test.js` |
| CP-61-10 | Iniciar sesión con el plan Gratis y un premio vigente | El usuario llega con el plan Pago | FP 5 | `integration/premio-invitaciones.test.js` |
| CP-61-11 | Con 2 invitaciones efectivas, abrir Configuración | «Tu plan» muestra la barra con «2 de 3 invitados para tu próximo mes gratis» | 3a | `PlanCard.test.jsx`, `plan.test.js`, `referral_progress_test.dart` |
| CP-61-12 | Con un premio vigente hasta el 22/02/2027, abrir Configuración | El plan figura como «Pago (por invitaciones)», con «Plan pago gratis hasta el 22/02/2027» y sin el texto para pasar a Pago | FP 5 | `PlanCard.test.jsx` |
| CP-61-13 | Con el plan Pago y 2 meses guardados, abrir Configuración | Muestra «Tenés 2 meses de plan Pago guardados para cuando pases a Gratis» (con 1: «Tenés 1 mes de plan Pago guardado…») | 3b | `PlanCard.test.jsx` |
| CP-61-14 | Recibir `plan.premio_ganado` y tocarlo en la campana | Muestra «¡Ganaste un mes de plan pago gratis por invitar a 3 personas!», lleva a Configuración y el plan se vuelve a pedir | FP 4 | `notifications.test.js`, `build_realtime_notification_test.dart`, `notification_target_test.dart` |
| CP-61-15 | A invita a ana+1@gmail.com, ana+2@gmail.com y a.na@gmail.com, que crean su cuenta y entran | Las 3 invitaciones quedan aceptadas pero cuentan como 1 efectiva; no hay premio | 2a | `integration/premio-invitaciones.test.js`, `planes.service.test.js`, `normalize-email.test.js` |
| CP-61-16 | Se otorgan 2 meses juntos | El aviso dice «¡Ganaste 2 meses de plan pago gratis por tus invitaciones!» (push, web y app) | FP 4 | `push-messages.test.js`, `notifications.test.js`, `build_realtime_notification_test.dart` |

## 3. Gastos

### CU-17 — Crear gasto

RF-GAS-01 a RF-GAS-06, RF-GAS-17, RF-GAS-18, RF-GAS-20, RF-CAT-03, RF-CMP-01, RF-DSH-10, RF-ENT-17 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-17-01 | Crear «Heladera», egreso en «Banco», 12 cuotas, ARS 1.200.000, 2 cuotas pagas y una categoría | Se crea activo con 2 pagos registrados, la categoría y «gasto creado» en el historial de la entidad | FP | `gastos.service.test.js`, `gasto_form_test.dart` |
| CP-17-02 | Crear un gasto en cada una de las 36 monedas | Todas se aceptan | FP | `integration/gastos.test.js` |
| CP-17-03 | Crear el gasto con una entidad nueva desde el formulario | Se crean la entidad y el gasto | 2a | Manual |
| CP-17-04 | Guardar sin tipo, nombre ni monto | No se crea; cada campo muestra su error, la vista va al primero y hay un resumen visible | 2b | `validate-expense.test.js`, `expense_form_validation_test.dart`, `expense_form_error_text_test.dart` |
| CP-17-05 | Enviar a la API monto 0 o 361 cuotas en un gasto no fijo | 400 `VALIDATION_ERROR`; no se crea nada | 2c | `gastos.service.test.js` |
| CP-17-06 | Crear un gasto en «Bruno» (vinculada) | Queda pendiente de aprobación, B recibe una copia del tipo opuesto y `compartido.nuevo` | 5b | `gastos.service.test.js`, `integration/notificaciones.test.js` |
| CP-17-07 | Crear en «Banco» pagando con «Tarjeta Visa» | Además se crea en «Tarjeta Visa» un gasto independiente del tipo opuesto | 5a | `integration/gastos.test.js` |
| CP-17-08 | Pagar con una entidad de otro usuario | No se crea nada | 4a | `integration/gastos.test.js` |
| CP-17-09 | Cargar ARS 10.000 por cuota con 6 cuotas, y después cambiar a 4 cuotas | El total pasa a 60.000 y después a 40.000 | 2d | `installment-amounts.test.js`, `installment_amounts_test.dart` |
| CP-17-10 | Crear un gasto fijo de monto variable | Se crea con el monto como estimado; la API rechaza el variable en un gasto no fijo o con cuotas pagas | 2e | `gastos.service.test.js` |
| CP-17-11 | Crear postergado un pago único ya pagado | Opción de postergar deshabilitada; la API responde `PAID_EXPENSE_NOT_POSTPONABLE` | 3a | `gastos.service.test.js` |
| CP-17-12 | Con el plan Gratis y 50 gastos activos, crear otro | Diálogo «Límite del plan Gratis» (`PLAN_EXPENSE_LIMIT`); no se crea nada | 4b | `integration/planes.test.js`, `planes.service.test.js` |
| CP-17-13 | Elegir en el formulario «Bruno» (vinculada, ya existente) y después «Banco» | Con «Bruno» avisa que se comparte y que B lo tiene que aprobar; con «Banco» no avisa | 2f | `NewExpenseModal.test.jsx`, `new_expense_sheet_test.dart` |
| CP-17-14 | Crear un gasto en «Banco» con una invitación pendiente para Dana | Debajo del campo Entidad: «Cuando Banco acepte la invitación vas a poder compartir este gasto.»; el gasto se crea activo, como individual | 2g | `PendingInvitationExpenseNotice.test.jsx`, `NewExpenseModal.test.jsx`, `entity-invitation.test.js`, `pending_invitation_expense_notice_test.dart`, `new_expense_sheet_test.dart` |
| CP-17-15 | Elegir una entidad vinculada o una sin invitación | No aparece el aviso de invitación pendiente | 2g | `PendingInvitationExpenseNotice.test.jsx`, `entity-invitation.test.js`, `pending_invitation_expense_notice_test.dart` |

### CU-18 — Ver detalle de gasto

RF-GAS-07, RF-GAS-13 · Precondición: el gasto es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-18-01 | Abrir «Notebook» | Datos, categorías, progreso (1 de 6) y primera página del historial | FP | `integration/paginacion.test.js` |
| CP-18-02 | Con más movimientos que una página, «Cargar más» | Agrega la siguiente con la numeración de cuotas correcta | 2d | `gastos.service.test.js`, `integration/paginacion.test.js` |
| CP-18-03 | Filtrar el historial con fechas invertidas y con un rango sin actividad | Avisa el rango invertido y lo usa; sin movimientos informa que no hay actividad | 2b | `date-range.test.js`, `movement_date_filter_test.dart` |
| CP-18-04 | C abre «Notebook» por su URL | La API lo impide | 1b | `integration/gastos.test.js` |

### CU-19 — Editar gasto

RF-GAS-08, RF-GAS-15 a RF-GAS-18, RF-GAS-20, RF-CAT-03, RF-CTA-13, RF-CMP-22, RF-ENT-17 · Precondición: el gasto es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-19-01 | Cambiar nombre y categorías de «Notebook» | Se guarda; el cambio de nombre queda en el historial del gasto y de la entidad | FP | `gastos.service.test.js` |
| CP-19-02 | En «Notebook» (con pagos) intentar cambiar moneda, tipo o modalidad | Campos deshabilitados con el motivo; la API rechaza `EXPENSE_FIELD_NOT_EDITABLE` | 3b | `gastos.service.test.js` |
| CP-19-03 | Bajar las cuotas de «Notebook» por debajo de las pagadas | Rechazo sin guardar nada | 3e | `gastos.service.test.js`, `integration/concurrency.test.js` |
| CP-19-04 | Transferir «Notebook» a «Banco» | Cambia la entidad y queda en el historial de las dos | 1a, 3d | `gastos.service.test.js`, `expense-transfer.test.js` |
| CP-19-05 | Transferir a «Bruno» (vinculada) o a una entidad ajena | Acción atenuada con el motivo; la API lo rechaza | 1a, 3d | `gastos.service.test.js` |
| CP-19-06 | Editar un gasto marcado en la sesión abierta | Avisa que se paga con los datos nuevos y deja guardar; la marca no cambia | 2c | `session-notice.test.js`, `session_notice_test.dart` |
| CP-19-07 | A edita un gasto que envió a B y B todavía no aceptó | Solo bloquea la entidad; el cambio llega a la copia de B, con el tipo opuesto, y B recibe `compartido.editado` | 1b | `integration/compartidos.test.js`, `gastos.service.test.js` |
| CP-19-08 | Marcar «Monto variable» en «Alquiler», que tiene pagos | Se guarda y queda en el historial | 2d | `gastos.service.test.js` |
| CP-19-09 | Editar un gasto de «Banco», que tiene una invitación pendiente | El formulario muestra el mismo aviso que CP-17-14 y guarda el gasto como individual | 2e | `PendingInvitationExpenseNotice.test.jsx`, `pending_invitation_expense_notice_test.dart`; formulario de edición: Manual |

### CU-20 — Eliminar gasto

RF-GAS-09, RF-CTA-13 · Precondición: el gasto es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-20-01 | Eliminar «Heladera» y confirmar | Pasa a eliminados, queda en el historial de la entidad y se puede restaurar | FP | `delete-expense-notice.test.js` |
| CP-20-02 | Eliminar uno de los dos gastos creados con «pagar con otra entidad» | El otro sigue activo | 2a | Manual |
| CP-20-03 | Eliminar «Cena» con un pago pendiente de B y otro propio sin confirmar | Confirma el de B, retira el propio, deja la copia de B como individual y le pregunta si la elimina; no se puede restaurar | 3a | `integration/compartidos.test.js`, `delete-expense-notice.test.js` |
| CP-20-04 | Eliminar un gasto marcado en la sesión abierta | La confirmación lo avisa y el gasto sale de la sesión | 2c, 3c | `integration/gastos.test.js` |

### CU-56 — Pausar y reanudar gasto

RF-GAS-19, RF-CMP-18, RF-ENT-07, RF-CTA-13 · Precondición: el gasto es de A, activo y con cuotas por pagar.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-56-01 | Pausar «Alquiler» y confirmar | Sale de activos, del dashboard y de los totales; aparece en «Pausados» | FP | `integration/gastos.test.js` |
| CP-56-02 | Pausar un gasto marcado y postergado | Sale de la sesión y pierde la postergación | 3, 3a | `integration/gastos.test.js` |
| CP-56-03 | Pausar un gasto con todas las cuotas pagas o con pagos por confirmar | Opción no ofrecida; la API responde `PAID_EXPENSE_NOT_PAUSABLE` o `EXPENSE_PAYMENTS_IN_PROGRESS` | 3b | `gastos.service.test.js`, `expense-pause.test.js` |
| CP-56-04 | A pausa «Cena»; B aprueba | Hasta la aprobación no cambia nada; después se pausan los dos lados | 3c | `integration/compartidos.test.js` |
| CP-56-05 | A pausa «Cena»; B rechaza | Los dos gastos siguen activos | 3c | `integration/compartidos.test.js` |
| CP-56-06 | Reanudar «Alquiler» | Vuelve a activos sin marca ni postergación | 4a | `integration/gastos.test.js` |
| CP-56-07 | Eliminar un gasto pausado | Pasa a eliminados | 4c | `integration/gastos.test.js` |
| CP-56-08 | Restaurar un gasto pausado por la API | `PAUSED_EXPENSE_NOT_RESTORABLE` | 4d | `gastos.service.test.js` |
| CP-56-09 | C intenta pausar un gasto de A | Lo impide | Precondición | `integration/gastos.test.js` |

### CU-21 — Pagar o cobrar cuota

RF-PAG-01 a RF-PAG-08, RF-PAG-11 a RF-PAG-13, RF-CMP-17, RF-CTA-13 · Precondición: el gasto está activo y tiene cuotas sin pagar.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-21-01 | Pagar una cuota de «Notebook» desde su detalle con el comentario «transferencia» | Progreso 2 de 6; el comentario aparece en el historial; no integra ningún snapshot | FP | `integration/gastos.test.js`, `gastos.service.test.js` |
| CP-21-02 | Comentario de 201 caracteres | `VALIDATION_ERROR`; no registra el pago | 2a | `gastos.service.test.js`, `payment-comment.test.js`, `payment_comment_test.dart` |
| CP-21-03 | Pagar 3 cuotas de «Notebook» en una confirmación | Registra 3 pagos con el mismo comentario y muestra el total | 2b | `gastos.service.test.js`, `ConfirmPaymentModal.test.jsx`, `payable_quotas_test.dart` |
| CP-21-04 | Pedir más cuotas que las libres | Rechazo sin registrar ningún pago | 2b | `gastos.service.test.js`, `ConfirmPaymentModal.test.jsx` |
| CP-21-05 | Pagar «Luz» con ARS 38.500 | Pide el monto con el estimado de referencia; no ofrece varias cuotas; registra 38.500 | 2c | `integration/settlement.test.js`, `ConfirmPaymentModal.test.jsx`, `paid_amount_test.dart` |
| CP-21-06 | Pagar «Luz» por la API sin monto | `VARIABLE_AMOUNT_REQUIRED` | 2c | `gastos.service.test.js` |
| CP-21-07 | Pagar desde el dashboard sin sesión de pago abierta | Lo impide y pide iniciar una sesión | 1b | `integration/settlement.test.js` |
| CP-21-08 | Pagar un gasto no fijo ya saldado | `EXPENSE_ALREADY_PAID` | 1e | `integration/gastos.test.js`, `gastos.service.test.js` |
| CP-21-09 | Pagar «Alquiler» más veces que su cantidad de cuotas | Se aceptan todos los pagos | FP | `integration/gastos.test.js` |
| CP-21-10 | Pagar directo un gasto marcado en la sesión abierta y después finalizar la sesión | La confirmación avisa que sale de la sesión; al finalizar no se vuelve a pagar | 1i | `integration/settlement.test.js` |
| CP-21-11 | Pagar directo un gasto postergado que queda saldado | El pago no quita la postergación | 3a | `gastos.service.test.js` |
| CP-21-12 | A paga «Cena» | Queda pendiente de confirmación, B recibe `pago.pendiente` y la cuota no cuenta hasta que confirme | 3b | `integration/compartidos.test.js` |
| CP-21-13 | B ya registró un pago pendiente de «Cena» y A paga | Se confirma el pago de B en lugar de crear otro | 3c | `gastos.service.test.js`, `integration/compartidos.test.js` |
| CP-21-14 | Pagar un compartido rechazado | `EXPENSE_NOT_ACTIVE` | 1g | `gastos.service.test.js` |
| CP-21-15 | Pagar un compartido cuyas cuotas ya cubren pagos propios pendientes | `EXPENSE_QUOTAS_COVERED` | 1f | `gastos.service.test.js` |
| CP-21-16 | Dos pagos simultáneos de la última cuota | Se registra uno solo | 1e | `integration/gastos.test.js`, `integration/compartidos.test.js` |

### CU-22 — Revertir un pago

RF-PAG-09, RF-CTA-13, RF-CMP-12, RF-CMP-13 · Precondición: el gasto tiene al menos un pago.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-22-01 | Revertir el pago de «Notebook» | El pago deja de contar, queda la línea revertida y un reembolso; si estaba finalizado, vuelve a activo | FP | `integration/gastos.test.js`, `gastos.service.test.js` |
| CP-22-02 | Revertir un pago de otro gasto (por la API) | Lo informa | 1b | `gastos.service.test.js` |
| CP-22-03 | Revertir un pago confirmado de «Cena» | No se elimina: se pide la reversión a B (CU-41) | 3a | `gastos.service.test.js` |
| CP-22-04 | Revertir un pago propio pendiente de «Cena» | Se retira (CU-40) | 3b | `gastos.service.test.js` |
| CP-22-05 | Revertir un pago pendiente que registró B | Lo impide | 3c | `gastos.service.test.js` |
| CP-22-06 | Dos reversiones simultáneas de la última cuota | Un solo reembolso | FP | `integration/concurrency.test.js`, `integration/gastos.test.js` |
| CP-22-07 | Revertir un pago que entró en un snapshot | El historial de sesiones lo muestra como revertido | Postcondición | `settlement.service.test.js` |

### CU-23 — Postergar gasto

RF-DSH-04, RF-GAS-06, RF-GAS-11, RF-PAG-06, RF-DSH-10 · Precondición: el gasto es de A y tiene cuotas sin pagar.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-23-01 | Postergar «Notebook» | Etiqueta «Postergada», fuera de los totales y registrado en los dos historiales | FP | `gastos.service.test.js` |
| CP-23-02 | Postergar un gasto marcado en la sesión abierta | Pierde la marca en la misma operación | FP 3 | `gastos.service.test.js` |
| CP-23-03 | Quitar la postergación | Se revierte y se registra; la marca no vuelve | 1a | `gastos.service.test.js` |
| CP-23-04 | Postergar un gasto ya saldado | `PAID_EXPENSE_NOT_POSTPONABLE` | 2b | `gastos.service.test.js` |
| CP-23-05 | Postergar «Cena» y quitarle la postergación | B no recibe ningún aviso y su copia no cambia | FP 4 | `integration/notificaciones.test.js` |
| CP-23-06 | Postergar mientras se paga la última cuota | Se paga una sola vez | FP | `integration/concurrency.test.js` |

### CU-24 — Marcar gasto como favorito

RF-GAS-12, RF-DSH-10 · Precondición: el gasto es de A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-24-01 | Tocar la estrella de «Notebook» y después saldarlo | Aparece primero en su entidad; al finalizar deja de ser favorito | FP | Manual |
| CP-24-02 | La API rechaza el cambio | Se muestra el error y la estrella no cambia | 2a | Manual |

### CU-25 — Gestionar categorías

RF-CAT-01, RF-CAT-02 · Precondición: A está creando o editando un gasto.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-25-01 | Abrir el selector y elegir dos categorías | Quedan asignadas al gasto | FP | `categorias.repository.test.js` |
| CP-25-02 | Crear la categoría «Hogar» con un color desde el selector | Se crea y queda seleccionada | 3a | Manual |
| CP-25-03 | Con el plan Gratis y 5 categorías, crear otra | Diálogo «Límite del plan Gratis» (`PLAN_CATEGORY_LIMIT`); no se crea | 3b | `integration/planes.test.js`, `planes.service.test.js` |

## 4. Sesión de pago

### CU-26 — Iniciar sesión de pago

RF-CTA-01, RF-CTA-02, RF-CTA-04 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-26-01 | Iniciar una sesión de pago en el dashboard | Aparece la barra de la sesión y se habilitan las marcas | FP | `SettlementBar.test.jsx`, `e2e/settlement.spec.js` |
| CP-26-02 | Iniciar dos veces, también a la vez | Devuelve la misma sesión | 2a | `integration/settlement.test.js` |
| CP-26-03 | Marcar en la web y abrir la app | La app recupera la sesión con sus marcas | 1a | `use-settlement-store.test.js`, `settlement_cubit_test.dart` |

### CU-27 — Marcar o desmarcar gastos

RF-CTA-03, RF-CTA-04, RF-CTA-14, RF-PAG-02, RF-PAG-06, RF-PAG-07, RF-PAG-08, RF-PAG-10, RF-PAG-13, RF-CMP-17 · Precondición: hay una sesión de pago abierta.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-27-01 | Marcar «Notebook» | Queda marcado, sube el contador y no se registra ningún pago | FP | `integration/settlement.test.js`, `use-settlement-store.test.js` |
| CP-27-02 | Desmarcarlo | Se quita la marca | 1a | `use-settlement-store.test.js` |
| CP-27-03 | Marcar en lote «Banco» con un gasto postergado y uno saldado | Marca el resto y deja afuera esos dos | 1b, 1c | `gastos.service.test.js`, `settlement.service.test.js` |
| CP-27-04 | Marcar un gasto postergado desde la sesión | `EXPENSE_POSTPONED`; no se marca | 1c | `gastos.service.test.js` |
| CP-27-05 | Lote con un gasto de C | No marca ninguno | 1d | `settlement.service.test.js`, `integration/settlement.test.js` |
| CP-27-06 | Marcar un compartido rechazado | `EXPENSE_NOT_ACTIVE`; en un lote se omite | 1g | `gastos.service.test.js` |
| CP-27-07 | Marcar «Luz» y escribir 41.000 | Guarda el monto con la marca; sin monto responde `VARIABLE_AMOUNT_REQUIRED` | 1h | `integration/settlement.test.js`, `gastos.service.test.js` |
| CP-27-08 | Lote con dos gastos variables | Pide el monto de cada uno de a uno y no deja confirmar sin todos | 1h | `ConfirmPaymentModal.test.jsx`, `integration/settlement.test.js` |
| CP-27-09 | Pago parcial de «Banco» de ARS 200.000 sobre un total de 300.000, con el nombre «Resto Banco» | Marca los egresos que faltaban y muestra pagado, total y remanente | 1i | `integration/settlement.test.js`, `partial-payment.test.js`, `partial_payment_test.dart` |
| CP-27-10 | Pago parcial por el total o más, en una entidad sin egresos, o en «Bruno» | `PARTIAL_PAYMENT_NOT_LESS`, `PARTIAL_PAYMENT_NOTHING_TO_PAY` o `PARTIAL_PAYMENT_SHARED` | 1i | `integration/settlement.test.js`, `settlement.service.test.js` |
| CP-27-11 | Elegir «Revertir» en la entidad con pago parcial | Desmarca sus gastos y quita el pago parcial | 1i | `integration/settlement.test.js`, `use-settlement-store.test.js` |
| CP-27-12 | Los postergados en la barra de progreso | Cuentan como decididos, con su propio color, y el texto muestra la suma sobre el total | FP 4 | `SettlementBar.test.jsx` |

### CU-28 — Finalizar sesión de pago

RF-CTA-05 a RF-CTA-07, RF-CTA-11, RF-CTA-14, RF-PAG-08, RF-PAG-13, RF-CMP-08, RF-CMP-17 · Precondición: hay una sesión de pago abierta.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-28-01 | Con «Notebook» y «Luz» marcados, elegir «Terminar» y confirmar | Registra un pago de cada uno con la misma fecha («Luz» por el monto escrito), genera el snapshot, cierra la sesión y lo muestra | FP | `integration/settlement.test.js`, `e2e/settlement.spec.js`, `SettlementBar.test.jsx` |
| CP-28-02 | Con «Notebook» postergado al finalizar | Deja de estar postergado y queda en los dos historiales | FP 5 | `settlement.service.test.js` |
| CP-28-03 | Terminar sin gastos marcados | Avisa que hay que marcar o descartar; no pide confirmación | 1b | `SettlementBar.test.jsx`, `integration/settlement.test.js` |
| CP-28-04 | Todos los marcados quedan descartados al cerrar | `SETTLEMENT_EMPTY`; la sesión sigue abierta y el cliente recarga las marcas | 2c | `settlement.service.test.js`, `use-settlement-store.test.js` |
| CP-28-05 | Falla la generación del snapshot | No queda ningún pago registrado y la sesión sigue abierta | 2b | `integration/settlement.test.js` |
| CP-28-06 | Terminar dos veces a la vez | Los pagos se registran una sola vez | 1c | `integration/settlement.test.js` |
| CP-28-07 | Con «Cena» marcada | El pago queda pendiente de confirmación de B | 2 | `gastos.service.test.js` |
| CP-28-08 | Con «Cena» marcada y un pago pendiente de B | Confirma el de B en lugar de crear otro | 2d | `gastos.service.test.js` |
| CP-28-09 | Con el pago parcial de CP-27-09 | Paga las cuotas completas y crea «Resto Banco» por la diferencia, con referencia a la sesión | 2f | `integration/settlement.test.js` |
| CP-28-10 | La entidad del pago parcial quedó vinculada antes de terminar | `PARTIAL_PAYMENT_SHARED`; no registra nada | 2g | `settlement.service.test.js` |

### CU-29 — Descartar sesión

RF-CTA-08 · Precondición: hay una sesión de pago abierta.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-29-01 | Descartar con gastos marcados y un pago parcial | Pide confirmación; no registra pagos ni snapshot y borra el pago parcial; los postergados siguen postergados | FP | `integration/settlement.test.js`, `e2e/settlement.spec.js`, `SettlementBar.test.jsx` |

### CU-30 — Consultar historial de sesiones

RF-CTA-06, RF-CTA-09, RF-CTA-12, RF-CTA-14 · Precondición: A tiene sesiones finalizadas.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-30-01 | Abrir el historial y una sesión | Lista de la más reciente a la más antigua; el detalle agrupa por entidad con el neto marcado y el confirmado por moneda | FP | `integration/paginacion.test.js`, `snapshot-totals.test.js` |
| CP-30-02 | Con más de 10 sesiones, «Cargar más» | Agrega la página siguiente | 2d | `integration/paginacion.test.js`, `settlement.service.test.js` |
| CP-30-03 | Filtrar por un rango sin sesiones | Informa que no hay sesiones terminadas en ese rango | 2a | `date-range.test.js` |
| CP-30-04 | Pago compartido del snapshot rechazado, retirado o revertido después | Muestra su estado actual | 3 | `settlement.service.test.js` |
| CP-30-05 | C abre un snapshot de A | Lo informa | 3a | `integration/settlement.test.js` |
| CP-30-06 | Abrir el snapshot de CP-28-09 | Totales netos del remanente, fila del remanente y enlace a «Resto Banco» | 3c | `snapshot-totals.test.js` |
| CP-30-07 | Con el plan Gratis, una sesión de hace 5 meses y otra de este mes, abrir el historial y pedir el detalle de la vieja | Lista solo la reciente con la leyenda del plan; el detalle de la vieja se rechaza (`PLAN_HISTORY_LIMIT`) | 2e | `integration/planes.test.js`, `settlement.service.test.js` |

### CU-31 — Compartir resumen por WhatsApp

RF-DSH-09, RF-DSH-11, RF-CTA-10 · Precondición: A tiene sesión iniciada.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-31-01 | «Exportar» en un snapshot | Copia el resumen con formato de WhatsApp y confirma la copia | FP | `build-settlement-text.test.js`, `settlement_text_test.dart` |
| CP-31-02 | «Copiar» en una entidad del dashboard con un postergado y, en sesión abierta, un gasto marcado | El postergado va aparte sin sumar; el marcado figura como «Ya pagado en esta sesión» | 1b | `copy-summary.test.js`, `build-whats-app-text.test.js`, `whatsapp_text_test.dart` |
| CP-31-03 | «Compartir» y cerrar el menú nativo | No pasa nada; si compartir falla, copia el texto | 1c | `share-text.test.js` |
| CP-31-04 | «Exportar a Excel» en el dashboard con gastos en dos monedas y un postergado incluido | El archivo tiene una fila por gasto y un total neto por moneda; el postergado figura pero no suma | 1d | `summary-xlsx.test.js`, `summary_xlsx_test.dart` |

## 5. Gastos compartidos

### CU-32 — Ver compartidos

RF-CMP-02, RF-CMP-11, RF-DSH-08 · Precondición: A y B tienen gastos compartidos en distintos estados.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-32-01 | Abrir Compartidos como A y como B | Recibidos, emitidos, pagos por confirmar y esperando, y reversiones, cada uno con el tipo desde su lado | FP | `compartidos.service.test.js`, `integration/compartidos.test.js`, `compartidos_type_test.dart` |
| CP-32-02 | Mirar los contadores de la navegación | Coinciden con los pendientes | FP 3 | `compartidos-pending.test.js` |

### CU-33 — Aprobar gasto compartido

RF-CMP-03, RF-CMP-04, RF-CMP-07, RF-CMP-20, RF-DSH-08 · Precondición: A envió un gasto a B y está pendiente.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-33-01 | B lo aprueba; como «Ana» ya está vinculada a A, no se le pide elegir entidad | Los dos gastos quedan activos y A recibe `compartido.aprobado` | FP | `integration/compartidos.test.js`, `e2e/compartidos.spec.js`, `integration_test/shared_flow_test.dart` |
| CP-33-02 | B no tiene entidades | Propone crear una con el nombre de A | 2a | `AprobarModal.test.jsx` |
| CP-33-03 | B lo aprueba en una entidad nueva | Se crea vinculada a A; el historial queda creación, vinculación y gasto | 3a | `integration/compartidos.test.js` |
| CP-33-04 | B lo aprueba en una entidad sin vínculo y no tiene otra vinculada a A | La entidad queda vinculada a A | 4a | `compartidos.service.test.js` |
| CP-33-05 | Aprobar sin elegir entidad ni nombre | Lo informa | 3b | `AprobarModal.test.jsx` |
| CP-33-06 | C intenta aprobarlo | Lo impide | 1a | `integration/compartidos.test.js` |
| CP-33-07 | Dos aprobaciones simultáneas, o aprobar y rechazar a la vez | Un único resultado y una sola entidad creada | 1b | `integration/compartidos.test.js` |
| CP-33-08 | B lo aprueba desde el dashboard o desde el detalle de «Ana» | Mismo resultado que CP-33-01 | FP 1 | `entity_shared_pending_test.dart`, `dashboard-groups.test.js` |
| CP-33-09 | A crea el gasto con 2 cuotas pagas y B lo aprueba | Antes, la tarjeta dice que tiene 2 cuotas pagas y no hay pagos por confirmar; al aprobar, los dos gastos quedan con 2 cuotas pagas sin pendientes y la respuesta trae `confirmed_payments` = 2 | 4b | `integration/compartidos.test.js`, `compartidos.service.test.js`, `RecibidoCard.test.jsx`, `compartidos_type_test.dart` |
| CP-33-10 | B ya tiene una entidad vinculada a A y el pedido de aprobación indica otra | El gasto queda en la entidad vinculada; no se crea ninguna | 2b | `compartidos.service.test.js`, `AprobarModal.test.jsx`, `compartidos_page_test.dart` |

### CU-34 — Rechazar gasto compartido

RF-CMP-05, RF-CMP-07, RF-CMP-20, RF-DSH-08 · Precondición: A envió un gasto a B y está pendiente.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-34-01 | B lo rechaza y confirma | Las dos copias quedan rechazadas y A recibe `compartido.rechazado` | FP | `e2e/compartidos.spec.js`, `compartidos.service.test.js` |
| CP-34-02 | B cancela la confirmación | Sigue pendiente | 2a | Manual |
| CP-34-03 | El original se creó pagando con otra entidad | El gasto de esa entidad sigue activo | 3a | Manual |

### CU-35 — Reintentar gasto rechazado

RF-CMP-06, RF-CMP-07 · Precondición: B rechazó un gasto que le envió A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-35-01 | A lo reintenta | Las dos copias vuelven a pendiente y B recibe `compartido.nuevo` | FP | `compartidos.service.test.js`, `EmitidoCard.test.jsx` |
| CP-35-02 | A desvinculó «Bruno» antes de reintentar | Solo ofrece descartar; la API responde `SHARED_EXPENSE_UNLINKED` | 1b | Manual |

### CU-36 — Confirmar pago compartido

RF-CMP-08, RF-CMP-10, RF-CMP-20, RF-PAG-08 · Precondición: A registró un pago pendiente de «Cena».

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-36-01 | B lo confirma | El pago cuenta en los dos gastos, queda vinculado y A recibe `pago.confirmado` | FP | `integration/compartidos.test.js`, `e2e/compartidos.spec.js`, `integration_test/shared_flow_test.dart` |
| CP-36-02 | A intenta confirmar su propio pago, o lo intenta C | Lo impide | 1a | `integration/compartidos.test.js` |
| CP-36-03 | La copia de B está marcada en su sesión | Avisa que se quita de la sesión; al confirmar, la marca se quita | 1c | `pagos-compartidos.service.test.js` |
| CP-36-04 | La copia de B ya está saldada | No se le registra el pago | 3a | `pagos-compartidos.service.test.js` |
| CP-36-05 | Dos confirmaciones simultáneas | Un solo pago | 2a | `integration/compartidos.test.js` |

### CU-37 — Rechazar pago compartido

RF-CMP-09, RF-CMP-10, RF-CMP-20 · Precondición: igual que CU-36.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-37-01 | B lo rechaza | Queda rechazado en el historial sin sumar cuotas; A recibe `pago.rechazado`; su snapshot lo muestra rechazado | FP | `integration/compartidos.test.js`, `pagos-compartidos.service.test.js` |

### CU-38 — Recibir notificaciones en tiempo real

RF-NOT-01 a RF-NOT-07, RF-ENT-17 · Precondición: A y B con sesión iniciada en clientes distintos, con Pusher configurado.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-38-01 | A envía un gasto a B con Compartidos abierto en B | B ve el aviso con el nombre de A, la notificación sin leer en la campana y la pantalla actualizada sin recargar | FP | `integration/notificaciones.test.js`, `notifications.test.js`, `build_realtime_notification_test.dart` |
| CP-38-02 | B toca la notificación | Queda leída y lleva a Compartidos | FP 6 | `notification_target_test.dart` |
| CP-38-03 | B marca todas como leídas | Contador en cero | FP 6 | `notificaciones.service.test.js` |
| CP-38-04 | Quien hace la acción mira su propia campana | No recibe la notificación de su acción | FP | `integration/notificaciones.test.js` |
| CP-38-05 | B intenta suscribirse al canal de A | La API no autoriza la suscripción | Precondición | `user.realtime-auth.test.js`, `realtime-channel.test.js`, `user_realtime_channel_test.dart` |
| CP-38-06 | Pusher caído mientras A envía un gasto | El gasto se crea igual; B lo ve al navegar | 2a | `pusher.test.js`, `create-pusher-client.test.js` |
| CP-38-07 | App Android de B en segundo plano con push activas | Llega una notificación push; al tocarla abre Notificaciones | 5a | Manual |
| CP-38-08 | A elimina «Cena»; B responde «Sí, eliminarlo» y, en otra prueba, «No, conservarlo» | Con sí se elimina el de B; con no queda como individual; no se puede responder dos veces | 5e | `integration/notificaciones.test.js`, `delete_offer_test.dart` |
| CP-38-09 | A elimina «Bruno»; B responde «Sí, eliminarlo» | Se elimina «Ana» con sus gastos, sin avisar a A | 5f | `integration/notificaciones.test.js`, `notificaciones.service.test.js` |
| CP-38-10 | A desvincula «Bruno» y B elige «Desvincular también» | «Ana» queda sin vínculo | 5d | Manual |
| CP-38-11 | B tiene el plan Gratis; A le envía un gasto | B no recibe aviso ni push y no ve la campana; `GET /notificaciones` responde `PLAN_NOTIFICATIONS_NOT_INCLUDED`; el gasto aparece en Compartidos para aceptar | 2b | `integration/planes.test.js`, `notificaciones.service.test.js`, `planes.service.test.js` |
| CP-38-12 | A paga 2 cuotas juntas de «Cena» y B confirma las 2 juntas | Un solo `pago.pendiente` para B y un solo `pago.confirmado` para A, que dicen que son 2 | 5g | `integration/notificaciones.test.js`, `avisos-de-pago.test.js`, `notifications.test.js`, `build_realtime_notification_test.dart` |
| CP-38-13 | A elimina «Cena» y B abre Compartidos | La pregunta está en «Necesita tu acción» y suma al contador; al responder desaparece | 5e | `integration/notificaciones.test.js`, `BajaCard.test.jsx`, `compartidos-actions.test.js`, `compartidos_page_test.dart` |
| CP-38-14 | Entrar en un Android recién instalado con una cuenta Gratis y después con una Pago | El permiso se pide recién con la cuenta Pago; si está bloqueado, Notificaciones ofrece «Activar» | 5h | Manual |
| CP-38-15 | Dana, invitada por A, inicia sesión por primera vez | A recibe el aviso `invitacion.aceptada` con el nombre de Dana; tocarlo abre la entidad vinculada | Eventos | `invitaciones.service.test.js`, `notifications.test.js`, `build_realtime_notification_test.dart`, `notification_target_test.dart` |

### CU-40 — Retirar pago compartido

RF-CMP-12, RF-PAG-09 · Precondición: A registró un pago pendiente de «Cena».

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-40-01 | A lo retira desde «esperando» | Queda retirado y B recibe `pago.retirado` | FP | `integration/compartidos.test.js`, `pagos-compartidos.service.test.js` |
| CP-40-02 | B intenta retirarlo | Lo impide | 1a | `integration/compartidos.test.js` |

### CU-41 — Pedir reversión de un pago compartido

RF-PAG-09, RF-CMP-13 · Precondición: «Cena» tiene un pago confirmado sin reversión pendiente.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-41-01 | A pide revertirlo | Las cuotas no cambian; B recibe `pago.reversion_solicitada` | FP | `integration/compartidos.test.js` |
| CP-41-02 | Pedirla dos veces, también a la vez | Se registra una sola | 3a | `integration/compartidos.test.js`, `pagos-compartidos.service.test.js` |
| CP-41-03 | C intenta pedirla | Lo impide | 3b | `pagos-compartidos.service.test.js` |

### CU-42 — Responder reversión de un pago

RF-CMP-14, RF-CMP-20 · Precondición: A pidió revertir un pago de «Cena».

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-42-01 | B la acepta y confirma | La cuota vuelve a impaga en los dos gastos con un reembolso en cada uno | FP | `integration/compartidos.test.js`, `e2e/compartidos.spec.js`, `ReversionCard.test.jsx` |
| CP-42-02 | B la rechaza | El pago se mantiene y A recibe `pago.reversion_rechazada` | 1a | `integration/compartidos.test.js`, `ReversionCard.test.jsx` |
| CP-42-03 | A intenta aceptar su propio pedido | Lo impide | 1b | `integration/compartidos.test.js` |
| CP-42-04 | B acepta mientras A cancela | No revierte una solicitud cancelada | 3a | `integration/compartidos.test.js` |

### CU-43 — Cancelar pedido de reversión

RF-CMP-15 · Precondición: A pidió revertir un pago y B no respondió.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-43-01 | A lo cancela | El pago queda confirmado y B recibe `pago.reversion_cancelada` | FP | `pagos-compartidos.service.test.js`, `ReversionCard.test.jsx` |
| CP-43-02 | B intenta cancelarlo | Lo impide | 1a | `pagos-compartidos.service.test.js` |

### CU-45 — Descartar gasto rechazado

RF-CMP-07, RF-CMP-16 · Precondición: B rechazó un gasto que le envió A.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-45-01 | A lo descarta y confirma | Deja de aparecer para los dos y no se puede restaurar | FP | `compartidos.service.test.js`, `EmitidoCard.test.jsx` |
| CP-45-02 | Descartar uno que no está rechazado, o que intenta B | Lo impide | 1a, 3a | `compartidos.service.test.js` |

### CU-46 — Pedir y responder edición de un gasto compartido

RF-CMP-18, RF-CMP-20, RF-GAS-15, RF-GAS-19 · Precondición: «Cena» está activa y sin otra edición pendiente.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-46-01 | A pide renombrar «Cena»; B aprueba | Hasta aprobar no cambia; después cambia en los dos y queda en los dos historiales | FP | `integration/notificaciones.test.js`, `ediciones-compartidas.service.test.js` |
| CP-46-02 | A pide cambiar el tipo; B aprueba | Cada parte queda con el tipo opuesto | FP 4 | `ediciones-compartidas.service.test.js` |
| CP-46-03 | B rechaza, o A cancela | Los gastos no cambian | 3a, 3b | `ediciones-compartidas.service.test.js` |
| CP-46-04 | Pedir una segunda edición o una sin cambios | Lo impide | Precondición | `ediciones-compartidas.service.test.js`, `shared-edit.test.js` |
| CP-46-05 | Pedir cambiar la moneda cuando la copia tiene pagos | Lo informa y no aplica nada | 2a | `ediciones-compartidas.service.test.js` |

### CU-48 — Compartir gasto existente

RF-CMP-19, RF-CTA-13 · Precondición: gasto activo de A en «Bruno» que nunca fue compartido.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-48-01 | A elige «Sincronizar con Bruno» y confirma | Se crea la copia con el tipo opuesto y las cuotas pagas vinculadas; los dos quedan pendientes hasta que B acepte | FP | `integration/compartidos.test.js`, `gastos.service.test.js` |
| CP-48-02 | C intenta compartir el gasto de A | `EXPENSE_NOT_SHAREABLE` o `NOT_AUTHORIZED` | 1a | `integration/compartidos.test.js` |
| CP-48-03 | El gasto está marcado en la sesión abierta | La confirmación avisa que el pago queda pendiente de B; la marca no cambia | 2b | `session-notice.test.js` |

### CU-57 — Retirar gasto compartido pendiente

RF-CMP-07, RF-CMP-21 · Precondición: A envió un gasto a B y B no respondió.

| ID | Escenario | Resultado esperado | Flujo | Automatización |
| --- | --- | --- | --- | --- |
| CP-57-01 | A lo retira y confirma | Se dan de baja las dos copias, se retiran los pagos de A y deja de estar pendiente para B | FP | `integration/compartidos.test.js`, `compartidos.service.test.js` |
| CP-57-02 | B intenta retirarlo | `NOT_AUTHORIZED` | 1a | `integration/compartidos.test.js` |
| CP-57-03 | B ya lo aceptó o lo rechazó | `EXPENSE_NOT_PENDING_APPROVAL`; un rechazado solo se descarta | 3a | `integration/compartidos.test.js`, `EmitidoCard.test.jsx` |

## 6. Casos de prueba no funcionales

| ID | RNF | Escenario | Resultado esperado | Automatización |
| --- | --- | --- | --- | --- |
| CP-RNF-01 | RNF-SEG-03 | Llamar a cualquier ruta fuera de `/auth`, `/health` y `/invitaciones/:token` sin token, con un token vencido o firmado con otro secreto | 401 en todos los casos | `routes.authorization.test.js`, `verify-token.test.js` |
| CP-RNF-02 | RNF-SEG-04 | C lee, paga, edita y borra gastos y entidades de A usando sus IDs | Rechazo en todas las operaciones | `integration/gastos.test.js` |
| CP-RNF-03 | RNF-SEG-05 | Comparar la respuesta con un email inexistente y con una contraseña incorrecta | Misma respuesta | `auth.service.test.js` |
| CP-RNF-04 | RNF-SEG-16 | Intentos simultáneos y desde otra IP; revisar la tabla de contadores | No superan el límite; el bloqueo es por IP; no hay emails ni IPs en texto plano | `integration/auth.test.js` |
| CP-RNF-05 | RNF-SEG-17 | Cambiar la contraseña y usar el token anterior | 401 con el token anterior | `integration/auth.test.js` |
| CP-RNF-06 | RNF-SEG-11 | Revisar los encabezados de cualquier respuesta de la API | No hay `X-Powered-By` | Manual |
| CP-RNF-07 | RNF-USA-03 | Provocar el mismo error dos veces en menos de 4 segundos en la web | Se muestra una sola vez | `error-handler.test.js` |
| CP-RNF-08 | RNF-USA-05 | Recorrer eliminar, desvincular, cerrar sesión y descartar sesión de pago | Todas piden confirmación | `use-dialog-store.test.js`; resto: Manual |
| CP-RNF-09 | RNF-USA-09 | Recorrer todas las pantallas en tema claro y oscuro | Sin textos ilegibles ni fondos sin variante | Manual |
| CP-RNF-10 | RNF-USA-11 | Cargar datos en un formulario y cerrarlo sin guardar | Pide confirmar el descarte | Manual |
| CP-RNF-11 | RNF-REN-01 | Navegar entre pantallas durante 5 minutos mirando las peticiones | Una consulta de cotizaciones cada 5 minutos como máximo | `exchange_rates_cubit_test.dart` |
| CP-RNF-12 | RNF-REN-07 | Volver al dashboard ya visitado | Se pinta de inmediato y revalida en segundo plano | `use-screen-cache-store.test.js` |
| CP-RNF-13 | RNF-REN-08 | Carga con 25 conexiones simultáneas (`npm run evidence:load` en el repo de la API) | Percentil 97,5 menor a 500 ms y sin errores | [evidencias/carga.json](evidencias/carga.json) |
| CP-RNF-14 | RNF-DIS-04, RNF-DIS-06 | Web sin `VITE_PUSHER_*` y sin `VITE_FIREBASE_*` | Arranca y funciona; el botón de Google queda deshabilitado | `create-pusher-client.test.js`, `create-firebase-auth.test.js` |
| CP-RNF-15 | RNF-DIS-07 | Cortar la conexión de la app durante una petición y restablecerla | La petición se reintenta sola | Manual |
| CP-RNF-16 | RNF-DIS-10 | Detener PostgreSQL con la API en marcha y volver a iniciarlo | `/health` responde 503 y la API vuelve sin reiniciarse | `health.test.js`, [evidencias/recuperacion.json](evidencias/recuperacion.json) |
| CP-RNF-17 | RNF-DIS-08, RNF-INT-06 | Cortar la base durante pagos simultáneos | Ningún pago confirmado se pierde ni se duplica | `integration/concurrency.test.js`, [evidencias/recuperacion.json](evidencias/recuperacion.json) |
| CP-RNF-18 | RNF-POR-05 | Recorrer las pantallas a 360 px, en tablet y en escritorio | Sin desbordes horizontales; debajo de 1024 px el menú es un panel | `e2e/overflow.spec.js` |
| CP-RNF-19 | RNF-LOC-01, RNF-LOC-02 | Comparar los catálogos de idioma de la web | Las mismas claves, placeholders y etiquetas en español e inglés | `locale-catalog.test.js` |
| CP-RNF-20 | RNF-LOC-04 | Escribir `1234567,5` en un campo de monto | Se muestra `1.234.567,5` mientras se escribe | `amount-input.test.js`, `amount_input_formatter_test.dart` |
| CP-RNF-21 | RNF-POR-02 | Ejecutar la app en Android y en iOS | Funciona en las dos plataformas | `integration_test/shared_flow_test.dart` (Android); iOS: Manual |
| CP-RNF-22 | RNF-SEG-07 | Iniciar sesión en la web y revisar `localStorage`, `document.cookie` y la cookie | El token no aparece en ningún lado accesible para la página; la cookie es `HttpOnly` y `SameSite=Strict` | `e2e/auth.spec.js`, `web-session.test.js` |
| CP-RNF-23 | RNF-SEG-07 | Mandar la cookie sin `X-Session-Id`, o con el de otra sesión (otra pestaña inició sesión con otra cuenta) | 401; la pestaña vieja vuelve al inicio de sesión | `web-session.test.js`, `e2e/auth.spec.js` |
| CP-RNF-24 | RNF-SEG-16 | Declarar una IP en `X-Web-Client-Ip` sin el secreto del proxy | Se ignora y se cuenta la IP de la conexión | `client-ip.test.js`, `middleware.test.js` |

## Registro de ejecución

Cada ejecución manual se registra en una copia de esta tabla, fuera del repositorio, con la fecha y la versión probada. Los resultados medidos que se conservan van a [evidencias/](evidencias/README.md).

| Fecha | Versión | Cliente y entorno | CP ejecutados | Fallidos | Observaciones |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Cómo se mantiene

- Un caso de uso nuevo o un flujo alternativo nuevo suma sus casos con el siguiente número libre de su CU. Los IDs no se reutilizan: un caso eliminado deja su número vacante.
- Si cambia un flujo, se actualizan el escenario y el resultado esperado de sus casos.
- Si se agrega o se borra una prueba automatizada que cubre un caso, se actualiza su columna **Automatización** y las secciones 3 y 4 de [trazabilidad.md](trazabilidad.md).
