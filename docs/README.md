# Documentación — Expense Manager

Documentación funcional del sistema completo. Aunque vive en el repo de la web, describe **los tres proyectos**, porque comparten un mismo comportamiento:

| Proyecto | Ubicación | Rol |
| --- | --- | --- |
| Web (React) | `web-plataformas-de-desarrollo` (este repo) | Cliente web |
| App móvil (Flutter) | `app_expense_manager` | Cliente Android / iOS |
| API (Node/Express) | `api-plataformas-desarrollo` | Backend compartido por ambos clientes |

## Contenido

| Documento | Qué contiene |
| --- | --- |
| [descripcion-general.md](descripcion-general.md) | Qué es el sistema, sus objetivos y su alcance. Empezar por acá |
| [mision-vision-valores.md](mision-vision-valores.md) | Misión, visión y valores centrales de la organización, y cómo se reflejan en el sistema |
| [arquitectura.md](arquitectura.md) | Diseño de arquitectura del sistema: componentes, interfaces entre ellos, despliegue, escenarios principales y cómo se resuelve cada atributo de calidad |
| [requerimientos-funcionales.md](requerimientos-funcionales.md) | Qué hace el sistema, por módulo (`RF-<módulo>-NN`) |
| [requerimientos-no-funcionales.md](requerimientos-no-funcionales.md) | Atributos de calidad y restricciones (`RNF-<categoría>-NN`) |
| [casos-de-uso.md](casos-de-uso.md) | Actores, diagramas y especificación de los casos de uso `CU-01` a `CU-55` |
| [casos-de-prueba.md](casos-de-prueba.md) | Casos de prueba funcionales (`CP-<CU>-NN`, uno o más por flujo de cada caso de uso) y no funcionales (`CP-RNF-NN`), con su resultado esperado y la prueba automatizada que los cubre, o si se ejecutan a mano |
| [trazabilidad.md](trazabilidad.md) | Matriz de trazabilidad: cada `RF` con sus `CU`, cada `CU` con su implementación en la web, la app y la API y con sus pruebas, y cada `RNF` con dónde se cumple y cómo se verifica |
| [limitaciones-y-trabajo-futuro.md](limitaciones-y-trabajo-futuro.md) | Limitaciones conocidas con su riesgo, su mitigación y cómo se resolverían, y la funcionalidad planeada que todavía no existe |
| [evidencias/](evidencias/README.md) | Resultados medidos de carga, recuperación ante fallos y pruebas automatizadas |
| [estudio/buenas-practicas-y-patrones.pdf](estudio/buenas-practicas-y-patrones.pdf) | Material de estudio: arquitectura, patrones de diseño y buenas prácticas de la API, la web y la app, y las prácticas comunes a los tres. Se genera desde [su HTML](estudio/buenas-practicas-y-patrones.html) imprimiéndolo a PDF |
| [estudio/endpoints-de-la-api.pdf](estudio/endpoints-de-la-api.pdf) | Material de estudio: los 80 endpoints de la API, con para qué sirve cada uno, cuándo lo llaman los clientes, qué verifica antes de actuar y qué restricciones tiene. Se genera desde [su HTML](estudio/endpoints-de-la-api.html) imprimiéndolo a PDF |
| [estudio/como-hacer-una-feature.pdf](estudio/como-hacer-una-feature.pdf) | Material de estudio: cómo se hace una feature de punta a punta en la API, la web y la app siguiendo las reglas de los tres proyectos, con el alias de Mercado Pago (RF-ENT-14) como ejemplo real: contrato, cada capa con su código, pruebas, Postman, documentación, paridad y checklist. Se genera desde [su HTML](estudio/como-hacer-una-feature.html) imprimiéndolo a PDF |
| [estudio/fundamentos-y-despliegue.pdf](estudio/fundamentos-y-despliegue.pdf) | Material de estudio: arquitectura cliente-servidor, HTTP, API REST y su contrato JSON, Node.js y Express, el recorrido de un pedido de punta a punta, despliegue serverless en Vercel con Supabase, variables de entorno y servicios externos. Se genera desde [su HTML](estudio/fundamentos-y-despliegue.html) imprimiéndolo a PDF |
| [estudio/autenticacion-y-seguridad.pdf](estudio/autenticacion-y-seguridad.pdf) | Material de estudio: contraseñas (bcrypt y Firebase), JWT y `token_version`, inicio con Google, autorización y pertenencia, inyección SQL, límite de intentos, cookie `HttpOnly` y CSRF, CORS, canal privado, eliminación de la cuenta y las limitaciones de seguridad. Se genera desde [su HTML](estudio/autenticacion-y-seguridad.html) imprimiéndolo a PDF |
| [estudio/base-de-datos-y-transacciones.pdf](estudio/base-de-datos-y-transacciones.pdf) | Material de estudio: modelo relacional y tablas, SQL sin ORM, baja lógica y datos derivados, transacciones ACID con `withTransaction`, `afterCommit` y savepoints, bloqueos y deadlocks, índices, paginación por cursor, migraciones y recuperación. Se genera desde [su HTML](estudio/base-de-datos-y-transacciones.html) imprimiéndolo a PDF |
| [estudio/base-de-datos.pdf](estudio/base-de-datos.pdf) | Material de estudio: diccionario de datos de la base. Cada una de las 15 tablas y cada campo con su tipo, nulabilidad, valor por defecto y para qué sirve, los valores de los tipos enumerados, restricciones, índices y las reglas que aplica la API sobre cada tabla. Se genera desde [su HTML](estudio/base-de-datos.html) imprimiéndolo a PDF |
| [estudio/reglas-de-negocio.pdf](estudio/reglas-de-negocio.pdf) | Material de estudio: el dominio explicado con ejemplos: tipos y estados de gasto, pago directo y diferido, sesión de pago, pago parcial y remanente, gastos y pagos compartidos, ediciones compartidas y bloqueos de edición. Se genera desde [su HTML](estudio/reglas-de-negocio.html) imprimiéndolo a PDF |
| [estudio/frontend-web-react.pdf](estudio/frontend-web-react.pdf) | Material de estudio: React desde cero y las decisiones de la web: capas data/ui, ruteo con carga diferida, zustand, interceptor de errores, caché de pantallas, paginación, tiempo real, Tailwind, tema e i18n. Se genera desde [su HTML](estudio/frontend-web-react.html) imprimiéndolo a PDF |
| [estudio/app-movil-flutter.pdf](estudio/app-movil-flutter.pdf) | Material de estudio: Flutter y Dart desde cero, monorepo de paquetes, Clean Architecture, Cubit, inyección de dependencias, go_router, Dio y errores, y una tabla de equivalencias con la web. Se genera desde [su HTML](estudio/app-movil-flutter.html) imprimiéndolo a PDF |
| [estudio/testing-y-calidad.pdf](estudio/testing-y-calidad.pdf) | Material de estudio: pirámide de testing, pruebas unitarias, de integración, de concurrencia y E2E de los tres proyectos, CI, pruebas de carga y de recuperación, y trazabilidad. Se genera desde [su HTML](estudio/testing-y-calidad.html) imprimiéndolo a PDF |
| [estudio/el-problema.pdf](estudio/el-problema.pdf) | Material de estudio: el problema que resuelve el sistema, para presentarlo en la defensa: cómo surgió la idea, el problema generalizado, el contexto argentino (uso de tarjeta de crédito, inflación y cuotas, deuda y mora, con fuentes) y qué funcionalidad resuelve cada parte del problema. Se genera desde [su HTML](estudio/el-problema.html) imprimiéndolo a PDF |
| [estudio/preguntas-de-defensa.pdf](estudio/preguntas-de-defensa.pdf) | Material de estudio: preguntas probables de una defensa del proyecto, con una respuesta corta basada en lo que hace el sistema y el material donde está el detalle. Se genera desde [su HTML](estudio/preguntas-de-defensa.html) imprimiéndolo a PDF |
| [diagramas/](diagramas/) | Diagramas de casos de uso (`.svg` es la fuente, `.png` es la exportación) |
| [diagramas/componentes.svg](diagramas/componentes.svg) | Diagrama de componentes: los tres proyectos, los servicios externos y las interfaces entre ellos, y los componentes internos de cada proyecto ([PNG](diagramas/componentes.png)) |
| [diagramas/der.svg](diagramas/der.svg) | Diagrama entidad-relación de la base de datos: tablas, columnas, claves foráneas y relaciones lógicas sin FK ([PNG](diagramas/der.png)) |
| [diagramas/clases_dominio.svg](diagramas/clases_dominio.svg) | Diagrama de clases de dominio: conceptos del negocio, atributos, multiplicidades y enumeraciones ([PNG](diagramas/clases_dominio.png)) |
| [diagramas/clases_diseno_api.svg](diagramas/clases_diseno_api.svg) | Diagrama de clases de diseño de la API: controllers, services, repositories e infraestructura ([PNG](diagramas/clases_diseno_api.png)) |
| [diagramas/clases_diseno_web.svg](diagramas/clases_diseno_web.svg) | Diagrama de clases de diseño de la web: páginas, hooks, stores y módulos ([PNG](diagramas/clases_diseno_web.png)) |
| [diagramas/clases_diseno_flutter.svg](diagramas/clases_diseno_flutter.svg) | Diagrama de clases de diseño de la app: Cubits, repositories, providers y core ([PNG](diagramas/clases_diseno_flutter.png)) |

Las guías de arquitectura para desarrollar (cómo se construye una feature en cada proyecto) no están acá: cada proyecto tiene la suya en `.claude/guides/` de su propio repo. La de la web y el índice de las tres están en [../.claude/guides/](../.claude/guides/).

## Glosario

| Término | Significado |
| --- | --- |
| **Entidad financiera** | Agrupador de gastos: una persona, una tarjeta, un banco, un comercio. Todo gasto pertenece a una entidad. |
| **Gasto** | Deuda o crédito registrado en una entidad (`purchases` en la base). Puede ser en cuotas, de pago único o fijo. |
| **Egreso / Ingreso** | Tipo del gasto. Egreso = lo que el usuario debe pagar; ingreso = lo que le deben cobrar. |
| **Gasto fijo** | Gasto recurrente sin cantidad de cuotas (alquiler, suscripción). Nunca se finaliza. |
| **Monto variable** | Gasto fijo cuyo monto cambia en cada período (luz, gas). Su monto es un estimado y cada pago registra el monto que se escribe al pagarlo o al marcarlo. |
| **Cuota** | Cada pago de un gasto. `monto por cuota = monto / cantidad de cuotas`. |
| **Gasto finalizado** | Gasto no fijo con todas sus cuotas pagas. Deja de aparecer en el dashboard. |
| **Gasto pausado** | Gasto que no está finalizado ni eliminado, pero que funciona como uno eliminado: baja lógica (`purchases.is_paused` junto con `deleted`), fuera del dashboard, de los totales y de la sesión de pago. Se lista en la pestaña Pausados de su entidad y se reanuda en lugar de restaurarse. |
| **Movimiento** | Registro de historial de un gasto o de una entidad (creación, pago, reembolso, edición, etc.). Algunos solo registran un paso del historial, como el envío o la reversión de un pago compartido, y no cuentan como cuotas. |
| **Pagar con otra entidad** | Atajo al crear un gasto: crea además, en otra entidad propia, un gasto con los mismos datos y el tipo opuesto. Después son dos gastos independientes, sin enlace entre sí. |
| **Plan** | Gratis o Pago (`users.plan`). Gratis no vence y limita entidades, gastos activos, categorías propias, personas vinculadas, meses de historial y gráficos, y no tiene notificaciones; Pago no tiene límites. Se cambia a mano. |
| **Entidad vinculada** | Entidad asociada a otro usuario de la plataforma (la *contraparte*) mediante su email. |
| **Invitación** | Pedido para que una persona sin cuenta quede vinculada a una entidad (`entity_invitations`). Se comparte como link, vence a los 90 días y se activa cuando esa persona inicia sesión con el email invitado. Una entidad tiene como máximo una pendiente. |
| **Gasto compartido** | Gasto creado en una entidad vinculada, o compartido después desde su detalle: genera una copia con el tipo opuesto para la contraparte, que debe aprobarla. |
| **Pago pendiente** | Pago de un gasto compartido que espera la confirmación de la contraparte. |
| **Pago vinculado** | Al confirmarse un pago compartido, el pago que se registra en la copia de la contraparte. Los dos se revierten juntos. |
| **Solicitud de reversión** | Pedido de una de las partes para revertir un pago compartido ya confirmado; la otra parte lo acepta o lo rechaza. |
| **Retirar un pago** | Anular un pago compartido propio mientras sigue pendiente de confirmación. |
| **Sesión de pago** (*settlement*) | Sesión en la que el usuario marca qué gastos paga/cobra; los pagos se registran recién al finalizarla. |
| **Snapshot** | Foto de una sesión de pago finalizada: totales por moneda y detalle por gasto. Sus datos no cambian; el estado de cada pago compartido se calcula al consultarlo. |
| **Postergar** | Excluir un gasto de la sesión de pago actual; se libera al finalizar esa sesión. |
| **Pago parcial** / **remanente** | En la sesión de pago, monto que el usuario dice haber pagado de los egresos marcados de una entidad, menor a su total. Al finalizar, las cuotas se pagan completas y la diferencia (el remanente) se crea como un gasto nuevo en la entidad, con referencia a la sesión (`purchases.remainder_of_session_id`). |

## Cómo se mantiene

Esta documentación tiene que reflejar el comportamiento **actual** del sistema. Todo cambio funcional en cualquiera de los tres proyectos se documenta en el mismo cambio:

0. **Descripción general**: si el cambio agrega o quita un módulo, cambia el propósito de uno, suma una plataforma, un idioma, una moneda o un servicio externo, o mueve algo hacia o desde el alcance, actualizar [descripcion-general.md](descripcion-general.md). Si el cambio cumple, rompe o agrega un compromiso de la tabla de valores, o cambia un `RF`/`RNF` que esa tabla cita, actualizar [mision-vision-valores.md](mision-vision-valores.md).
1. **Requerimientos funcionales**: agregar, modificar o eliminar el `RF` afectado. Los IDs no se reutilizan: un requerimiento eliminado se borra y su número queda vacante.
2. **Casos de uso**: actualizar la especificación del `CU` afectado (flujos, precondiciones, reglas). Un caso de uso nuevo toma el siguiente número libre (`CU-39`, …) y se agrega al catálogo.
3. **Diagramas**: si se agrega, quita o renombra un caso de uso, un actor o una relación `«include»`/`«extend»`, editar el `.svg` correspondiente en [diagramas/](diagramas/) y el diagrama general `00_general.svg`. Regenerar el `.png` a partir del `.svg`; si no se puede regenerar, borrar el `.png` desactualizado antes que dejar uno que contradiga al `.svg`.
4. **Requerimientos no funcionales**: actualizarlos cuando cambie una restricción técnica, de seguridad, de rendimiento o una limitación conocida.
5. **Trazabilidad**: cada `RF` referencia sus `CU` y cada `CU` sus `RF`. Mantener las dos puntas, y actualizar [trazabilidad.md](trazabilidad.md) cuando cambie un `RF`, un `RNF`, un `CU`, la pantalla o el endpoint que lo realiza, o las pruebas que lo cubren.
6. **Casos de prueba**: si cambia un flujo de un caso de uso, actualizar sus casos en [casos-de-prueba.md](casos-de-prueba.md); un flujo nuevo suma casos con el siguiente número libre de su `CU`.

Los cambios puramente visuales (layout, espaciado, colores, componentes) no requieren tocar esta documentación.
