# Evaluación funcional y pruebas (v1.0.1)

Este documento concentra los resultados de auditoría, pruebas funcionales, pruebas de regresión y evidencias de ejecución del aplicativo **Gestión Académica SENA (v1.0.1)**.

## Entorno y procedimiento de prueba

- **Aislamiento de datos:** Las pruebas se ejecutaron con JSON Server (`http://localhost:3000`) apuntando a una copia temporal de `server/db.json` fuera del repositorio, siguiendo las indicaciones de [pruebas con datos aislados](../CONTRIBUTING.md#pruebas-con-datos-aislados), de modo que `server/db.json` permaneció vacío (`[]` en las seis colecciones).
- **Verificación de sintaxis:** Se validó sin errores mediante `node --check` sobre `front-end/js/app.js` y `front-end/js/ui.js`.
- **Automatización en navegador:** Se ejecutaron flujos completos con `playwright-cli` en resolución de escritorio (`1366×768`) y móvil (`390×844`) usando datos ficticios.

## Criterio del semáforo de evaluación

- 🟢 **Verde:** Aprobado. Cumple el comportamiento esperado sin errores ni desviaciones.
- 🟡 **Amarillo:** Parcial. Cumple parcialmente o requiere ajustes menores sin bloquear la operación.
- 🔴 **Rojo:** Grave. Presenta fallo bloqueante, inconsistencia de datos o incumplimiento funcional.

## Semáforo de resultados generales

| Aspecto evaluado | Estado | Evidencia observada |
|---|---|---|
| CRUD y persistencia en los seis módulos (`db.json` aislado) | 🟢 Verde | `POST` (`201`), `GET` (`200`), `PUT` (`200`), `PATCH` (`200`), `DELETE` (`200`) y prueba `404` ejecutados (`127` peticiones HTTP en la regresión `v1.0.1`); sincronización automática al navegar (`dashboardAutoUpdated: "1 registro"`) y limpieza final a `0` registros en las 6 colecciones. |
| Validaciones instantáneas e integridad referencial | 🟢 Verde | Errores inmediatos en lenguaje claro al escribir (`AD--1`, `Juan123`), límite de hasta 2 decimales en notas, `aria-describedby` enlazado a cada mensaje de error y bloqueo de eliminación con registros dependientes. |
| Cola de notificaciones (prioridad, brevedad y reducción de `GET`) | 🟢 Verde | Contenedor en esquina inferior derecha (`312 px`); sin avisos innecesarios al navegar entre módulos (`toastCountAfterNavOnly: 0`); errores priorizados sin interrumpir éxitos activos, mensajes claros sin redundancia y limpieza al cambiar de sección. |
| Precisión decimal en calificaciones | 🟢 Verde | Notas con 2 decimales (`2.95`, `3.75`) conservan exactitud visual y el resaltado `< 3.0` aplica correctamente sobre `2.95` sin redondeo engañoso a `3.0`. |
| Accesibilidad, teclado y responsividad móvil | 🟢 Verde | Enlace `.skip-link`, `aria-current="page"`, `role="switch"`, modales personalizados sin `window.confirm`/`window.alert`, cierre con `Escape` (modal, confirmación de cambios sin guardar y menú móvil), sin botones redundantes (`removedButtons` en `0`) y vista `390×844` sin desbordamiento horizontal (`scrollWidth: 390`, `clientWidth: 390`). |

## Validación y corrección de hallazgos de auditoría

Antes de cerrar la versión `v1.0.0` se revisaron en código y en ejecución los cuatro hallazgos reportados sobre la capa de interfaz (`front-end/js/ui.js`):

| Hallazgo auditado | Diagnóstico | Corrección aplicada | Estado final |
|---|---|---|---|
| Interrupción anticipada de notificaciones exitosas al recibir un error | Confirmado (`showToast` descartaba el toast `success` activo con `dismissCurrentToast()` al recibir un error). | Se conservó el aviso activo durante su temporizador (`2 s`) y los errores entrantes se encolaron delante de los éxitos pendientes. | 🟢 Verde |
| Contenido redundante en las notificaciones | Confirmado (títulos y descripciones repetían mensajes o exponían `#id` internos). | Se omitió `.toast-desc` cuando coincide con el título o está vacía, dejando código HTTP y mensaje breve. | 🟢 Verde |
| Aparición de notificaciones pendientes de módulos anteriores | Confirmado (`selectSection` no limpiaba la cola previa ni `handleLoadModule` descartaba respuestas tardías). | Se agregó `clearSectionPendingToasts` al navegar y validación de sección activa tras las consultas asíncronas. | 🟢 Verde |
| Pérdida de precisión decimal en calificaciones | Confirmado (la validación admitía 2 decimales pero `formatCellValue` formateaba con `toFixed(1)`). | Se preservan hasta 2 decimales (`2.95`, `3.75`) cuando están presentes y se ajustó `step="0.01"` en el campo numérico. | 🟢 Verde |

## Pruebas funcionales y de regresión por módulo

| Módulo | Flujos verificados | Resultado |
|---|---|---|
| **Programas** | Estado vacío inicial, validación en vivo (`AD--1`), confirmación de cambios sin guardar (`Escape`), creación (`POST`), edición (`PUT`, `27 meses`), persistencia y eliminación (`DELETE`) con modal personalizado. | 🟢 Verde |
| **Aprendices** | Validación en vivo (`Juan123`), unificación de nombre completo, creación (`POST`), alternancia de estado con interruptor (`PATCH` `Activo` / `Inactivo`) y bloqueo de eliminación con matrícula activa. | 🟢 Verde |
| **Instructores** | Creación (`POST`), edición (`PUT`), unificación de nombre completo y búsqueda insensible a tildes y mayúsculas (`ingenieria ramirez`). | 🟢 Verde |
| **Cursos** | Creación (`POST`) con relación a instructor, visualización legible de intensidad horaria (`60 h`) y búsqueda por nombre del instructor. | 🟢 Verde |
| **Matrículas** | Concordancia gramatical (`Nueva matrícula`), creación (`POST`) vinculando aprendiz y curso, y búsqueda por datos del aprendiz relacionado. | 🟢 Verde |
| **Calificaciones** | Creación (`POST`) con nota `2.95` y resaltado `< 3.0`, edición (`PUT`) a `3.75` con transición a nota aprobada, persistencia y eliminación (`DELETE`). | 🟢 Verde |
| **Panel inicial (`Inicio`)** | Conteo de los 6 módulos actualizado automáticamente al entrar o volver a la pestaña (HTTP `200`), sin botones redundantes en la tarjeta principal. | 🟢 Verde |
| **Manejo de HTTP `404` (entorno aislado)** | Validación de `consultarRecursoInexistente()` en `front-end/js/app.js` (`status: 404`) y petición `PATCH` sobre registro inexistente con notificación no bloqueante y recuperación automática al navegar. | 🟢 Verde |

## Evidencias visuales

- [Ejecución simultánea del cliente web y consola de JSON Server](img/ejecucion-simultanea-consola.png)
- [Alternancia de estado Activo e Inactivo con PATCH en Aprendices](img/aprendices-patch-estado.png)
- [Resaltado visual de calificaciones inferiores a 3.0 con precisión decimal](img/calificaciones-nota-baja.png)
- [Manejo controlado de error HTTP 404 sin bloqueo](img/prueba-404-no-bloqueante.png)
