# Guías de desarrollo

Guías para trabajar en los tres proyectos de Expense Manager. Cada proyecto tiene su guía de arquitectura en su propio repo, en `.claude/guides/`. Leé la del proyecto que vayas a tocar **antes** de escribir código; si el cambio cruza proyectos, leé las de todos los afectados.

| Guía                                       | Dónde está                                   | Cuándo leerla                                                                                                                                                                      |
| ------------------------------------------ | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [arquitectura-web.md](arquitectura-web.md) | este repo                                    | Cualquier cambio en `web-plataformas-de-desarrollo`                                                                                                                                |
| `arquitectura-flutter.md`                  | `.claude/guides/` del repo de la app Flutter | Cualquier cambio en la app Flutter                                                                                                                                                 |
| `arquitectura-api.md`                      | `.claude/guides/` del repo de la API         | Cualquier cambio en la API                                                                                                                                                         |
| [convenciones.md](convenciones.md)         | este repo                                    | Antes de revisar o corregir convenciones en cualquiera de los tres proyectos: qué es una inconsistencia, reglas comunes, valores que tienen que coincidir y decisiones registradas |
| [convenciones-web.md](convenciones-web.md) | este repo                                    | Al escribir código en la web: nombres, ubicación, estilo, pruebas y lo prohibido                                                                                                   |
| `convenciones-flutter.md`                  | `.claude/guides/` del repo de la app Flutter | Al escribir código en la app Flutter                                                                                                                                               |
| `convenciones-api.md`                      | `.claude/guides/` del repo de la API         | Al escribir código en la API                                                                                                                                                       |
| [documentacion.md](documentacion.md)       | este repo                                    | Al terminar cualquier cambio, en cualquiera de los tres proyectos: qué documentación y qué guías hay que actualizar                                                                |

Qué describe cada cosa:

- **Las guías de arquitectura** — _cómo_ se construye cada proyecto: capas, flujos, checklists, trampas.
- **Los archivos de convenciones** — _qué regla seguir_ al escribir código, y cómo decidir si algo es una inconsistencia.
- **[`docs/`](../../docs/)** — _qué_ hace el sistema: descripción general (objetivos y alcance), requerimientos funcionales, no funcionales, casos de uso y diagramas.
- **`CLAUDE.md`** de cada repo — resumen operativo de ese repo (comandos, estructura) y las reglas transversales.
