# Limitaciones y trabajo futuro

Qué no hace bien todavía el sistema y qué quedó planeado sin implementar. Responde al valor de responsabilidad profesional ([mision-vision-valores.md](mision-vision-valores.md)): un incumplimiento conocido se documenta, se explica cómo se mitiga hoy y cómo se resolvería, en lugar de ocultarlo.

- Cada limitación cita el requerimiento donde está registrada. El detalle vigente está en [requerimientos-no-funcionales.md](requerimientos-no-funcionales.md) y [requerimientos-funcionales.md](requerimientos-funcionales.md); este documento las reúne y agrega el riesgo y el plan.
- El trabajo futuro no forma parte del alcance actual ([descripcion-general.md](descripcion-general.md#fuera-de-alcance)) hasta que se implemente.

## Limitaciones conocidas

### Seguridad y sesiones

| Limitación | Riesgo | Cómo se mitiga hoy | Cómo se resolvería |
| --- | --- | --- | --- |
| Sin Firebase configurado en la API (entorno local y pruebas), el registro no verifica que el email pertenezca a quien se registra (RNF-SEG-18). | Alguien crea una cuenta con un email ajeno en un entorno de desarrollo. | En producción la API usa Firebase y exige el email verificado. Vincular Google a esa cuenta exige su contraseña o eliminarla (RNF-SEG-14). | No aplica a producción. Si se quisiera verificar también en local, usar el emulador de Firebase Authentication. |
| Pedir la recuperación de una cuenta que todavía tenía la contraseña en la base la prepara en Firebase, y esa contraseña deja de servir aunque el pedido lo haga otra persona (RF-AUT-14). | Un tercero que conoce el email deja al dueño sin su contraseña vieja. | El dueño recibe el mail y crea una nueva. Los pedidos están limitados (RNF-SEG-16). | Pasar de una vez todas las cuentas a Firebase, importando los hashes bcrypt, y borrar los de la base. Así ninguna cuenta depende de su primer inicio de sesión (RF-AUT-15). |
| Cambiar la contraseña desde la página de Firebase (recuperación) no invalida los tokens de sesión ya emitidos por la API (RNF-SEG-17). | Una sesión robada sigue activa después de recuperar la contraseña. | Los tokens vencen a los 7 días y "Cerrar todas las sesiones" los invalida al instante. | Guardar en la sesión la fecha de emisión y compararla con `tokensValidAfterTime` de Firebase, o incrementar `token_version` al detectar el cambio en el siguiente inicio de sesión. |
| Al eliminar la cuenta, quien tenía una entidad vinculada a esa persona, sin que ella tuviera una vinculada a él, no recibe aviso, y los demás reciben el de entidad eliminada en lugar de uno propio de la baja de la cuenta (RF-CFG-09). | La otra persona no entiende por qué su entidad quedó desvinculada. | El historial de su entidad registra la desvinculación con el nombre y el email. | Un evento `cuenta.eliminada` para todas las personas vinculadas, con su texto en los dos clientes y en las push. |
| El historial y los avisos de las otras personas conservan el nombre y el email de quien eliminó su cuenta (RF-CFG-09). | Datos personales de una cuenta eliminada quedan en cuentas ajenas. | Es información de la cuenta de la otra persona, y la página `/eliminar-cuenta` lo informa. | Reemplazar el nombre y el email por "Usuario eliminado" al eliminar la cuenta. |
| La aceptación de los términos y condiciones y de la política de privacidad se controla solo en los clientes: la API no la recibe ni la guarda, y una cuenta creada desde el inicio de sesión con Google no pasa por la casilla, solo por un aviso (RF-AUT-16). | No queda constancia de qué versión aceptó cada persona ni cuándo, si hiciera falta acreditarlo. | La casilla bloquea el registro en los dos clientes y el inicio de sesión con Google avisa que crear la cuenta implica aceptarlos. | Guardar en `users` la fecha y la versión aceptadas, exigirlas en `POST /auth/register` y al crear la cuenta en `POST /auth/firebase-login`, y pedir la aceptación de nuevo cuando cambie la versión. |
| Los plazos de retención de las copias de seguridad de la base y de los registros de Firebase Analytics dependen de la configuración de Supabase y de Firebase, y no están documentados (RF-CFG-10). | La página de eliminación no puede dar un plazo exacto para esos datos. | La página informa que esos datos se borran solos al vencer su plazo de retención. | Fijar los plazos en Supabase y Firebase y escribirlos en la página. |
| La autorización del canal privado de Pusher se valida al suscribirse: una conexión ya suscrita sigue recibiendo eventos aunque su token se revoque (RNF-SEG-15). | Un dispositivo con la sesión cerrada sigue recibiendo avisos hasta desconectarse. | Los eventos solo llevan identificadores; los datos se piden a la API con un token válido. | Usar la autenticación de usuarios de Pusher y cortar sus conexiones al revocar las sesiones. |
| Las notificaciones push de Android nombran a quien actuó, así que ese nombre pasa por Pusher Beams y Firebase Cloud Messaging (RNF-SEG-12). | Un servicio externo conoce nombres de usuarios. | Los textos no incluyen montos ni nombres de gastos. | Mandar un texto genérico ("Tenés novedades en Compartidos") y mostrar el detalle solo dentro de la app. |
| El límite de inicio de sesión cuenta por email e IP; un ataque distribuido entre muchas IP contra una misma cuenta no queda limitado (RNF-SEG-16). | Prueba de contraseñas a gran escala. | Límite de 30 intentos por IP y bloqueo temporal propio de Firebase ante muchos intentos fallidos. | Un límite por cuenta que pida un captcha en lugar de bloquear, para no dejar al dueño afuera. |

### Datos y reglas de negocio

| Limitación | Riesgo | Cómo se mitiga hoy | Cómo se resolvería |
| --- | --- | --- | --- |
| El comentario de un pago no se puede editar ni borrar después de registrado, y solo se puede escribir en un pago directo (RF-PAG-11). | Un error de tipeo queda en el historial del gasto y, en un gasto compartido, también lo ve la otra persona. Los pagos hechos en una sesión de pago no llevan comentario. | Revertir el pago y volver a registrarlo con el comentario correcto (en un gasto compartido, retirarlo si todavía está pendiente). | Un endpoint para que quien registró el pago edite su comentario, que actualice también el pago vinculado de la copia, y un comentario por gasto marcado en la sesión de pago que se guarde al finalizarla. |
| El nombre del registro (mínimo 2 caracteres) solo lo validan los clientes (RF-AUT-01). | Una llamada directa a la API crea una cuenta con un nombre vacío o de un carácter. | Los dos clientes validan antes de enviar. | Validar también en `AuthController.register`. |
| Al revertir un pago compartido que no tiene pago vinculado en la copia, solo se revierte ese pago (RF-CMP-14). | Las dos partes quedan con cuotas pagas distintas. | Solo pasa con pagos registrados antes de que existiera el vínculo. | Reconstruir el vínculo de esos pagos con una migración. |
| Eliminar una entidad no alcanza a sus gastos pausados, así que un gasto compartido pausado de esa entidad sigue vinculado al de la otra persona (RF-GAS-19, RF-ENT-05). | La otra persona puede pedir reanudarlo y quien eliminó la entidad aprobarlo desde Compartidos: el gasto vuelve activo dentro de una entidad eliminada y reaparece al restaurarla. | Es poco frecuente: requiere pausar un gasto compartido y después eliminar su entidad. Eliminar el gasto pausado antes de la entidad lo desvincula. | Al eliminar la entidad, cerrar también los compartidos de sus gastos pausados (`cerrarCompartidos` con esos ids) y cancelar sus solicitudes pendientes. |
| Las sesiones de pago terminadas antes de que el snapshot guardara las categorías de cada gasto usan, en el gráfico por categoría, las categorías actuales del gasto (RF-DSH-07). | Si después se cambiaron las categorías de un gasto, la distribución de esas sesiones viejas no refleja cómo estaba en ese momento. | Las sesiones nuevas guardan sus categorías y no cambian. | No tiene solución exacta: el dato de esas sesiones no se guardó. Se podría marcar en el gráfico qué sesiones usan categorías actuales. |
| Las sesiones futuras de los gráficos son una proyección: suponen que en cada sesión se paga una cuota de cada gasto activo, y el sistema no sabe cada cuánto se hacen las sesiones de pago (RF-DSH-07). | Si se pagan dos cuotas de un gasto en una misma sesión, o se saltea una sesión, la proyección no coincide con lo que pase. | Las sesiones pasadas muestran lo que efectivamente se pagó, sacado del historial de sesiones. | Proyectar a partir de lo que se pagó en las últimas sesiones. |
| Las fechas se muestran con un corrimiento de 3 horas respecto de la hora local (RNF-INT). | Movimientos que parecen hechos en otro horario u otro día. | — | Formatear todas las fechas en un solo lugar, convirtiendo desde UTC a la zona del dispositivo, con pruebas cerca de medianoche. |
| Una base que no ejecutó `migrations/manual/2026-11-21_monedas_bcra.sql` puede rechazar con un 500 las monedas que le falten (RNF-INT). | Error al crear un gasto en una moneda nueva. | La migración agrega todas las monedas y se puede ejecutar más de una vez. | Una herramienta de migraciones que lleve registro de cuáles se ejecutaron en cada base. |

### Rendimiento

| Limitación | Riesgo | Cómo se mitiga hoy | Cómo se resolvería |
| --- | --- | --- | --- |
| Algunas acciones de Compartidos todavía vuelven a pedir todo el listado después de actualizar la tarjeta: aprobar un gasto o una edición, y confirmar o rechazar un pago o aceptar una reversión cuando quedan otros pagos pendientes del mismo gasto. Cambian datos que el cliente no puede calcular solo: pagos que aparecen al aprobar, número de cuota de los otros pagos, monto o cuotas editados (RNF-REN-09). | Una consulta de más en esos casos. | Las demás acciones no recargan nada; las recargas son en segundo plano, sin indicador de carga, y las pantallas usan el cache de datos (RNF-REN-07). | Que cada acción devuelva los elementos del listado que cambió, para aplicarlos sin volver a pedir todo. |
| El dashboard no se pagina: trae todos los gastos activos de todas las entidades. También lo usan los gráficos y el resumen copiado del detalle de una entidad (`GET /dashboard?entity_id=`) (RNF-REN-02). | Con muchos gastos activos la respuesta crece y tarda más. | Es una decisión: balances, gráficos, resumen y sesión de pago necesitan el conjunto completo, y los gastos activos son los que se pagan en cada sesión, así que su cantidad se mantiene acotada. Finalizados, eliminados e historiales, que crecen sin límite, sí se paginan (RNF-REN-10). | Que la API calcule los totales y los gráficos y el cliente pida la lista de gastos por páginas. |
| El historial de un gasto se arma completo en la API en cada página: une los movimientos propios con los pagos recibidos y el evento de compartido, numera los pagos y recién después corta la página (RNF-REN-10). | Un gasto con muchísimos movimientos hace más trabajo por página. | Un gasto tiene pocas decenas de movimientos; la respuesta al cliente sí va por páginas. | Guardar el número de cuota y unir los eventos en una consulta paginada. |
| Las mediciones de carga se hicieron con la API y la base en una misma máquina; no miden Vercel, Supabase ni la red de producción (RNF-REN-08). | El rendimiento real puede ser peor que el medido. | Cada acción frecuente evita consultas en serie (guía de arquitectura de la API). | Repetir las mediciones contra un entorno de producción de prueba. |
| La API no tiene registro estructurado (niveles, persistencia, búsqueda): escribe en la consola. | Un error de producción es difícil de rastrear. | Vercel guarda la salida de la consola de cada función. | Un logger con niveles, sin datos sensibles, enviado a un servicio de registros. |

### Localización

| Limitación | Riesgo | Cómo se mitiga hoy | Cómo se resolvería |
| --- | --- | --- | --- |
| Los textos que redacta la API (errores sin traducción en el catálogo del cliente y detalle de algunos movimientos) llegan en español con la interfaz en inglés. En la app, los errores de validación del inicio de sesión y el registro están escritos en el código, en español y sin tildes (RNF-LOC). | Mensajes en otro idioma. | Los errores frecuentes tienen texto propio en el catálogo de cada cliente. | Que la API mande solo códigos y parámetros, y que los clientes armen todos los textos. |

### Pruebas

| Limitación | Riesgo | Cómo se mitiga hoy | Cómo se resolvería |
| --- | --- | --- | --- |
| Las pruebas de componentes y widgets cubren autenticación, compartidos y sesión de pago, no todas las pantallas (RNF-MAN). | Un error visual en otra pantalla no se detecta antes de publicar. | Las reglas de esas pantallas están en funciones puras con pruebas. | Sumar pruebas de las pantallas restantes, empezando por el dashboard y el detalle del gasto. |
| El flujo completo de la app en Android se ejecuta a mano, porque requiere un emulador (RNF-MAN). | Una regresión en la app llega al pipeline sin detectarse. | Las pruebas de lógica y widgets sí corren en el pipeline. | Correrlo en un emulador dentro de GitHub Actions. |
| En la API no tienen pruebas unitarias los services de categorías y dashboard (RNF-MAN). | Un cambio en esas reglas no se detecta. | Las pruebas de integración pasan por esas rutas. | Pruebas unitarias con repositorios simulados, como el resto de los services. |

## Trabajo futuro

Funcionalidad conversada que todavía no existe. Ninguna es un requerimiento vigente.

| Tema | Qué falta | Notas |
| --- | --- | --- |
| Imágenes | Asociar una imagen a gastos y entidades, con su respaldo si no carga. | Cambia la base, la API y los dos clientes. |
| Planes y cobro | Planes gratis y premium, y cobro con link de pago de Mercado Pago. | El cobro depende de definir qué incluye cada plan. |
| Gráficos | Explicar que muestran una cuota por gasto activo y no lo gastado en cada mes; nuevos gráficos; gráficos en el historial de sesiones. | — |
| Notificaciones push en iOS | Hoy las push son solo de Android (RF-NOT-04). | Requiere APNs y su configuración en Pusher Beams. |
| Vistas | Modo simple y avanzado; entidad como tarjeta con sus vencimientos; agrupar gastos; otra forma de mostrar los gastos pendientes en el dashboard. | Necesitan definir el diseño antes de programarlos. |
| Calidad técnica | Registro estructurado, estados de carga globales, revisión de desbordes en pantallas chicas y textos largos. | — |
| Publicación y difusión | Medición de visitas y SEO de las páginas públicas, revisión profesional de los términos y condiciones y de la política de privacidad, manual de usuario de la app, dominio propio en GitHub Pages. | La medición requiere consentimiento y aviso de privacidad. |
