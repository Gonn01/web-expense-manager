# Convenciones

Qué cuenta como convención en los tres proyectos de Expense Manager (web, app Flutter y API), cómo se decide si algo es una inconsistencia y qué reglas y valores comparten los tres. Las convenciones propias de cada proyecto están en su repo:

| Archivo                   | Dónde está                                   |
| ------------------------- | -------------------------------------------- |
| `convenciones-web.md`     | `.claude/guides/` de este repo               |
| `convenciones-api.md`     | `.claude/guides/` del repo de la API         |
| `convenciones-flutter.md` | `.claude/guides/` del repo de la app Flutter |

Estos archivos dicen _qué regla seguir_. El _porqué_ y el detalle de cada capa siguen en la guía de arquitectura del proyecto (`arquitectura-<web|api|flutter>.md`).

## 1. De dónde sale una convención

Se consulta en este orden. La primera fuente que responde decide.

1. **Regla escrita.** El `CLAUDE.md` del repo, este archivo, el `convenciones-<proyecto>.md` y la guía de arquitectura del proyecto. Si el código la contradice, el código está mal.
2. **Patrón mayoritario.** Si no hay regla escrita, vale la forma que usa la gran mayoría de los casos equivalentes del mismo proyecto. Las excepciones a ese patrón son inconsistencias.
3. **Decisión del equipo.** Si no hay regla ni una mayoría clara, no se elige en silencio: se decide y se escribe en la sección 6 de este archivo o en el `convenciones-<proyecto>.md`. Desde ese momento es una regla escrita.

Una regla que el código desmiente de forma sistemática no se impone a la fuerza: se corrige la regla, en el mismo cambio. Nunca quedan las dos versiones.

## 2. Qué es una inconsistencia

| Tipo                                   | Ejemplo                                                                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Viola una regla escrita                | un comentario en el código, un `useState` en una página de la web, `di<>` en una View de Flutter                                                          |
| Se aparta del patrón mayoritario       | un string literal donde el resto del código usa el enum                                                                                                   |
| Está en el lugar equivocado            | un componente que usa una sola pantalla en `src/components/`; una función que no es un componente en `components/`; una regla de negocio en un controller |
| Repite una regla                       | la misma validación escrita en dos archivos del mismo proyecto                                                                                            |
| Rompe la paridad                       | una regla de negocio que se comporta distinto en la web y en Flutter                                                                                      |
| Desincroniza un valor espejado         | un límite que cambió en la API y no en los clientes (sección 5)                                                                                           |
| Documentación que contradice el código | una guía que nombra un archivo que ya no existe                                                                                                           |

No son inconsistencias:

- Diferencias visuales entre la web y Flutter (tamaños, componentes, navegación): la paridad es de comportamiento, no de aspecto.
- El código generado (`lib/l10n/gen/`, `firebase_options.dart`).
- Las directivas de herramientas (`eslint-disable*`, `prettier-ignore`, `// ignore:`).
- Una diferencia que una regla escrita permite de forma explícita (por ejemplo, el `StatefulWidget` y su `State` en el mismo archivo).

## 3. Qué es una optimización

Solo se marca algo como optimización si tiene un costo concreto y verificable: consultas a la base dentro de un bucle (N+1), consultas en serie que podrían ir en paralelo o en una sola, un índice que falta para un filtro frecuente, pedidos HTTP duplicados, código pesado que entra en el bundle inicial sin usarse. Una preferencia de estilo no es una optimización.

## 4. Reglas comunes a los tres proyectos

Detalle en el `CLAUDE.md` de cada repo.

- **Sin comentarios en el código.** Solo se permiten directivas de herramientas. El porqué de una regla va en `docs/` o en la guía de arquitectura.
- **Git solo de lectura** para quien asiste con el código: los cambios quedan en el working tree; staging, commits y push los hace una persona.
- **Documentación en el mismo cambio**: ver [documentacion.md](documentacion.md).
- **Sin rutas absolutas** en la documentación.
- **Paridad funcional** entre la web y Flutter.
- **Idioma**: los términos del dominio van en español en los tres proyectos (gastos, entidades financieras, compartidos, sesión de pago), igual que en la API y la base. La documentación funcional y las guías se escriben en español; los `CLAUDE.md`, en inglés.
- **Errores por código**: los clientes deciden por `code`, nunca por el texto del mensaje. Los códigos van en inglés, en mayúsculas con guion bajo (`EXPENSE_NOT_FOUND`); el mensaje por defecto de la API sigue en español. Un código nuevo existe en los tres catálogos (sección 5).
- **Sin actualizaciones optimistas** en los clientes: la pantalla cambia con la respuesta del servidor.

## 5. Valores espejados

Estos valores existen en más de un proyecto y tienen que coincidir. Si cambian, cambian en todos en el mismo cambio.

| Qué                                                                                                                      | API                                                                                | Web                                                                                                                               | Flutter                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Máximo de cuotas de un gasto (360)                                                                                       | `MAX_INSTALLMENTS` en `utils/gasto-input.js`                                       | `MAX_INSTALLMENTS` en `src/utils/validate-expense.js`                                                                             | `GastoForm.maxInstallments` (`em_models`)                                                                  |
| Máximo de cuotas en un pago (360)                                                                                        | `parsePaymentQuotas` usa `MAX_INSTALLMENTS`                                        | `MAX_PAYMENT_QUOTAS` en `src/utils/payable-quotas.js`                                                                             | `maxPaymentQuotas` (`em_services`, `payment/payable_quotas.dart`)                                          |
| Largo máximo del comentario de un pago (200)                                                                             | `MAX_PAYMENT_COMMENT_LENGTH` en `utils/gasto-input.js`                             | `PAYMENT_COMMENT_MAX_LENGTH` en `src/utils/payment-comment.js`                                                                    | `paymentCommentMaxLength` (`em_services`, `history/payment_comment.dart`)                                  |
| Formato del email (`^[^\s@]+@[^\s@]+\.[^\s@]+$`, hasta 254 caracteres) y `VALIDATION_ERROR` con `details.field: "email"` | `isValidEmail` en `utils/normalize-email.js`                                       | `isValidEmail` e `isInvalidEmailError` en `src/utils/email.js`                                                                    | `isValidEmail` en `lib/utils/email_validation.dart` e `isInvalidEmailError` en `em_core`                   |
| Códigos de error                                                                                                         | `ErrorCode` y `CATALOG` en `utils/errors.js`                                       | `ErrorCode` en `src/utils/error-codes.js` y `ERROR_PRESENTATION` en `src/utils/error-catalog.js`                                  | `ErrorCodes` y `ErrorCatalog` (`em_core`, `exceptions/error_codes.dart` y `exceptions/error_catalog.dart`) |
| Monedas                                                                                                                  | `Currency` en `utils/enums.js` (y el enum `currency` de la base)                   | `Currency` en `src/utils/enums.js`                                                                                                | `CurrencyType` (`em_models`, `common/currency_type.dart`)                                                  |
| Tipos de movimiento                                                                                                      | `MovementType` en `utils/enums.js` (y el enum `movement_type` de la base)          | `MovementType` en `src/utils/enums.js` + `src/utils/movement-styles.js`                                                           | `MovementType` (`em_models`, `common/movement_type.dart`) + `lib/widgets/movement_style.dart`              |
| Tipo y estado de un gasto                                                                                                | `ExpenseType`, `ExpenseStatus` en `utils/enums.js`                                 | `ExpenseType`, `ExpenseStatus` en `src/utils/enums.js`                                                                            | `ExpenseType`, `ExpenseStatus` (`em_models`, `common/expense_type.dart` y `common/expense_status.dart`)    |
| Eventos de tiempo real                                                                                                   | `PusherEvent` en `utils/enums.js` + texto en `utils/push-messages.js`              | handlers y `src/utils/notifications.js`                                                                                           | handlers y `pusher_service.dart` (`em_core`, `src/realtime/`)                                              |
| Planes (`GRATIS`, `PAGO`)                                                                                                | `Plan` en `utils/enums.js` (y el enum `user_plan` de `users.plan`)                 | `Plan` en `src/utils/enums.js`                                                                                                    | `PlanType` (`em_models`, `common/plan_type.dart`)                                                          |
| Límites del plan Gratis (10 entidades, 50 gastos activos, 5 categorías, 3 meses de historial)                            | `LIMITES_GRATIS` en `utils/planes.js` y los mensajes `PLAN_*` de `utils/errors.js` | los devuelve `GET /user/plan`; respaldo `LIMITES_GRATIS_HISTORY_MONTHS` en `src/utils/plan.js` y los textos `errors.codes.PLAN_*` | `PlanLimits.gratis` (`em_models`) y los mensajes `PLAN_*` de `ErrorCatalog`                                |
| Alias para pagar el plan (`gonzalo.rigoni01`)                                                                            | —                                                                                  | `PLAN_PAYMENT_ALIAS` en `src/utils/plan.js`                                                                                       | `planPaymentAlias` en `lib/utils/plan_access.dart`                                                         |
| Sesiones por página del historial de gráficos (1)                                                                        | admite `limit` (6 por defecto, 24 máximo)                                          | `PAGE_SIZE` en `src/hooks/use-chart-history.js`                                                                                   | `ChartHistoryCubit.pageSize` (`em_services`)                                                               |

También se espejan reglas, no solo valores: las que la guía de arquitectura de un cliente marca como «la misma regla que la web» o «igual que en Flutter» (filtros, visibilidad del dashboard, gráficos, avisos de la sesión de pago, formato de montos). Una función de ese tipo cambia en los dos clientes.

## 6. Decisiones registradas

Decisiones tomadas donde no había regla escrita. Valen como regla.

| Decisión                                                                                                                                                                                                                                                                                                                                                                     | Proyecto           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Archivos en kebab-case con sufijo de capa (`*.routes.js`, `*.factory.js`, `*.service.js`); la carpeta de controllers se sigue llamando `controller/`                                                                                                                                                                                                                         | API                |
| La lógica compartida entre services es un service con clase (`PausaGastosService`), no un módulo de funciones                                                                                                                                                                                                                                                                | API                |
| `pubspec.lock` se versiona                                                                                                                                                                                                                                                                                                                                                   | Flutter            |
| Los clientes de terceros (Firebase, Pusher) viven en `src/lib/`                                                                                                                                                                                                                                                                                                              | web                |
| En Flutter, lo que usa una sola feature vive en `lib/layout/<feature>/` (`widgets/` o `utils/`), como parte de su Page o, si no puede serlo, como librería propia; pasa a `lib/widgets/` o `lib/utils/` cuando lo usa una segunda feature. Los tests de la raíz siguen la ruta de `lib/`                                                                                     | Flutter            |
| En la web, «pantalla» es la carpeta de `pages/`: lo que se usa desde una sola carpeta vive en ella aunque tenga varias pantallas (`pages/cuentas/`); en una carpeta dividida por pantalla (`pages/auth/`) va en la subcarpeta de la pantalla que lo usa, o en `pages/auth/` si lo usan varias. Pasa a `src/` cuando lo usa otra carpeta de `pages/` o algo fuera de `pages/` | web                |
| Un componente por archivo, salvo subcomponentes chicos y privados del archivo                                                                                                                                                                                                                                                                                                | web                |
| Los servicios de dispositivo (Pusher, notificaciones locales y push) viven en `em_core` y reciben sus claves por constructor                                                                                                                                                                                                                                                 | Flutter            |
| `retry()` solo en los Cubits cuya carga fallida muestra una pantalla de error con «Reintentar»                                                                                                                                                                                                                                                                               | Flutter            |
| Los códigos de error van en inglés, en mayúsculas con guion bajo                                                                                                                                                                                                                                                                                                             | API, web y Flutter |
| Los logs pasan por `utils/logs-custom.js` (escribe también en producción); `console` directo solo en `scripts/` y los tests                                                                                                                                                                                                                                                  | API                |
| Un tipo por archivo incluye los `enum`: el enum de estado de un Cubit va en su propia parte, `<feature>_status.dart`                                                                                                                                                                                                                                                         | Flutter            |
| Los widgets de una página llevan como prefijo el nombre de la página dueña, sin `_page` (`settlement_detail_stat_block.dart` en `settlement_detail_page.dart`, `app_shell_nav_badge.dart` en `app_shell.dart`)                                                                                                                                                               | Flutter            |
| Un `typedef` va en su propio archivo, como cualquier otro tipo (`realtime_channel_authorizer.dart`, `chart_value_of.dart`)                                                                                                                                                                                                                                                   | Flutter            |
| Un tipo por archivo vale también para los tests: los fakes y sus clases auxiliares van uno por archivo en `test/fakes/`                                                                                                                                                                                                                                                      | Flutter            |
| Las partes de una librería llevan como prefijo el nombre de su archivo principal, sin `_page`, también en `lib/widgets/` (`new_expense_sheet_toggle_row.dart`, `payment_confirm_dialog_quotas_stepper.dart`)                                                                                                                                                                 | Flutter            |
| El resto del nombre de una parte coincide con su clase en snake_case, sin repetir el prefijo (`compartidos_pago_por_confirmar_card.dart` → `_PagoPorConfirmarCard`)                                                                                                                                                                                                          | Flutter            |
| Los clientes registran sus errores como hasta ahora: `console` en la web, `debugPrint` en Flutter                                                                                                                                                                                                                                                                            | web y Flutter      |
| Los códigos de error se comparan siempre contra constantes, nunca contra el texto: `ErrorCode` (`utils/errors.js`) en la API, `ErrorCode` (`src/utils/error-codes.js`) en la web, `ErrorCodes` (`em_core`, `exceptions/error_codes.dart`) en Flutter. Vale también para los tests y las claves de los catálogos                                                              | API, web y Flutter |
| Las llamadas HTTP de la web pasan por `src/services/`: `api.js` para la API propia, `api-bcra.js` para la API de cotizaciones del BCRA                                                                                                                                                                                                                                       | web                |
| Una pantalla web tiene `-data` y `-ui` solo si los necesita: sin estado de interfaz no lleva `-ui` (detalle de una sesión de pago) y con los datos en un hook compartido no lleva `-data` (Compartidos)                                                                                                                                                                      | web                |
| La regla de no escribir comentarios es para el código que escribe una IA; los comentarios que ya traen los archivos de configuración (como la plantilla de `analysis_options.yaml`) se dejan                                                                                                                                                                                 | API, web y Flutter |
| En los nombres de archivo, una marca cuenta como una sola palabra (`whatsapp_copy_button.dart` → `WhatsAppCopyButton`)                                                                                                                                                                                                                                                       | API, web y Flutter |

## 7. Pendientes de decidir

No hay temas pendientes.

Una vez decidido un tema, pasa a la sección 6 y se aplica en el código.

## 8. Cómo revisar un proyecto

1. Leer su `CLAUDE.md`, su `convenciones-<proyecto>.md` y su guía de arquitectura.
2. Para cada regla escrita, buscar las violaciones en el código.
3. Para lo que no tiene regla, comparar casos equivalentes y marcar las excepciones al patrón mayoritario.
4. Revisar los valores espejados de la sección 5 en los tres repos.
5. Lo que no se pueda decidir con estas fuentes va a la sección 7, no se resuelve a criterio propio.
6. Al corregir, dejar el lint, el análisis y los tests en verde y actualizar la documentación que quede desactualizada.
