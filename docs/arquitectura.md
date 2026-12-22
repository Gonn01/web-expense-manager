# Diseño de arquitectura

Cómo está construido Expense Manager en su conjunto: qué partes lo forman, cómo se comunican, dónde corre cada una y qué decisiones sostienen sus atributos de calidad. Describe el sistema completo (web, app Flutter y API). La organización interna de cada proyecto, al nivel de carpetas y convenciones, está en la guía de arquitectura de su repo (`.claude/guides/arquitectura-<web|flutter|api>.md`), y sus clases en los diagramas de diseño de [diagramas/](diagramas/).

## 1. Visión general

El sistema es **cliente-servidor**, con un backend único y dos clientes:

- La **API** (Node.js con Express 5 y PostgreSQL) es el único componente con reglas de negocio y el único que escribe en la base (RNF-CON-02).
- La **web** (React) y la **app móvil** (Flutter) son clientes de la misma API REST y ofrecen la misma funcionalidad (RNF-CON-01). Solo difieren en la interfaz.
- Los servicios externos cubren lo que no conviene construir: identidad (Firebase Authentication), tiempo real (Pusher Channels), push en Android (Pusher Beams con Firebase Cloud Messaging) y cotizaciones (API del BCRA).

Las tres decisiones de fondo son:

1. **Reglas solo en la API.** Los clientes validan para ayudar al usuario, pero quien decide es la API. Así los dos clientes se comportan igual y ninguno puede saltearse una regla.
2. **Tiempo real como señal, no como dato.** Los eventos de Pusher llevan solo identificadores. Al recibirlos, el cliente vuelve a pedir los datos a la API, que es la única que comprueba permisos (RNF-SEG-15).
3. **Efectos externos después del COMMIT.** Las notificaciones y los push salen recién cuando la operación quedó guardada, y su fallo no la deshace (RNF-DIS-01).

## 2. Diagrama de componentes

![Diagrama de componentes](diagramas/componentes.svg)

Fuente: [diagramas/componentes.svg](diagramas/componentes.svg) ([PNG](diagramas/componentes.png)). La parte de arriba muestra el sistema y los servicios externos; la de abajo, los componentes internos de cada proyecto.

### Componentes del sistema

| Componente | Responsabilidad | Tecnología | Repo |
| --- | --- | --- | --- |
| API | Autenticación y sesiones, reglas de negocio, autorización por usuario, persistencia, emisión de notificaciones y push | Node.js (ESM), Express 5, postgres.js con SQL crudo, JWT, bcrypt, firebase-admin, Pusher | `api-plataformas-desarrollo` |
| Web | Interfaz para navegador, desde 360 px de ancho | React 19, Vite (`rolldown-vite`), Tailwind 4, react-router 7, zustand, axios, i18next, Firebase JS, Pusher JS | `web-plataformas-de-desarrollo` |
| App móvil | Interfaz para Android e iOS, con push en Android | Flutter, Melos, flutter_bloc (Cubit), flutter_modular, go_router, Dio, flutter_secure_storage, Pusher, SDK nativo de Pusher Beams | `app_expense_manager` |
| PostgreSQL | Datos de todos los usuarios, contadores de intentos de autenticación | PostgreSQL en Supabase, por el pooler en modo transacción | Esquema fuera del repo; cambios en `migrations/manual/` de la API |

### Interfaces

| Interfaz | La provee | La usan | Protocolo y contrato |
| --- | --- | --- | --- |
| API REST `/api` | API | Web, app | HTTPS y JSON. Éxito `{ data }`; error `{ error, code, details? }` con un `code` estable (RNF-CON-03, RNF-CON-05). Todo fuera de `/auth`, `/health` y `GET /invitaciones/:token` exige el JWT: la app en `Authorization: Bearer <JWT>`, la web en una cookie `HttpOnly` con el encabezado `X-Session-Id`. La web llama a `/api` en su propio origen y el middleware de Vercel lo reenvía |
| Canal `private-notificaciones-<userId>` | Pusher Channels | Web y app se suscriben; la API publica | WebSocket. La suscripción la firma `POST /user/realtime-auth`, solo para el canal del usuario de la sesión. Los eventos llevan identificadores |
| Push | Pusher Beams + FCM | La API envía; la app Android recibe | La API emite el token de Beams del usuario autenticado (`GET /user/push-token`) |
| Identidad | Firebase Authentication | Web y app (inicio con Google); API (verifica el ID token, contraseñas, verificación y recuperación) | SDK de Firebase en los clientes; firebase-admin e Identity Toolkit en la API |
| Cotizaciones | API de Estadísticas Cambiarias del BCRA | Web y app, directamente | HTTPS. Caché de 5 minutos en cada cliente (RNF-REN-01) |
| Mercado Pago | — | Web y app | Solo un enlace: se copia el alias y se abre Mercado Pago. No hay integración |

### Componentes internos

Cada proyecto se organiza en capas con dependencias en un solo sentido:

| Proyecto | Capas, de arriba hacia abajo | Regla |
| --- | --- | --- |
| API | rutas y `verifyToken` → controllers → services → repositories → `db.js` | La lógica de negocio solo en los services y el SQL solo en los repositories (RNF-MAN-01). Las factories arman cada recurso a mano |
| Web | rutas → páginas → hooks de pantalla (`-data` / `-ui`) → stores → `services/api.js` | Toda llamada HTTP pasa por `services/` y su interceptor normaliza los errores (RNF-MAN-02) |
| App | `lib/` → `em_services` → `em_repositories` → `em_http_providers` → `em_core` | Cada capa conoce solo la de abajo; `em_models` la usan todas (RNF-MAN-03) |

## 3. Despliegue

| Nodo | Qué corre | Dónde |
| --- | --- | --- |
| Hosting de la web | Archivos estáticos de la SPA; `vercel.json` reescribe todas las rutas a `index.html`, salvo `/api`, que `middleware.js` reenvía a la API | Vercel |
| Hosting de la API | La API como funciones de Vercel | Vercel |
| Base de datos | PostgreSQL | Supabase, por el pooler en modo transacción (puerto 6543) |
| Dispositivo del usuario | Navegador con la web, o la app instalada | Android (Google Play) e iOS |
| Servicios externos | Firebase, Pusher Channels, Pusher Beams + FCM, BCRA | Nube de cada proveedor |

La configuración de cada entorno (URL de la API, credenciales de Firebase y Pusher, conexión a la base) se toma de variables de entorno, sin cambiar código (RNF-POR-03, RNF-SEG-06). Sin Firebase ni Pusher configurados, el sistema sigue funcionando sin esas capacidades (RNF-DIS-04, RNF-DIS-06): así corren el entorno local y las pruebas de integración.

## 4. Escenarios principales

### Petición autenticada

1. El cliente envía la petición con el JWT de la sesión, que el navegador guarda en una cookie `HttpOnly` y la app en almacenamiento seguro (RNF-SEG-07). La web pasa por su middleware de Vercel (`middleware.js`), que reenvía `/api` a la API y le declara la IP real de quien se conecta (RNF-SEG-16).
2. `verifyToken` valida la firma y la vigencia (7 días) y compara la versión de sesión del token con la de la base: cambiar la contraseña o cerrar todas las sesiones invalida los tokens anteriores (RNF-SEG-02, RNF-SEG-17).
3. El controller toma el usuario de la sesión, nunca del body (RNF-SEG-04), valida la forma del pedido y delega en el service.
4. El service comprueba que el recurso sea del usuario, aplica las reglas y, si escribe más de una fila, lo hace en una transacción (RNF-INT-06).
5. Ante un 401, el cliente cierra la sesión y vuelve al inicio de sesión (RF-AUT-09). Los demás errores se traducen con el catálogo de códigos de cada cliente (RNF-CON-04).

### Acción sobre un gasto compartido

1. El usuario A, por ejemplo, confirma un pago de B. La API hace los cambios en una transacción, bloqueando el gasto y su copia para que dos pedidos simultáneos no se pisen.
2. Después del COMMIT, la API guarda la notificación de B, publica el evento en el canal de B y le envía el push, sin dejar que un fallo de esos servicios deshaga la operación (RNF-DIS-01).
3. El cliente de B recibe el evento con identificadores, vuelve a pedir a la API los datos de las pantallas afectadas y la notificación guardada, y muestra el aviso (RF-NOT-02).

### Finalizar una sesión de pago

1. El cliente pide `POST /settlement/session/finish`.
2. En una sola transacción, la API bloquea la sesión abierta, registra un pago por cada gasto marcado, crea el remanente de los pagos parciales, guarda el snapshot, cierra la sesión y libera los gastos postergados (RNF-DIS-08).
3. Si algo falla, no queda nada a medias y la sesión sigue abierta. Si se pide dos veces a la vez, el segundo pedido espera al primero y los pagos se registran una sola vez.

## 5. Atributos de calidad

| Atributo | Cómo lo resuelve la arquitectura | RNF |
| --- | --- | --- |
| Seguridad | Reglas y autorización solo en la API; usuario tomado del token; SQL parametrizado; versión de sesión en el JWT; token de la web en una cookie `HttpOnly`; límites de intentos con contadores atómicos en PostgreSQL; canal privado firmado por la API | SEG-02 a SEG-19 |
| Consistencia entre clientes | Una sola API con un contrato estable y códigos de error compartidos; los dos clientes implementan las mismas funciones | CON-01 a CON-05 |
| Integridad | Transacciones en toda escritura múltiple; bloqueos `FOR UPDATE` ante concurrencia; baja lógica; cuotas derivadas de los movimientos; snapshots inmutables | INT-01 a INT-06 |
| Disponibilidad | Servicios externos opcionales; efectos externos después del COMMIT y sin propagar su error; `/health` informa si la base responde; la app reintenta ante cortes de conexión | DIS-01 a DIS-10 |
| Rendimiento | Dashboard y listados en una consulta agregada; listados largos paginados por cursor; caché de pantallas y de cotizaciones en los clientes; carga diferida de pantallas en la web | REN-01 a REN-10 |
| Mantenibilidad | Capas con dependencias en un solo sentido en los tres proyectos; pruebas unitarias, de integración y de flujos completos; CI en cada repo | MAN-01 a MAN-08 |

Las mediciones de carga y de recuperación ante fallos están en [evidencias/](evidencias/README.md).

## 6. Restricciones y riesgos

- **Un solo backend**: si la API no responde, ninguno de los clientes funciona. El uso sin conexión está fuera del alcance ([descripción general](descripcion-general.md#fuera-de-alcance)).
- **Funciones de Vercel**: una función puede congelarse al responder, así que la API espera a enviar sus avisos antes de devolver, con un límite de 5 segundos. Si se supera, el aviso puede perderse, aunque la operación ya esté guardada (RNF-DIS-01).
- **Esquema sin herramienta de migraciones**: los cambios de esquema se ejecutan a mano antes de desplegar (RNF-POR-04).
- **Push solo en Android**: iOS no recibe push (RF-NOT-04).

El detalle de cada limitación, con su riesgo y su mitigación, está en [limitaciones-y-trabajo-futuro.md](limitaciones-y-trabajo-futuro.md).

## Cómo se mantiene

Este documento y [diagramas/componentes.svg](diagramas/componentes.svg) se actualizan en el mismo cambio cuando se agrega, quita o reemplaza un proyecto, una capa, un servicio externo o una interfaz entre componentes, o cuando cambia dónde se despliega algo. El `.svg` es la fuente del diagrama; el `.png` se regenera a partir de él.
