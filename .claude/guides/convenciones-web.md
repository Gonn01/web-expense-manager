# Convenciones — Web React (`web-plataformas-de-desarrollo`)

Reglas para escribir código en la web. El criterio para decidir qué es una inconsistencia y las reglas comunes a los tres proyectos están en [convenciones.md](convenciones.md). El detalle de cada capa, en [arquitectura-web.md](arquitectura-web.md).

## 1. Nombres

| Qué                     | Forma                                                                                                                            | Ejemplo                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Componente              | `PascalCase.jsx`, un componente por archivo, export por defecto                                                                  | `ExpenseCard.jsx`                            |
| Página                  | `pages/<feature>/<Feature>.jsx`                                                                                                  | `pages/dashboard/Dashboard.jsx`              |
| Carpeta de una pantalla | snake_case en español                                                                                                            | `detalle_entidad/`, `entidades_financieras/` |
| Hook                    | `use-<nombre>.js`                                                                                                                | `use-paged-list.js`                          |
| Hooks de una pantalla   | `use-<feature>-data.js` (API y stores) y `use-<feature>-ui.js` (estado de la interfaz, validación y navegación; usa al de datos) | `use-login-data.js`, `use-login-ui.js`       |
| Store                   | `store/use-<dominio>-store.js`                                                                                                   | `use-settlement-store.js`                    |
| Utilidad                | `kebab-case.js`                                                                                                                  | `format-money.js`                            |
| Prueba de lógica        | `<nombre>.test.js`, al lado del archivo                                                                                          | `convert-currency.test.js`                   |
| Prueba de componente    | `<Nombre>.test.jsx`, al lado del archivo                                                                                         | `ConfirmPaymentModal.test.jsx`               |
| Enums de dominio        | `Object.freeze` en `utils/enums.js`                                                                                              | `ExpenseStatus.ACTIVE`                       |

ESLint avisa si un archivo no está en PascalCase o kebab-case (`unicorn/filename-case`).

## 2. Ubicación

| Qué                                                                              | Dónde                                                                                                                                         |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Lo que se usa desde una sola carpeta de `pages/` (componente, hook, util, datos) | `pages/<feature>/components/`, `hooks/` o `utils/`, con su test al lado; en `pages/auth/`, en la subcarpeta de la pantalla si la usa una sola |
| Lo que usan dos o más carpetas de `pages/`, o `src/` fuera de `pages/`           | `src/components/`, `src/hooks/`, `src/utils/`                                                                                                 |
| Estado que comparten varias pantallas                                            | `src/store/`                                                                                                                                  |
| Estado de una sola pantalla                                                      | sus hooks `-data` y `-ui`, nunca la página                                                                                                    |
| Llamadas HTTP                                                                    | `src/services/`: `api.js` (API propia) y `api-bcra.js` (cotizaciones del BCRA), y nada más                                                    |
| Clientes de terceros (Firebase, Pusher)                                          | `src/lib/`                                                                                                                                    |
| Textos visibles                                                                  | `src/i18n/locales/es.json` y `en.json`                                                                                                        |
| Funciones o constantes que no son componentes                                    | `utils/`, nunca `components/`                                                                                                                 |

Dentro de su pantalla, los archivos se importan con ruta relativa; desde otra parte, con el alias `@/`.

## 3. Capas

- La página compone: no pide datos ni tiene `useState` propio.
- `use-<feature>-data.js` habla con la API, los stores y Pusher; `use-<feature>-ui.js` guarda el estado de la interfaz (modales, filtros, pestañas). Una pantalla lleva solo los que necesita: sin estado de interfaz no tiene `-ui`; con los datos en un hook compartido no tiene `-data`.
- Los componentes no importan `axios` ni llaman a `services/api.js`: usan un hook o una acción de un store.
- Toda función de `services/api.js` recibe `sessionId` por argumento, lo manda con `sessionHeaders(sessionId)` y devuelve `data.data`.

## 4. Errores y feedback

- Los errores los muestra el interceptor de `services/api.js`. Un `catch` local solo corta el flujo: no vuelve a mostrar el error.
- Un formulario que muestra un error propio lo silencia con `meta: { silentCodes: [...] }`, o está en `SILENT_PATHS`.
- Un código de error nuevo de la API se agrega a `ErrorCode` (`utils/error-codes.js`) y a `ERROR_PRESENTATION` (`utils/error-catalog.js`).
- Los códigos se comparan contra `ErrorCode.X`, nunca contra el texto, también en los tests.
- Snackbar y diálogos con `useSnackbarStore` y `useDialogStore`. Nunca `window.alert` ni `window.confirm`.

## 5. Estilo

- Prettier: 4 espacios, comillas simples, coma final, 100 columnas, punto y coma (`.prettierrc`).
- Comparar contra el enum de `utils/enums.js`, nunca contra un string suelto del dominio.
- Para saber si un gasto es ingreso se usa `isIncome` (`utils/expense-type.js`).
- Todo color de fondo, texto o borde lleva su par `dark:`.
- Mobile-first: clases base para celular, después `sm:`/`md:`/`lg:`. La web funciona desde 360px.
- Montos con `AmountInput` (o `TextInput type="amount"`); nunca `type="number"`.
- Desplegables con `components/Select.jsx`; nunca `<select>` nativo.
- `Intl` y `toLocale*` con `getIntlLocale()`; nunca un locale fijo.
- Textos con `t` de `@/i18n`; `<Trans>` para texto con marcado; plurales con `_one`/`_other`. No se arman oraciones concatenando fragmentos.

## 6. Pruebas

- Vitest. Imports explícitos de `vitest` (`describe`, `it`, `expect`) y descripciones en español.
- Las reglas de negocio se prueban como funciones puras: si una regla vive en un hook o un componente, se saca a `utils/` y se prueba ahí.
- No usar `vi.mock` con el alias `@/`. Para un store, `setState`; para HTTP, `axios.defaults.adapter` antes de importar el módulo con `await import`.
- Los flujos completos van en `e2e/` (Playwright).

## 7. Prohibido

- Comentarios en el código (salvo directivas de herramientas).
- `useState` en una página.
- Llamar a la API desde un componente.
- Filtrar en el cliente una lista paginada.
- Actualizaciones optimistas.
- Un color sin su par `dark:` (salvo los que sirven en los dos temas).
- Cambiar el alias `@/` en un solo archivo: va en `vite.config.js`, `jsconfig.json` y `eslint.config.js`.

## 8. Antes de dar un cambio por terminado

```
npm run lint
npm run format
npm test
npm run build
```

Y además: el mismo cambio funcional en Flutter (paridad) y la documentación actualizada ([documentacion.md](documentacion.md)).
