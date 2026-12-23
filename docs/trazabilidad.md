# Trazabilidad

Relaciona cada requerimiento con los casos de uso que lo realizan, con el código que lo implementa en los tres proyectos y con las pruebas que lo verifican. Sirve para saber, ante un cambio, qué se ve afectado, y para comprobar que ningún requerimiento queda sin implementar ni sin verificar.

| Sección | Relación |
| --- | --- |
| [1. Requerimientos funcionales → casos de uso](#1-requerimientos-funcionales--casos-de-uso) | `RF` → `CU` |
| [2. Casos de uso → implementación](#2-casos-de-uso--implementación) | `CU` → `RF`, pantalla web, pantalla de la app, endpoints de la API |
| [3. Casos de uso → pruebas](#3-casos-de-uso--pruebas) | `CU` → pruebas de la API, la web y la app |
| [4. Requerimientos no funcionales → implementación y verificación](#4-requerimientos-no-funcionales--implementación-y-verificación) | `RNF` → dónde se cumple y cómo se verifica |
| [5. Cobertura](#5-cobertura) | Resumen y huecos conocidos |

## Cómo leerla

- Los textos completos de cada requerimiento y caso de uso están en [requerimientos-funcionales.md](requerimientos-funcionales.md), [requerimientos-no-funcionales.md](requerimientos-no-funcionales.md) y [casos-de-uso.md](casos-de-uso.md). Acá solo hay un nombre corto.
- **Web**: ruta y carpeta, relativas a `src/` del repo `web-plataformas-de-desarrollo`.
- **App**: carpeta o archivo, relativos a `lib/` del repo `app_expense_manager`, salvo los que empiezan con `packages/`.
- **API**: método y ruta, sin el prefijo `/api`, del repo `api-plataformas-desarrollo`. Los archivos de la API son relativos a la raíz de ese repo.
- **Pruebas**: se nombra el archivo. Dónde está cada tipo:

| Proyecto | Tipo | Ubicación |
| --- | --- | --- |
| API | Unitarias | `tests/` |
| API | Integración por HTTP con PostgreSQL | `tests/integration/` |
| Web | Unitarias y de componentes | junto al archivo que prueban, dentro de `src/` |
| Web | Flujos completos en navegador | `e2e/` |
| App | Lógica y widgets | `test/` y `packages/em_services/test/` |
| App | Flujo completo en emulador | `integration_test/` |

Las pruebas listadas son las que ejercitan ese caso de uso de forma directa. Que un caso de uso tenga pruebas no significa que cubran todos sus flujos alternativos: el detalle por flujo, con los casos que se ejecutan a mano, está en [casos-de-prueba.md](casos-de-prueba.md).

## 1. Requerimientos funcionales → casos de uso

La columna **CU** es la misma de [requerimientos-funcionales.md](requerimientos-funcionales.md). Un `RF` sin caso de uso es una regla transversal: dónde se cumple está en la tabla de abajo de cada módulo.

### AUT — Autenticación

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-AUT-01 | Registro con nombre, email y contraseña | CU-01, CU-50 |
| RF-AUT-02 | Email único al registrarse | CU-01 |
| RF-AUT-03 | Inicio de sesión con email y contraseña | CU-02, CU-50 |
| RF-AUT-04 | Inicio de sesión con Google | CU-03 |
| RF-AUT-05 | Vincular Google a una cuenta existente | CU-03 |
| RF-AUT-06 | Token y datos del usuario al autenticarse | CU-02, CU-03 |
| RF-AUT-07 | Pantallas y operaciones protegidas por sesión | CU-51 |
| RF-AUT-08 | Cerrar sesión | CU-04 |
| RF-AUT-09 | Cierre de sesión automático ante un 401 | CU-02 |
| RF-AUT-10 | Una cuenta por email, con varios métodos de acceso | CU-01, CU-02, CU-03, CU-49 |
| RF-AUT-11 | Cerrar sesión en todos los dispositivos | CU-04 |
| RF-AUT-12 | Límite de intentos (`TOO_MANY_ATTEMPTS`) | CU-01, CU-02, CU-03, CU-49, CU-50, CU-51, CU-53 |
| RF-AUT-13 | Reenviar el mail de verificación | CU-50 |
| RF-AUT-14 | Recuperar la contraseña | CU-51 |
| RF-AUT-15 | Paso a Firebase de las contraseñas anteriores | CU-02 |
| RF-AUT-16 | Aceptar términos y privacidad al registrarse | CU-01, CU-03, CU-55 |

| RF transversal | Web | App | API | Pruebas |
| --- | --- | --- | --- | --- |
| RF-AUT-07 | `guards/ProtectedRoute.jsx`; interceptor de 401 en `services/api.js` | Redirección del router (`app_core/app_router.dart`) | `makeVerifyToken()` en `routes/index.js` | `routes.authorization.test.js`, `verify-token.test.js` |

### CFG — Configuración del usuario

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-CFG-01 | Ver perfil | CU-05 |
| RF-CFG-02 | Moneda preferida | CU-06 |
| RF-CFG-03 | Sueldo y su moneda | CU-07 |
| RF-CFG-04 | Tema de la interfaz | CU-39 |
| RF-CFG-05 | Tutorial de bienvenida | CU-44 |
| RF-CFG-06 | Idioma de la interfaz | CU-47 |
| RF-CFG-07 | Definir o cambiar la contraseña | CU-49 |
| RF-CFG-08 | Política de privacidad pública | CU-52 |
| RF-CFG-09 | Eliminar la cuenta | CU-53 |
| RF-CFG-10 | Página pública `/eliminar-cuenta` | CU-54 |
| RF-CFG-11 | Términos y condiciones públicos | CU-55 |
| RF-CFG-12 | Recorrido guiado del dashboard | CU-58 |

### DSH — Dashboard

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-DSH-01 | Gastos activos agrupados por entidad | CU-08 |
| RF-DSH-02 | Orden de entidades y gastos | CU-08 |
| RF-DSH-03 | Entidades sin gastos activos | CU-08 |
| RF-DSH-04 | Totales y balance por moneda | CU-08, CU-23 |
| RF-DSH-05 | Filtros del dashboard | CU-08 |
| RF-DSH-06 | Conversión a la moneda preferida (BCRA) | CU-08 |
| RF-DSH-07 | Gráficos por sesión de pago | CU-08 |
| RF-DSH-08 | Compartidos pendientes en el dashboard | CU-08, CU-32, CU-33, CU-34 |
| RF-DSH-09 | Copiar el resumen de una entidad | CU-31 |
| RF-DSH-10 | Acciones rápidas desde el dashboard | CU-08, CU-13, CU-17, CU-23, CU-24 |
| RF-DSH-11 | Exportar el resumen a Excel | CU-31 |

### ENT — Entidades financieras

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-ENT-01 | Listar y buscar entidades | CU-09 |
| RF-ENT-02 | Crear entidad con nombre único | CU-10 |
| RF-ENT-03 | Crear una entidad ya vinculada | CU-10, CU-15, CU-60 |
| RF-ENT-04 | Renombrar entidad | CU-11 |
| RF-ENT-05 | Eliminar entidad (baja lógica) | CU-12, CU-53 |
| RF-ENT-06 | Entidad favorita | CU-13 |
| RF-ENT-07 | Detalle de entidad | CU-14, CU-56 |
| RF-ENT-08 | Historial de la entidad | CU-14 |
| RF-ENT-09 | Vincular una entidad a otro usuario | CU-15, CU-60 |
| RF-ENT-10 | Desvincular una entidad | CU-15 |
| RF-ENT-11 | Ver y restaurar gastos eliminados | CU-16 |
| RF-ENT-12 | Solo entidades propias | Transversal |
| RF-ENT-13 | Ver y restaurar entidades eliminadas | CU-09 |
| RF-ENT-14 | Alias de Mercado Pago | CU-14 |
| RF-ENT-15 | Buscar gastos en el detalle de entidad | CU-14, CU-16 |
| RF-ENT-16 | Ayuda «?» que explica qué es una entidad | CU-10, CU-17 |
| RF-ENT-17 | Invitar a una persona sin cuenta | CU-60, CU-01, CU-02, CU-03, CU-09, CU-10, CU-12, CU-14, CU-15, CU-17, CU-19, CU-38, CU-53 |

| RF transversal | Web | App | API | Pruebas |
| --- | --- | --- | --- | --- |
| RF-ENT-12 | — | — | Filtro por `userId` del token en services y repositories | `routes.authorization.test.js`, `entidades-financieras.service.test.js` |

### GAS — Gastos

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-GAS-01 | Crear gasto | CU-17 |
| RF-GAS-02 | Cuotas ya pagas al crear | CU-17 |
| RF-GAS-03 | Crear la entidad junto con el gasto | CU-10, CU-17 |
| RF-GAS-04 | Pagar con otra entidad | CU-17 |
| RF-GAS-05 | Gasto en entidad vinculada: nace pendiente | CU-17 |
| RF-GAS-06 | Crear un gasto postergado | CU-17, CU-23 |
| RF-GAS-07 | Detalle de gasto | CU-18 |
| RF-GAS-08 | Editar gasto | CU-19 |
| RF-GAS-09 | Eliminar gasto | CU-20 |
| RF-GAS-10 | Restaurar un gasto eliminado | CU-16 |
| RF-GAS-11 | Postergar gasto | CU-23 |
| RF-GAS-12 | Gasto favorito | CU-24 |
| RF-GAS-13 | Historial de movimientos del gasto | CU-18 |
| RF-GAS-14 | Solo gastos de entidades propias | Transversal |
| RF-GAS-15 | Campos bloqueados al editar | CU-19, CU-46 |
| RF-GAS-16 | Mover un gasto a otra entidad | CU-19 |
| RF-GAS-17 | Campos obligatorios del gasto | CU-17, CU-19 |
| RF-GAS-18 | Monto por cuota | CU-17, CU-19 |
| RF-GAS-19 | Pausar y reanudar gasto | CU-46, CU-56 |
| RF-GAS-20 | Gasto fijo de monto variable | CU-17, CU-19 |

| RF transversal | Web | App | API | Pruebas |
| --- | --- | --- | --- | --- |
| RF-GAS-14 | — | — | Control de pertenencia en `gastos.service.js` (`NOT_AUTHORIZED`) | `integration/gastos.test.js` («pertenencia»), `gastos.service.test.js` |

### PAG — Pagos y cobros

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-PAG-01 | Pago directo o diferido de una cuota | CU-21 |
| RF-PAG-02 | En el dashboard, pagar requiere sesión abierta | CU-21, CU-27 |
| RF-PAG-03 | Pago directo desde el detalle de gasto | CU-21 |
| RF-PAG-05 | El pago directo no entra en la sesión | CU-21 |
| RF-PAG-06 | Un gasto postergado no se marca | CU-21, CU-23, CU-27 |
| RF-PAG-07 | Tope de pagos según las cuotas | CU-21, CU-27 |
| RF-PAG-08 | Pago compartido pendiente de confirmación | CU-21, CU-27, CU-28, CU-36 |
| RF-PAG-09 | Revertir un pago | CU-22, CU-40, CU-41 |
| RF-PAG-10 | Pagar en lote los gastos de una entidad | CU-27 |
| RF-PAG-11 | Comentario del pago directo | CU-21 |
| RF-PAG-12 | Pagar varias cuotas a la vez | CU-21 |
| RF-PAG-13 | Monto pagado de un gasto variable | CU-21, CU-27, CU-28 |

### CAT — Categorías

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-CAT-01 | Listar categorías | CU-25 |
| RF-CAT-02 | Crear categoría | CU-25 |
| RF-CAT-03 | Asignar categorías a un gasto | CU-17, CU-19 |

### CTA — Sesión de pago

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-CTA-01 | Iniciar sesión de pago (una por usuario) | CU-26 |
| RF-CTA-02 | Sesión guardada en el servidor | CU-26 |
| RF-CTA-03 | Marcar y desmarcar gastos | CU-27 |
| RF-CTA-04 | Indicador de sesión abierta | CU-26, CU-27 |
| RF-CTA-05 | Finalizar: registrar los pagos marcados | CU-28 |
| RF-CTA-06 | Finalizar: generar el snapshot | CU-28, CU-30 |
| RF-CTA-07 | Finalizar: liberar los postergados | CU-28 |
| RF-CTA-08 | Descartar la sesión | CU-29 |
| RF-CTA-09 | Historial de sesiones | CU-30 |
| RF-CTA-10 | Copiar el resumen de un snapshot | CU-31 |
| RF-CTA-11 | No finalizar una sesión vacía | CU-28 |
| RF-CTA-12 | Estado actual de los pagos en el snapshot | CU-30 |
| RF-CTA-13 | La sesión solo condiciona el dashboard | CU-19, CU-20, CU-21, CU-22, CU-48, CU-56 |
| RF-CTA-14 | Pago parcial de una entidad | CU-27, CU-28, CU-30 |

### CMP — Gastos compartidos

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-CMP-01 | Gasto compartido pendiente de aprobación | CU-17 |
| RF-CMP-02 | Ver compartidos recibidos y emitidos | CU-32 |
| RF-CMP-03 | Aprobar un gasto recibido | CU-33 |
| RF-CMP-04 | Vinculación automática al aprobar | CU-33 |
| RF-CMP-05 | Rechazar un gasto recibido | CU-34 |
| RF-CMP-06 | Reintentar un gasto rechazado | CU-35 |
| RF-CMP-07 | Solo el receptor aprueba o rechaza | CU-33, CU-34, CU-35, CU-45, CU-57 |
| RF-CMP-08 | Confirmar un pago pendiente | CU-28, CU-36 |
| RF-CMP-09 | Rechazar un pago pendiente | CU-37 |
| RF-CMP-10 | Quien paga no confirma su propio pago | CU-36, CU-37 |
| RF-CMP-11 | Contadores de pendientes | CU-32 |
| RF-CMP-12 | Retirar un pago compartido pendiente | CU-22, CU-40 |
| RF-CMP-13 | Pedir la reversión de un pago confirmado | CU-22, CU-41 |
| RF-CMP-14 | Responder una solicitud de reversión | CU-42 |
| RF-CMP-15 | Cancelar un pedido de reversión | CU-43 |
| RF-CMP-16 | Descartar un gasto rechazado | CU-45 |
| RF-CMP-17 | Un gasto rechazado no se paga ni se marca | CU-21, CU-27, CU-28 |
| RF-CMP-18 | Pedir y responder la edición de un gasto compartido | CU-46, CU-56 |
| RF-CMP-19 | Compartir un gasto existente | CU-48 |
| RF-CMP-20 | Responder fuera de Compartidos | CU-14, CU-33, CU-34, CU-36, CU-37, CU-42, CU-46 |
| RF-CMP-21 | Retirar un gasto compartido no aceptado | CU-57 |
| RF-CMP-22 | Editar un gasto compartido no aceptado o rechazado | CU-19 |

### NOT — Notificaciones en tiempo real

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-NOT-01 | Eventos que se notifican en tiempo real | CU-38, CU-60 |
| RF-NOT-02 | Pantallas que se actualizan al recibir un evento | CU-38 |
| RF-NOT-03 | Canal privado por usuario | CU-38 |
| RF-NOT-04 | Notificaciones push en Android | CU-38 |
| RF-NOT-05 | Campana e historial de notificaciones | CU-38 |
| RF-NOT-06 | Aviso cuando se pierde el vínculo | CU-15, CU-38 |
| RF-NOT-07 | Ofrecer eliminar el gasto que la otra parte eliminó | CU-32, CU-38 |

### PLN — Planes

| RF | Requerimiento | CU |
| --- | --- | --- |
| RF-PLN-01 | Plan Gratis o Pago, cambio manual y consulta del plan | CU-59 |
| RF-PLN-02 | Límites del plan Gratis: entidades, gastos activos y categorías | CU-10, CU-17, CU-25 |
| RF-PLN-03 | Notificaciones solo en Pago | CU-38, CU-59 |
| RF-PLN-04 | Historial de sesiones de 3 meses en Gratis | CU-30, CU-08 |
| RF-PLN-05 | Solo el gráfico por categoría en Gratis | CU-08, CU-14 |
| RF-PLN-06 | Tarjeta «Tu plan» en Configuración | CU-59, CU-61 |
| RF-PLN-07 | Premio por invitaciones: 1 mes de plan Pago cada 3 invitaciones efectivas | CU-61, CU-59, CU-60 |

## 2. Casos de uso → implementación

La columna **RF** se obtiene invirtiendo la tabla de la sección 1 y coincide con el campo *Requerimientos* de cada caso de uso.

| CU | Nombre | RF | Web | App | API |
| --- | --- | --- | --- | --- | --- |
| CU-01 | Registrarse | RF-AUT-01, RF-AUT-02, RF-AUT-10, RF-AUT-12, RF-AUT-16, RF-ENT-17 | `/register` · `pages/auth/Register/`; `/invitacion/:token` (`InvitationBanner`) | `layout/auth/register_page.dart` | POST `/auth/register`, GET `/invitaciones/:token` |
| CU-02 | Iniciar sesión con email | RF-AUT-03, RF-AUT-06, RF-AUT-09, RF-AUT-10, RF-AUT-12, RF-AUT-15, RF-ENT-17 | `/login` · `pages/auth/Login/` | `layout/auth/login_page.dart` | POST `/auth/login` |
| CU-03 | Iniciar sesión con Google | RF-AUT-04, RF-AUT-05, RF-AUT-06, RF-AUT-10, RF-AUT-12, RF-AUT-16, RF-ENT-17 | `/login` · `pages/auth/Login/`, `lib/firebase.js` | `layout/auth/login_page.dart`, `packages/em_firebase_providers/` | POST `/auth/firebase-login` |
| CU-04 | Cerrar sesión | RF-AUT-08, RF-AUT-11 | `components/Sidebar.jsx`; `pages/configuracion/` (`SesionesCard`) | `layout/configuracion/` (cerrar sesión, cerrar todas) | POST `/auth/logout` (web), POST `/user/sessions/revoke` (todas las sesiones) |
| CU-05 | Ver perfil | RF-CFG-01 | `pages/configuracion/` (`PerfilCard`) | `layout/configuracion/` (tarjeta de perfil) | — (datos del inicio de sesión) |
| CU-06 | Cambiar moneda preferida | RF-CFG-02 | `pages/configuracion/` (`PreferenciasCard`) | `layout/configuracion/` (tarjeta de moneda) | PUT `/user/preferred-currency` |
| CU-07 | Registrar sueldo | RF-CFG-03 | `pages/configuracion/` (`SueldoCard`) | `layout/configuracion/` (tarjeta de sueldo) | PUT, DELETE `/user/sueldo` |
| CU-08 | Consultar dashboard | RF-DSH-01, RF-DSH-02, RF-DSH-03, RF-DSH-04, RF-DSH-05, RF-DSH-06, RF-DSH-07, RF-DSH-08, RF-DSH-10, RF-PLN-04, RF-PLN-05 | `/app/dashboard` · `pages/dashboard/` | `layout/dashboard/` | GET `/dashboard`, GET `/settlement/chart-history`; cotizaciones del BCRA (`services/api-bcra.js`) |
| CU-09 | Listar y buscar entidades | RF-ENT-01, RF-ENT-13, RF-ENT-17 | `/app/entidades` · `pages/entidades_financieras/` | `layout/entidades/` | GET `/entidades-financieras`, PUT `/entidades-financieras/:id/restaurar` |
| CU-10 | Crear entidad | RF-ENT-02, RF-ENT-03, RF-ENT-16, RF-GAS-03, RF-PLN-02, RF-ENT-17 | `pages/entidades_financieras/` (`NewEntityModal`) | `layout/entidades/` | POST `/entidades-financieras` |
| CU-11 | Renombrar entidad | RF-ENT-04 | `pages/detalle_entidad/` (`EditEntityModal`) | `layout/entidad_detalle/` | PUT `/entidades-financieras/:id` |
| CU-12 | Eliminar entidad | RF-ENT-05, RF-ENT-17 | `pages/detalle_entidad/` | `layout/entidad_detalle/` | DELETE `/entidades-financieras/:id` |
| CU-13 | Marcar entidad como favorita | RF-DSH-10, RF-ENT-06 | `pages/entidades_financieras/`, `pages/dashboard/` | `layout/entidades/`, `layout/dashboard/` | PUT `/entidades-financieras/:id/favorito` |
| CU-14 | Ver detalle de entidad | RF-ENT-07, RF-ENT-08, RF-ENT-14, RF-ENT-15, RF-CMP-20, RF-PLN-05, RF-ENT-17 | `/app/entidades/:id` · `pages/detalle_entidad/` | `layout/entidad_detalle/` | GET `/entidades-financieras/:id`, `/:id/gastos`, `/:id/movements`; PUT `/:id/alias-mercado-pago`; GET `/dashboard?entity_id=` |
| CU-15 | Vincular / desvincular usuario | RF-ENT-03, RF-ENT-09, RF-ENT-10, RF-NOT-06, RF-ENT-17 | `pages/detalle_entidad/` (`LinkUserDialog`) | `layout/entidad_detalle/` | PUT, DELETE `/entidades-financieras/:id/vincular-usuario`; POST `/entidades-financieras/:id/invitacion` |
| CU-16 | Ver gastos eliminados | RF-ENT-11, RF-ENT-15, RF-GAS-10 | `pages/detalle_entidad/` (`DeletedGastoRow`) | `layout/entidad_detalle/` | GET `/entidades-financieras/:id/gastos?estado=`, POST `/gastos/:id/restaurar` |
| CU-17 | Crear gasto | RF-DSH-10, RF-GAS-01, RF-GAS-02, RF-GAS-03, RF-GAS-04, RF-GAS-05, RF-GAS-06, RF-GAS-17, RF-GAS-18, RF-GAS-20, RF-CAT-03, RF-CMP-01, RF-ENT-16, RF-PLN-02, RF-ENT-17 | `components/modals/Expenses/` | `widgets/new_expense_sheet.dart` | POST `/gastos` |
| CU-18 | Ver detalle de gasto | RF-GAS-07, RF-GAS-13 | `/app/gastos/:id` · `pages/detalle_gasto/` | `layout/gasto_detalle/` | GET `/gastos/:id`, GET `/gastos/:id/movements` |
| CU-19 | Editar gasto | RF-GAS-08, RF-GAS-15, RF-GAS-16, RF-GAS-17, RF-GAS-18, RF-GAS-20, RF-CAT-03, RF-CTA-13, RF-CMP-22, RF-ENT-17 | `components/modals/Expenses/`; `pages/detalle_gasto/` (`TransferExpenseModal`) | `widgets/new_expense_sheet_edit_expense_sheet.dart`, `widgets/new_expense_sheet_transfer_expense_sheet.dart` | PUT `/gastos/:id`, PUT `/gastos/:id/categorias` |
| CU-20 | Eliminar gasto | RF-GAS-09, RF-CTA-13 | `pages/detalle_gasto/` (`DeleteExpenseModal`) | `layout/gasto_detalle/` | DELETE `/gastos/:id` |
| CU-21 | Pagar o cobrar cuota | RF-PAG-01, RF-PAG-02, RF-PAG-03, RF-PAG-05, RF-PAG-06, RF-PAG-07, RF-PAG-08, RF-PAG-11, RF-PAG-12, RF-PAG-13, RF-CTA-13, RF-CMP-17 | `components/modals/ConfirmPaymentModal/`; `pages/detalle_gasto/`, `pages/detalle_entidad/`, `pages/dashboard/` | `widgets/payment_confirm_dialog.dart`, `widgets/paid_amount_field.dart` | POST `/gastos/:id/settle-quota`, POST `/gastos/settle-lote` |
| CU-22 | Revertir un pago | RF-PAG-09, RF-CTA-13, RF-CMP-12, RF-CMP-13 | `pages/detalle_gasto/` | `layout/gasto_detalle/` | POST `/gastos/:id/pagos/:movementId/revertir`, POST `/gastos/:id/refund-cuota` |
| CU-23 | Postergar gasto | RF-DSH-04, RF-DSH-10, RF-GAS-06, RF-GAS-11, RF-PAG-06 | `pages/dashboard/`, `pages/detalle_gasto/` | `layout/dashboard/`, `layout/gasto_detalle/` | PUT `/gastos/:id/postergar` |
| CU-24 | Marcar gasto como favorito | RF-DSH-10, RF-GAS-12 | `pages/dashboard/`, `pages/detalle_gasto/` | `layout/dashboard/`, `layout/gasto_detalle/` | PUT `/gastos/:id/favorito` |
| CU-25 | Gestionar categorías | RF-CAT-01, RF-CAT-02, RF-PLN-02 | `components/modals/Expenses/` | `widgets/new_expense_sheet_category_picker_sheet.dart` | GET, POST `/categorias`; PUT `/gastos/:id/categorias` |
| CU-26 | Iniciar sesión de pago | RF-CTA-01, RF-CTA-02, RF-CTA-04 | `pages/dashboard/` (`SettlementToggle`, `SettlementBar`); `store/use-settlement-store.js` | `layout/dashboard/` | GET, POST `/settlement/session` |
| CU-27 | Marcar o desmarcar gastos | RF-PAG-02, RF-PAG-06, RF-PAG-07, RF-PAG-08, RF-PAG-10, RF-PAG-13, RF-CTA-03, RF-CTA-04, RF-CTA-14, RF-CMP-17 | `pages/dashboard/` (`SplitButton`, `PartialPaymentModal`); `store/use-settlement-store.js` | `layout/dashboard/` | PUT `/settlement/session/items`, PUT `/settlement/session/partials`, POST `/gastos/settle-lote` |
| CU-28 | Finalizar sesión de pago | RF-PAG-08, RF-PAG-13, RF-CTA-05, RF-CTA-06, RF-CTA-07, RF-CTA-11, RF-CTA-14, RF-CMP-08, RF-CMP-17 | `pages/dashboard/` (`SettlementBar`) | `layout/dashboard/` | POST `/settlement/session/finish` |
| CU-29 | Descartar sesión | RF-CTA-08 | `pages/dashboard/` (`SettlementBar`) | `layout/dashboard/` | DELETE `/settlement/session` |
| CU-30 | Consultar historial de sesiones | RF-CTA-06, RF-CTA-09, RF-CTA-12, RF-CTA-14, RF-PLN-04 | `/app/settlement`, `/app/settlement/:id` · `pages/cuentas/` | `layout/settlement_history/` | GET `/settlement/snapshots`, GET `/settlement/snapshots/:id` |
| CU-31 | Compartir resumen por WhatsApp | RF-DSH-09, RF-DSH-11, RF-CTA-10 | `pages/dashboard/` (copiar resumen y exportar a Excel); `pages/detalle_entidad/`; `pages/cuentas/`; `components/ExportExcelButton.jsx` | `widgets/whatsapp_copy_button.dart`, `utils/summary_excel_export.dart` | GET `/dashboard?entity_id=` |
| CU-32 | Ver compartidos | RF-DSH-08, RF-CMP-02, RF-CMP-11, RF-NOT-07 | `/app/compartidos` · `pages/compartidos/` | `layout/compartidos/` | GET `/notificaciones/pendientes` |
| CU-33 | Aprobar gasto compartido | RF-DSH-08, RF-CMP-03, RF-CMP-04, RF-CMP-07, RF-CMP-20 | `components/compartidos/` (`AprobarModal`) | `widgets/approve_shared_expense_dialog.dart` | POST `/notificaciones/pendientes/:id/aprobar` |
| CU-34 | Rechazar gasto compartido | RF-DSH-08, RF-CMP-05, RF-CMP-07, RF-CMP-20 | `components/compartidos/` (`RecibidoCard`) | `widgets/reject_shared_expense_dialog.dart` | POST `/notificaciones/pendientes/:id/rechazar` |
| CU-35 | Reintentar gasto rechazado | RF-CMP-06, RF-CMP-07 | `pages/compartidos/` (`EmitidoCard`) | `layout/compartidos/` | POST `/notificaciones/pendientes/:id/reintentar` |
| CU-36 | Confirmar pago compartido | RF-PAG-08, RF-CMP-08, RF-CMP-10, RF-CMP-20 | `components/compartidos/` (`PagoCompartidoCard`) | `widgets/shared_payment_response.dart` | POST `/notificaciones/pendientes/pagos/:movementId/confirmar` |
| CU-37 | Rechazar pago compartido | RF-CMP-09, RF-CMP-10, RF-CMP-20 | `components/compartidos/` (`PagoCompartidoCard`) | `widgets/shared_payment_response.dart` | POST `/notificaciones/pendientes/pagos/:movementId/rechazar` |
| CU-38 | Recibir notificaciones en tiempo real | RF-NOT-01, RF-NOT-02, RF-NOT-03, RF-NOT-04, RF-NOT-05, RF-NOT-06, RF-NOT-07, RF-PLN-03, RF-ENT-17 | `components/notifications/`, `components/Sidebar.jsx`, `hooks/use-pusher-channel.js`, `lib/pusher.js` | `layout/notificaciones/`, `notifications/` | GET `/notificaciones`, POST `/notificaciones/:id/leer`, `/leer-todas`, `/:id/eliminar-gasto`; POST `/user/realtime-auth`; GET `/user/push-token`; PUT `/user/push-language` |
| CU-39 | Elegir tema | RF-CFG-04 | `pages/configuracion/` (`AparienciaCard`); `utils/theme.js` | `layout/configuracion/` (apariencia) | — |
| CU-40 | Retirar pago compartido | RF-PAG-09, RF-CMP-12 | `components/compartidos/`, `pages/detalle_gasto/` | `layout/compartidos/`, `layout/gasto_detalle/` | POST `/notificaciones/pendientes/pagos/:movementId/retirar`; POST `/gastos/:id/pagos/:movementId/revertir` |
| CU-41 | Pedir reversión de un pago compartido | RF-PAG-09, RF-CMP-13 | `pages/detalle_gasto/` | `layout/gasto_detalle/` | POST `/gastos/:id/pagos/:movementId/revertir` |
| CU-42 | Responder reversión de un pago | RF-CMP-14, RF-CMP-20 | `components/compartidos/` (`ReversionCard`) | `widgets/pending_responses_section.dart` | POST `/notificaciones/pendientes/pagos/:movementId/reversion/aceptar` y `/rechazar` |
| CU-43 | Cancelar pedido de reversión | RF-CMP-15 | `components/compartidos/` (`ReversionCard`) | `layout/compartidos/` | POST `/notificaciones/pendientes/pagos/:movementId/reversion/cancelar` |
| CU-44 | Ver tutorial de bienvenida | RF-CFG-05 | `components/onboarding/`, `hooks/use-onboarding.js` | `layout/onboarding/` | — |
| CU-45 | Descartar gasto rechazado | RF-CMP-07, RF-CMP-16 | `pages/compartidos/` (`EmitidoCard`) | `layout/compartidos/` | POST `/notificaciones/pendientes/:id/descartar` |
| CU-46 | Pedir y responder edición de un gasto compartido | RF-GAS-15, RF-GAS-19, RF-CMP-18, RF-CMP-20 | `pages/detalle_gasto/` (`PendingEditBanner`); `pages/compartidos/` | `layout/gasto_detalle/` (banner de edición pendiente) | POST `/notificaciones/pendientes/gastos/:id/edicion`; POST `/notificaciones/pendientes/ediciones/:editId/aprobar`, `/rechazar`, `/cancelar` |
| CU-47 | Elegir idioma | RF-CFG-06 | `pages/configuracion/` (`IdiomaCard`); `i18n/` | `layout/configuracion/` (idioma) | PUT `/user/push-language` (idioma de los push) |
| CU-48 | Compartir gasto existente | RF-CTA-13, RF-CMP-19 | `pages/detalle_gasto/` | `layout/gasto_detalle/` | POST `/gastos/:id/compartir` |
| CU-49 | Definir o cambiar contraseña | RF-AUT-10, RF-AUT-12, RF-CFG-07 | `pages/configuracion/` (`PasswordCard`) | `layout/configuracion/` (contraseña) | GET `/user/password-status`, PUT `/user/password` |
| CU-50 | Verificar email | RF-AUT-01, RF-AUT-03, RF-AUT-12, RF-AUT-13 | `pages/auth/Login/` (`VerificationNotice`) | `layout/auth/` | POST `/auth/resend-verification` |
| CU-51 | Recuperar contraseña | RF-AUT-07, RF-AUT-12, RF-AUT-14 | `/forgot-password` · `pages/auth/ForgotPassword/` | `layout/auth/forgot_password_page.dart` | POST `/auth/forgot-password` |
| CU-52 | Consultar política de privacidad | RF-CFG-08 | `/privacidad` · `pages/privacidad/` | `layout/privacidad/` | — |
| CU-53 | Eliminar cuenta | RF-AUT-12, RF-CFG-09, RF-ENT-05, RF-ENT-17 | `pages/configuracion/` (`EliminarCuentaCard`, `EliminarCuentaDialog`) | `layout/configuracion/` (eliminar cuenta) | DELETE `/user` |
| CU-54 | Consultar cómo eliminar la cuenta | RF-CFG-10 | `/eliminar-cuenta` · `pages/eliminar_cuenta/` | — (página web pública) | — |
| CU-55 | Consultar términos y condiciones | RF-AUT-16, RF-CFG-11 | `/terminos` · `pages/terminos/` | `layout/terminos/` | — |
| CU-56 | Pausar y reanudar gasto | RF-ENT-07, RF-GAS-19, RF-CTA-13, RF-CMP-18 | `pages/detalle_gasto/`; `pages/detalle_entidad/` (`PausedGastoRow`) | `layout/gasto_detalle/`, `layout/entidad_detalle/` | POST `/gastos/:id/pausar`, POST `/gastos/:id/reanudar` |
| CU-57 | Retirar gasto compartido pendiente | RF-CMP-07, RF-CMP-21 | `pages/compartidos/` (`EmitidoCard`) | `layout/compartidos/` | POST `/notificaciones/pendientes/:id/retirar` |
| CU-58 | Ver recorrido guiado del dashboard | RF-CFG-12 | `pages/dashboard/` (`use-dashboard-tour.js`, `dashboard-tour-steps.js`), `store/use-onboarding-store.js`; `pages/configuracion/` (`TutorialCard`) | `layout/dashboard/` (`dashboard_tour_starter.dart`), `widgets/dashboard_tour_target.dart`, `packages/em_services/lib/src/services/onboarding/` | — |
| CU-59 | Consultar plan | RF-PLN-01, RF-PLN-03, RF-PLN-06, RF-PLN-07 | `pages/configuracion/` (`PlanCard`), `store/use-plan-store.js`, `hooks/use-plan.js`, `utils/plan.js` (`PLAN_PAYMENT_ALIAS`) | `layout/configuracion/` (tarjeta del plan, `_PlanPaymentAlias`), `utils/plan_access.dart` (`planPaymentAlias`), `packages/em_services/lib/src/services/plan/` | GET `/user/plan` |
| CU-60 | Invitar a una persona sin cuenta | RF-ENT-03, RF-ENT-09, RF-ENT-17, RF-NOT-01 | `components/invitations/`, `store/use-invitation-store.js`, `hooks/use-entity-invitation.js`, `utils/entity-invitation.js`; `/invitacion/:token` · `pages/auth/Register/` | `widgets/invitation_flows.dart`, `widgets/invite_unknown_email_dialog.dart`, `widgets/share_invitation_dialog.dart`, `widgets/pending_invitation_notice.dart`, `layout/entidades/`, `layout/entidad_detalle/` | POST `/entidades-financieras` (`invitar`), POST, DELETE `/entidades-financieras/:id/invitacion`, POST `/entidades-financieras/:id/invitacion/reenviar`, GET `/invitaciones/:token` |
| CU-61 | Ganar meses de plan pago por invitaciones | RF-PLN-07, RF-ENT-17, RF-NOT-01 | `pages/configuracion/` (`PlanCard`), `store/use-plan-store.js`, `hooks/use-plan.js`, `utils/plan.js` (`referralProgress`), `utils/notifications.js`, `components/Sidebar.jsx` | `lib/layout/configuracion` (`_PlanCard`, `_PlanReferrals`, `utils/referral_progress.dart`), `PlanCubit`, `PlanInfo`/`PlanReferrals` (`em_models`), `lib/notifications/` (`buildRealtimeNotification`, `notificationTarget`), `lib/layout/shell/app_shell.dart` | Al iniciar sesión (POST `/auth/login`, `/auth/firebase-login`); GET `/user/plan` (`referrals`, `bonus`); `npm run plan:set` |

## 3. Casos de uso → pruebas

| CU | Nombre | API | Web | App |
| --- | --- | --- | --- | --- |
| CU-01 | Registrarse | `auth.service.test.js`, `auth.controller.test.js`, `integration/auth.test.js`, `integration/invitaciones.test.js` | `RegisterForm.test.jsx`, `use-register-data.test.jsx`, `InvitationBanner.test.jsx` | `auth_form_error_text_test.dart` |
| CU-02 | Iniciar sesión con email | `auth.service.test.js`, `auth.controller.test.js`, `integration/auth.test.js`, `invitaciones.service.test.js` | `LoginForm.test.jsx`, `e2e/auth.spec.js` | `auth_form_error_text_test.dart`, `integration_test/shared_flow_test.dart` |
| CU-03 | Iniciar sesión con Google | `firebase-token.test.js`, `firebase-identity.test.js`, `auth.service.test.js` | `create-firebase-auth.test.js` | `auth_google_link_test.dart` |
| CU-04 | Cerrar sesión | `verify-token.test.js`, `web-session.test.js`, `user.password.test.js` | `e2e/auth.spec.js`, `use-auth-store.test.js` | `configuracion_sessions_test.dart` |
| CU-05 | Ver perfil | — | — | — |
| CU-06 | Cambiar moneda preferida | `user.controller.test.js` | — | `currency_type_test.dart` |
| CU-07 | Registrar sueldo | `user.controller.test.js` | `salary.test.js`, `apply-salary-raise.test.js` | `configuracion_sueldo_test.dart`, `salary_income_test.dart`, `salary_raise_test.dart` |
| CU-08 | Consultar dashboard | `dashboard.controller.test.js` | `dashboard-groups.test.js`, `stat-card-lines.test.js`, `chart-sessions.test.js`, `convert-currency.test.js`, `parse-exchange-rates.test.js`, `expense-filters.test.js`, `EntityPendingBar.test.jsx` | `dashboard_visibility_test.dart`, `dashboard_pending_test.dart`, `chart_data_test.dart`, `chart_history_cubit_test.dart`, `exchange_rates_test.dart`, `overall_balance_test.dart`, `expense_filters_test.dart`, `dashboard_page_test.dart` |
| CU-09 | Listar y buscar entidades | `entidades-financieras.controller.test.js`, `integration/gastos.test.js`, `integration/entidades.test.js` | `use-entities-store.test.js` | — |
| CU-10 | Crear entidad | `entidades-financieras.service.test.js`, `integration/entidades.test.js`, `integration/planes.test.js`, `entidades-financieras.invitaciones.test.js`, `integration/invitaciones.test.js`, `entidades-financieras.controller.test.js` | `NewEntityModal.test.jsx`, `use-invitation-store.test.js`, `InviteUnknownEmailDialog.test.jsx`, `email.test.js` | `entidades_crear_test.dart`, `entity_link_error_text_test.dart`, `entidades_invitaciones_test.dart`, `invite_unknown_email_dialog_test.dart`, `new_expense_sheet_test.dart`, `email_validation_test.dart` |
| CU-11 | Renombrar entidad | `entidades-financieras.operaciones.test.js` | — | — |
| CU-12 | Eliminar entidad | `entidades-financieras.operaciones.test.js`, `integration/gastos.test.js`, `integration/compartidos.test.js`, `integration/invitaciones.test.js` | — | — |
| CU-13 | Marcar entidad como favorita | `entidades-financieras.controller.test.js` | — | — |
| CU-14 | Ver detalle de entidad | `mercado-pago-alias.test.js`, `integration/paginacion.test.js` | `entity-expense-tabs.test.js`, `mercado-pago.test.js`, `paged-list.test.js` | `entidad_detalle_paging_test.dart`, `mercado_pago_alias_test.dart`, `entity_expense_placement_test.dart`, `entity_shared_pending_test.dart`, `paged_list_test.dart` |
| CU-15 | Vincular / desvincular usuario | `entidades-financieras.service.test.js`, `integration/entidades.test.js`, `integration/compartidos.test.js`, `integration/planes.test.js`, `entidades-financieras.invitaciones.test.js`, `entidades-financieras.controller.test.js`, `integration/invitaciones.test.js` | `use-entity-invitation.test.jsx`, `LinkUserDialog.test.jsx` | `entity_link_error_text_test.dart`, `entidad_detalle_invitacion_test.dart` |
| CU-16 | Ver gastos eliminados | `gastos.service.test.js`, `integration/paginacion.test.js`, `integration/planes.test.js` | `entity-expense-tabs.test.js` | — |
| CU-17 | Crear gasto | `gastos.service.test.js`, `gastos.controller.test.js`, `integration/gastos.test.js`, `integration/planes.test.js` | `validate-expense.test.js`, `installment-amounts.test.js`, `amount-input.test.js`, `NewExpenseModal.test.jsx`, `PendingInvitationExpenseNotice.test.jsx`, `entity-invitation.test.js` | `gasto_form_test.dart`, `expense_form_validation_test.dart`, `installment_amounts_test.dart`, `expense_form_error_text_test.dart`, `new_expense_sheet_test.dart`, `pending_invitation_expense_notice_test.dart` |
| CU-18 | Ver detalle de gasto | `gastos.controller.test.js`, `integration/paginacion.test.js` | `historial-eventos.test.js` | `movement_date_filter_test.dart` |
| CU-19 | Editar gasto | `gastos.service.test.js` | `validate-expense.test.js`, `expense-transfer.test.js`, `session-notice.test.js`, `PendingInvitationExpenseNotice.test.jsx` | `gasto_form_test.dart`, `session_notice_test.dart`, `pending_invitation_expense_notice_test.dart` |
| CU-20 | Eliminar gasto | `gastos.service.test.js`, `integration/compartidos.test.js` | `delete-expense-notice.test.js` | `delete_expense_notice_test.dart` |
| CU-21 | Pagar o cobrar cuota | `gastos.service.test.js`, `integration/gastos.test.js` | `ConfirmPaymentModal.test.jsx`, `payable-quotas.test.js`, `paid-amount.test.js`, `payment-comment.test.js` | `payable_quotas_test.dart`, `paid_amount_test.dart`, `payment_comment_test.dart` |
| CU-22 | Revertir un pago | `gastos.service.test.js`, `integration/compartidos.test.js` | `session-notice.test.js` | `session_notice_test.dart` |
| CU-23 | Postergar gasto | `gastos.service.test.js`, `settlement.service.test.js` | `use-settlement-store.test.js` | `settlement_cubit_test.dart` |
| CU-24 | Marcar gasto como favorito | `gastos.controller.test.js` | — | — |
| CU-25 | Gestionar categorías | `categorias.repository.test.js`, `integration/planes.test.js` | — | — |
| CU-26 | Iniciar sesión de pago | `settlement.service.test.js`, `integration/settlement.test.js` | `use-settlement-store.test.js`, `SettlementBar.test.jsx` | `settlement_cubit_test.dart` |
| CU-27 | Marcar o desmarcar gastos | `settlement.service.test.js`, `integration/settlement.test.js` | `use-settlement-store.test.js`, `SplitButton.test.jsx`, `partial-payment.test.js`, `paid-amount.test.js` | `settlement_cubit_test.dart`, `partial_payment_test.dart`, `paid_amount_test.dart` |
| CU-28 | Finalizar sesión de pago | `settlement.service.test.js`, `integration/settlement.test.js`, `integration/concurrency.test.js` | `use-settlement-store.test.js`, `e2e/settlement.spec.js` | `settlement_cubit_test.dart` |
| CU-29 | Descartar sesión | `settlement.service.test.js`, `integration/settlement.test.js` | `e2e/settlement.spec.js` | `settlement_cubit_test.dart` |
| CU-30 | Consultar historial de sesiones | `settlement.service.test.js`, `integration/paginacion.test.js`, `integration/planes.test.js` | `snapshot-totals.test.js`, `date-range.test.js` | — |
| CU-31 | Compartir resumen por WhatsApp | — | `copy-summary.test.js`, `build-whats-app-text.test.js`, `build-settlement-text.test.js`, `share-text.test.js`, `summary-xlsx.test.js` | `whatsapp_text_test.dart`, `settlement_text_test.dart`, `summary_xlsx_test.dart` |
| CU-32 | Ver compartidos | `compartidos.service.test.js`, `compartidos-emitidos.repository.test.js` | `group-by-entity.test.js`, `compartidos-pending.test.js`, `EmitidoCard.test.jsx`, `RecibidoCard.test.jsx`, `BajaCard.test.jsx`, `compartidos-actions.test.js` | `compartido_group_test.dart`, `compartidos_type_test.dart`, `expense_status_label_test.dart`, `compartidos_local_update_test.dart`, `compartidos_page_test.dart` |
| CU-33 | Aprobar gasto compartido | `compartidos.service.test.js`, `integration/compartidos.test.js` | `AprobarModal.test.jsx`, `RecibidoCard.test.jsx`, `received-paid-quotas.test.js`, `expense-approval.test.js`, `e2e/compartidos.spec.js` | `expense_approval_test.dart`, `compartidos_type_test.dart`, `integration_test/shared_flow_test.dart`, `compartidos_page_test.dart` |
| CU-34 | Rechazar gasto compartido | `compartidos.service.test.js` | `RecibidoCard.test.jsx`, `e2e/compartidos.spec.js` | — |
| CU-35 | Reintentar gasto rechazado | `compartidos.service.test.js` | `EmitidoCard.test.jsx` | — |
| CU-36 | Confirmar pago compartido | `pagos-compartidos.service.test.js`, `pagos-pendientes-aprobacion.repository.test.js`, `integration/compartidos.test.js` | `PagoCompartidoCard.test.jsx`, `e2e/compartidos.spec.js` | `integration_test/shared_flow_test.dart` |
| CU-37 | Rechazar pago compartido | `pagos-compartidos.service.test.js` | `PagoCompartidoCard.test.jsx` | — |
| CU-38 | Recibir notificaciones en tiempo real | `notificaciones.service.test.js`, `planes.service.test.js`, `integration/planes.test.js`, `pusher.test.js`, `push-messages.test.js`, `user.realtime-auth.test.js`, `integration/notificaciones.test.js`, `avisos-de-pago.test.js`, `invitaciones.service.test.js` | `notifications.test.js`, `realtime-channel.test.js`, `create-pusher-client.test.js`, `BajaCard.test.jsx` | `build_realtime_notification_test.dart`, `notification_target_test.dart`, `local_notification_policy_test.dart`, `notificaciones_rules_test.dart`, `delete_offer_test.dart`, `realtime_event_test.dart`, `user_realtime_channel_test.dart` |
| CU-39 | Elegir tema | — | — | — |
| CU-40 | Retirar pago compartido | `pagos-compartidos.service.test.js` | `compartidos-actions.test.js` | — |
| CU-41 | Pedir reversión de un pago compartido | `pagos-compartidos.service.test.js`, `integration/compartidos.test.js` | — | — |
| CU-42 | Responder reversión de un pago | `pagos-compartidos.service.test.js`, `integration/compartidos.test.js` | `ReversionCard.test.jsx`, `pending-responses.test.js`, `e2e/compartidos.spec.js` | `pending_responses_test.dart`, `pending_responses_section_test.dart` |
| CU-43 | Cancelar pedido de reversión | `pagos-compartidos.service.test.js` | `ReversionCard.test.jsx` | — |
| CU-44 | Ver tutorial de bienvenida | — | — | — |
| CU-45 | Descartar gasto rechazado | `compartidos.service.test.js` | `EmitidoCard.test.jsx` | — |
| CU-46 | Pedir y responder edición de un gasto compartido | `ediciones-compartidas.service.test.js` | `shared-edit.test.js` | `shared_edit_test.dart` |
| CU-47 | Elegir idioma | — | `locale.test.js`, `locale-catalog.test.js` | — |
| CU-48 | Compartir gasto existente | `integration/compartidos.test.js` | `session-notice.test.js` | — |
| CU-49 | Definir o cambiar contraseña | `user.password.test.js` | `PasswordCard.test.jsx`, `validate-password-change.test.js` | — |
| CU-50 | Verificar email | `auth.service.test.js` | `VerificationNotice.test.jsx` | `auth_email_verification_test.dart` |
| CU-51 | Recuperar contraseña | `auth.service.test.js`, `integration/auth.test.js` | `ForgotPasswordForm.test.jsx` | — |
| CU-52 | Consultar política de privacidad | — | `Privacidad.test.jsx` | — |
| CU-53 | Eliminar cuenta | `user.delete-account.test.js`, `integration/cuenta.test.js` | `EliminarCuentaDialog.test.jsx` | `configuracion_delete_account_test.dart` |
| CU-54 | Consultar cómo eliminar la cuenta | — | `EliminarCuenta.test.jsx` | — |
| CU-55 | Consultar términos y condiciones | — | `Terminos.test.jsx` | — |
| CU-56 | Pausar y reanudar gasto | `integration/gastos.test.js`, `integration/compartidos.test.js` | `expense-pause.test.js` | `paused_expense_test.dart` |
| CU-57 | Retirar gasto compartido pendiente | `integration/compartidos.test.js` | `unaccepted-shared.test.js` | — |
| CU-58 | Ver recorrido guiado del dashboard | — | `dashboard-tour-steps.test.js` | `onboarding_tour_test.dart` |
| CU-59 | Consultar plan | `planes.service.test.js`, `settlement.service.test.js`, `integration/planes.test.js` | `plan.test.js`, `PlanCard.test.jsx` | `plan_cubit_test.dart` |
| CU-60 | Invitar a una persona sin cuenta | `invitaciones.service.test.js`, `invitaciones.controller.test.js`, `invitation-token.test.js`, `entidades-financieras.invitaciones.test.js`, `integration/invitaciones.test.js` | `use-entity-invitation.test.jsx`, `use-invitation-store.test.js`, `entity-invitation.test.js`, `InviteUnknownEmailDialog.test.jsx`, `ShareInvitationModal.test.jsx`, `InvitationEmailDialog.test.jsx`, `PendingInvitationNotice.test.jsx`, `EntityCard.test.jsx` | `entidades_invitaciones_test.dart`, `entidad_detalle_invitacion_test.dart`, `invitation_json_test.dart`, `invite_unknown_email_dialog_test.dart`, `invitation_flows_test.dart`, `share_invitation_dialog_test.dart`, `pending_invitation_notice_test.dart` |
| CU-61 | Ganar meses de plan pago por invitaciones | `planes.service.test.js`, `normalize-email.test.js`, `invitaciones.service.test.js`, `push-messages.test.js`, `integration/premio-invitaciones.test.js` | `PlanCard.test.jsx`, `plan.test.js`, `notifications.test.js`, `Sidebar.test.jsx` | `plan_cubit_test.dart`, `layout/configuracion/utils/referral_progress_test.dart`, `notifications/build_realtime_notification_test.dart`, `notifications/notification_target_test.dart` |

## 4. Requerimientos no funcionales → implementación y verificación

**Revisión** indica que el requerimiento se comprueba leyendo el código o la configuración, sin una prueba automatizada que lo cubra. Las mediciones están en [evidencias/](evidencias/README.md).

### SEG — Seguridad

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-SEG-01 | API | API: `utils/firebase-identity.js`, `services/auth.service.js` | `firebase-identity.test.js`, `auth.service.test.js` |
| RNF-SEG-02 | Todos | API: `utils/session-token.js`, `middleware/verify-token.js`. Web: `services/api.js`. App: `packages/em_core/` (interceptores) | `verify-token.test.js` |
| RNF-SEG-03 | API | API: `makeVerifyToken()` en `routes/index.js` | `routes.authorization.test.js`, `verify-token.test.js` |
| RNF-SEG-04 | API | API: controllers (`req.session.userId`), services y repositories | `routes.authorization.test.js`, `integration/gastos.test.js` («pertenencia») |
| RNF-SEG-05 | API | API: `services/auth.service.js` | `auth.service.test.js`, `integration/auth.test.js` |
| RNF-SEG-06 | Todos | API: `config/env.js`. Web: variables `VITE_*`. App: `app_core/env_config.dart` | `private-key.test.js` (clave de Firebase desde el entorno); el resto, revisión |
| RNF-SEG-07 | API, App, Web | API: `utils/web-session.js`, `middleware/verify-token.js`. App: `packages/em_core/` (`storage`). Web: `store/use-auth-store.js`, `services/session-headers.js`, `middleware.js` | `web-session.test.js`, `use-auth-store.test.js`, `middleware.test.js`, `e2e/auth.spec.js` |
| RNF-SEG-08 | API | API: `repositories/` | Revisión |
| RNF-SEG-09 | Todos | Configuración de los despliegues y de los clientes de Pusher | Revisión |
| RNF-SEG-10 | API, Web | API: `cors` en `index.js`. Web: `middleware.js` | Revisión |
| RNF-SEG-11 | API | API: `index.js` | Revisión |
| RNF-SEG-12 | API, App | API: `utils/push-notifications.js`, GET `/user/push-token` | `routes.authorization.test.js` (exige token en `/user/push-token`) |
| RNF-SEG-13 | API, Web, App | API: `utils/firebase-token.js` | `firebase-token.test.js` |
| RNF-SEG-14 | API, Web, App | API: `services/auth.service.js` | `auth.service.test.js`, `integration/auth.test.js` («una sola cuenta por email»), `auth_google_link_test.dart` |
| RNF-SEG-15 | API, Web, App | API: `utils/pusher.js`, POST `/user/realtime-auth`. Web: `utils/realtime-channel.js` | `user.realtime-auth.test.js`, `realtime-channel.test.js`, `user_realtime_channel_test.dart` |
| RNF-SEG-16 | API, Web, App | API: `services/auth-rate-limit.service.js`, `repositories/auth-rate-limit.repository.js`, `utils/auth-rate-limits.js`, `utils/client-ip.js`. Web: `middleware.js` | `auth.service.test.js`, `client-ip.test.js`, `middleware.test.js`, `integration/auth.test.js` («protección de la autenticación»), `e2e/auth.spec.js` |
| RNF-SEG-17 | API, Web, App | API: `utils/session-token.js`, `services/user.service.js` | `user.password.test.js`, `e2e/auth.spec.js`, `configuracion_sessions_test.dart` |
| RNF-SEG-18 | API, Web, App | API: `services/auth.service.js` | `auth.service.test.js`, `VerificationNotice.test.jsx`, `auth_email_verification_test.dart` |
| RNF-SEG-19 | API, Web, App | API: `utils/reauthentication.js` | `user.delete-account.test.js`, `integration/cuenta.test.js`, `EliminarCuentaDialog.test.jsx`, `configuracion_delete_account_test.dart` |

### CON — Consistencia entre clientes

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-CON-01 | Web, App | Regla de paridad en el `CLAUDE.md` de los dos clientes; secciones 2 y 3 de este documento | Revisión; varias reglas tienen pruebas espejadas en los dos clientes (`paid-amount.test.js` / `paid_amount_test.dart`, `partial-payment.test.js` / `partial_payment_test.dart`) |
| RNF-CON-02 | Todos | API: `services/` | Pruebas de integración de la API (`tests/integration/`) |
| RNF-CON-03 | Todos | API: `utils/errors.js`. Web: `utils/error-codes.js`, `services/error-handler.js`. App: `packages/em_core/` (`exceptions`) | `error-handler.test.js` |
| RNF-CON-04 | Todos | Web: `utils/error-catalog.js`. App: `l10n/`. Tabla de valores espejados en `.claude/guides/convenciones.md` | Revisión |
| RNF-CON-05 | API | API: controllers y `errorMiddleware` (`utils/errors.js`) | Pruebas de controllers (`gastos.controller.test.js`, `auth.controller.test.js`, …) |

### USA — Usabilidad

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-USA-01 | Web, App | Web: `utils/error-catalog.js`, `components/GlobalFeedback.jsx`. App: textos de error en `l10n/` | `error-handler.test.js`, `expense_form_error_text_test.dart`, `auth_form_error_text_test.dart` |
| RNF-USA-02 | Web, App | Web: interceptor de `services/api.js`, `services/error-handler.js` | `error-handler.test.js` |
| RNF-USA-03 | Web | Web: `services/error-handler.js` | `error-handler.test.js` |
| RNF-USA-04 | Web, App | Web: `SILENT_PATHS` en `services/api.js`. App: `layout/auth/` | `LoginForm.test.jsx`, `RegisterForm.test.jsx`, `auth_form_error_text_test.dart` |
| RNF-USA-05 | Web, App | Web: `store/use-dialog-store.js`. App: `widgets/dialogs.dart` | `use-dialog-store.test.js` |
| RNF-USA-06 | Web, App | Stores de la web y Cubits de la app | Revisión |
| RNF-USA-07 | Web, App | Web: `components/Loader.jsx`, `components/BusyContent.jsx`. App: `widgets/shimmer_overlay.dart`, `widgets/busy_label.dart` | Revisión |
| RNF-USA-08 | Web, App | Web: `store/use-ui-store.js`. App: `app_core/theme_preference_mode.dart`, `app_core/language_preference_locale.dart` | `locale.test.js`; el resto, revisión |
| RNF-USA-09 | Web, App | Web: variante `dark:` de Tailwind, `utils/theme.js`, `hooks/use-theme-sync.js`. App: `packages/em_design/` | Revisión |
| RNF-USA-10 | Web, App (formularios de gasto) | Web: `utils/validate-expense.js`. App: formulario de gasto (`widgets/new_expense_sheet.dart`) | `validate-expense.test.js`, `expense_form_validation_test.dart` |
| RNF-USA-11 | Web, App | Web: `hooks/use-discard-guard.js`. App: `widgets/discard_changes_scope.dart` | Revisión |
| RNF-USA-12 | Web, App | Web: `aria-label` y `role="dialog"` en los componentes. App: `tooltip` y `Semantics` | Revisión (parcial) |

### REN — Rendimiento

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-REN-01 | Web, App | Web: `hooks/use-exchange-rates.js`, `services/api-bcra.js`. App: Cubit de cotizaciones | `parse-exchange-rates.test.js`, `exchange_rates_cubit_test.dart` |
| RNF-REN-02 | API | API: `repositories/dashboard.repository.js`, `repositories/entidades-financieras.repository.js` | Medición de `GET /dashboard` en [evidencias](evidencias/README.md) |
| RNF-REN-03 | Web, App | Stores de la web y Cubits de la app | `use-entities-store.test.js`, `compartidos_local_update_test.dart` |
| RNF-REN-04 | Web | Web: `hooks/use-pusher-channel.js` | Revisión |
| RNF-REN-05 | API | API: `services/settlement.service.js`, `services/gastos.service.js` | `settlement.service.test.js`, `integration/settlement.test.js` |
| RNF-REN-06 | Web | Web: `lazy()` en `App.jsx` | Revisión |
| RNF-REN-07 | Web, App | Web: `store/use-screen-cache-store.js`. App: Cubits de cada módulo | `use-screen-cache-store.test.js` |
| RNF-REN-08 | API | API completa | [evidencias/carga.json](evidencias/carga.json) (`npm run evidence:load` en el repo de la API) |
| RNF-REN-09 | Web, App, API | Web: `hooks/use-compartidos.js`. App: Cubit de compartidos | `compartidos-actions.test.js`, `compartidos_local_update_test.dart`, `dashboard_after_compartidos_test.dart` |
| RNF-REN-10 | API, Web, App | API: `utils/pagination.js`. Web: `hooks/use-paged-list.js`, `components/LoadMoreButton.jsx`. App: `widgets/load_more_button.dart` | `integration/paginacion.test.js`, `paged-list.test.js`, `paged_list_test.dart`, `entidad_detalle_paging_test.dart` |

### DIS — Disponibilidad y tolerancia a fallos

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-DIS-01 | API | API: `utils/pusher.js`, `utils/notifications.js` | `pusher.test.js`, `notificaciones.service.test.js` |
| RNF-DIS-02 | API | API: escritura del historial de entidad en `services/entidades-financieras.service.js` | `entidades-financieras.service.test.js` |
| RNF-DIS-03 | API | API: `errorMiddleware` (`utils/errors.js`) | Pruebas de controllers y services de la API |
| RNF-DIS-04 | Web, App | Web: `lib/create-pusher-client.js`. App: `packages/em_core/` (`realtime`) | `create-pusher-client.test.js` |
| RNF-DIS-05 | Web, App | Web: `hooks/use-exchange-rates.js`. App: Cubit de cotizaciones | `exchange_rates_test.dart`, `exchange_rates_cubit_test.dart` |
| RNF-DIS-06 | Web, App | Web: `lib/create-firebase-auth.js`. App: `packages/em_firebase_providers/` | `create-firebase-auth.test.js` |
| RNF-DIS-07 | App | App: `packages/em_core/` (`interceptors/retry_interceptor.dart`) | Revisión |
| RNF-DIS-08 | API | API: `services/settlement.service.js` | `integration/settlement.test.js`, `integration/concurrency.test.js`, [evidencias/recuperacion.json](evidencias/recuperacion.json) |
| RNF-DIS-09 | API, App | API: `utils/push-notifications.js` | Revisión; las pruebas de la API corren sin Beams configurado |
| RNF-DIS-10 | API | API: `GET /health` (`services/health.service.js`), `db.js` | `health.test.js`, `db.test.js`, [evidencias/recuperacion.json](evidencias/recuperacion.json) |
| RNF-DIS-11 | API, App | API: transacciones y reglas de pago (`services/gastos.service.js`); sin identificador de pedido | Revisión (parcial) |

### INT — Integridad y auditoría

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-INT-01 | API | API: `repositories/` (columnas de baja lógica) | `integration/gastos.test.js` («baja y restauración de entidades», «gastos pausados») |
| RNF-INT-02 | API | API: `repositories/gastos.repository.js` | `gastos.service.test.js` |
| RNF-INT-03 | API | API: `utils/movement-history.js`, `repositories/movements.repository.js` | `integration/paginacion.test.js` («historiales») |
| RNF-INT-04 | API | API: `services/settlement.service.js`, `repositories/settlement.repository.js` | `settlement.service.test.js`, `integration/settlement.test.js` |
| RNF-INT-05 | Todos | Web: `utils/convert-currency.js`. App: conversión al mostrar | `convert-currency.test.js`, `integration/gastos.test.js` («monedas») |
| RNF-INT-06 | API | API: `db.js` (transacciones) | `db.test.js`, `integration/concurrency.test.js` |
| RNF-INT-07 | Todos | API: `repositories/gastos.repository.js` (`amount_per_quota`). Web: `utils/format-money.js`, `utils/installment-amounts.js` | Revisión |

### MAN — Mantenibilidad

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-MAN-01 | API | API: `routes/`, `factories/`, `controller/`, `services/`, `repositories/` | Revisión (guía `arquitectura-api.md` del repo de la API) |
| RNF-MAN-02 | Web | Web: `services/api.js`, hooks `use-<feature>-data.js` / `use-<feature>-ui.js` | Revisión |
| RNF-MAN-03 | App | App: paquetes `packages/em_*` | Revisión (`flutter analyze`) |
| RNF-MAN-04 | API | API: `tests/` | 1.003 pruebas unitarias aprobadas ([evidencias](evidencias/README.md#pruebas-automatizadas)) |
| RNF-MAN-05 | Todos | ESLint (web y API), `flutter analyze` (app) | Pipeline de CI de cada repo |
| RNF-MAN-06 | Todos | `CLAUDE.md` de cada repo, `.claude/guides/documentacion.md`, este documento | Revisión |
| RNF-MAN-07 | Web, App | Web: `e2e/`. App: `integration_test/` | 14 flujos web y 1 flujo de la app aprobados ([evidencias](evidencias/README.md#pruebas-automatizadas)) |
| RNF-MAN-08 | Todos | `.github/workflows/ci.yml` en los tres repos | Ejecución del pipeline |

### POR — Portabilidad y entorno

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-POR-01 | Web | Web: build de Vite | `e2e/` en Chrome |
| RNF-POR-02 | App | App: `android/`, `ios/` | `integration_test/shared_flow_test.dart` en emulador Android; iOS sin medir |
| RNF-POR-03 | Web, App | Web: variables `VITE_*`. App: `app_core/env_config.dart`. API: `config/env.js` | Revisión |
| RNF-POR-04 | API | API: `db.js` | Pruebas de integración de la API con PostgreSQL |
| RNF-POR-05 | Web | Web: `components/MobileTopBar.jsx`, `hooks/use-media-query.js` | `e2e/overflow.spec.js` |

### LOC — Localización

| RNF | Aplica a | Dónde se cumple | Cómo se verifica |
| --- | --- | --- | --- |
| RNF-LOC-01 | Todos | Web: `i18n/locales/`. App: `l10n/app_es.arb`, `l10n/app_en.arb` | `locale-catalog.test.js` |
| RNF-LOC-02 | Web, App | Web: `i18n/locales/`. App: `l10n/` | `locale-catalog.test.js` comprueba que los dos catálogos tengan las mismas claves; la ausencia de textos fijos, revisión |
| RNF-LOC-03 | Web, App | Web: `utils/` de formato. App: `packages/em_models/` | `currency_type_test.dart`; el resto, revisión |
| RNF-LOC-04 | Web, App | Web: `components/AmountInput.jsx`, `utils/amount-input.js`. App: `utils/amount_input_formatter.dart` | `amount-input.test.js`, `amount_input_formatter_test.dart`, `amount_input_test.dart` |
| RNF-LOC-05 | Web, App | Web: `utils/locale.js`. App: `app_core/language_preference_locale.dart` | `locale.test.js` |
| RNF-LOC-06 | Web, App | Web: `getIntlLocale()` (`utils/locale.js`). App: `l10n/` | `locale.test.js` |
| RNF-LOC-07 | Todos | API: columnas `timestamp with time zone`. Web: `utils/format-date.js`, `utils/date-range.js`. App: `packages/em_design/` (`em_format.dart`) | `date-range.test.js` |

## 5. Cobertura

| Indicador | Valor |
| --- | --- |
| Requerimientos funcionales | 141 (139 con caso de uso, 2 transversales) |
| Casos de uso | 61, todos con al menos un `RF` |
| Casos de uso con alguna prueba automatizada | 58 de 61 |
| Requerimientos no funcionales | 84 (61 con prueba o medición, 23 solo por revisión) |

Huecos conocidos:

- **Casos de uso sin prueba automatizada**: CU-05, CU-39, CU-44. Son pantallas de preferencias o de solo lectura, sin reglas de negocio en la API.
- **Casos de uso probados solo en la API**: CU-11, CU-12, CU-13, CU-24, CU-25, CU-41. La regla la hace cumplir la API; los clientes no tienen pruebas propias de esa pantalla.
- **RF-PLN-05** (gráficos del plan Gratis) lo controlan solo los clientes y no tiene prueba automatizada: se verifica a mano.
- **Casos de uso sin prueba en la app Flutter**: 26 de 61. La app tiene un único flujo completo (inicio de sesión, aprobación de un gasto compartido y confirmación de su pago).
- **Requerimientos no funcionales que no se pueden medir acá**: rendimiento y disponibilidad en producción, entrega real de eventos por Pusher y funcionamiento en iOS (ver [evidencias/](evidencias/README.md#qué-no-está-medido)).
- **CU-54** existe solo en la web: es la página pública que figura como URL de eliminación de cuentas en la ficha de Google Play.

## Cómo se mantiene

Esta matriz se actualiza en el mismo cambio que la deja desactualizada:

- Se agrega, quita o renumera un `RF`, un `RNF` o un `CU`, o cambia la columna **CU** de un `RF`: secciones 1, 2 y 4, y los totales de la sección 5.
- Cambia la pantalla, la carpeta o el endpoint que realiza un caso de uso: sección 2.
- Se agrega, se mueve o se borra un archivo de prueba que cubre un caso de uso o un `RNF`: secciones 3 y 4.

La sección 1 y la columna **RF** de la sección 2 deben coincidir con la columna **CU** de [requerimientos-funcionales.md](requerimientos-funcionales.md) y con el campo *Requerimientos* de cada caso de uso en [casos-de-uso.md](casos-de-uso.md).
