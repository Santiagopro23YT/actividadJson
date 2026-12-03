# Historial de cambios

Los cambios se agrupan por versión y fecha de desarrollo en el repositorio.

## Versión 1.0.1 — 2026-12-02

Versión de mantenimiento enfocada en simplificar la interfaz principal, automatizar la sincronización de datos, reducir avisos innecesarios y clarificar los mensajes de error y validación.

### Cambios incluidos

- **Eliminación de botones redundantes y de prueba:** Se retiraron los botones **Probar 404**, **Actualizar panel** y **Recargar** de `front-end/index.html` y `front-end/js/ui.js`, manteniendo `consultarRecursoInexistente` en `front-end/js/app.js` y el manejo no bloqueante de respuestas `404`.
- **Sincronización automática de datos:** Se aseguró la actualización automática del panel inicial y de cada módulo al navegar, después de cada operación `POST`, `PUT`, `PATCH` o `DELETE`, y al recuperar foco o visibilidad en la pestaña.
- **Reducción de notificaciones innecesarias:** Se suprimieron las notificaciones emergentes de éxito para consultas `GET` de navegación, conservando los avisos con código HTTP para operaciones de escritura y errores.
- **Mensajes claros para el usuario:** Se sustituyeron términos técnicos en validaciones y errores por explicaciones comprensibles en español, preservando los códigos HTTP.
- **Reorganización documental:** Se trasladaron la evaluación funcional, el semáforo y los resultados de pruebas a `docs/TESTING.md`, manteniendo en `README.md` únicamente el resumen de validación y los enlaces a la documentación y GitHub Releases.

## Versión 1.0.0 — 2026-12-02

Versión estable del aplicativo MVP independiente de gestión académica conectado a JSON Server en `http://localhost:3000`.

### Correcciones y verificación final

- **Cola de notificaciones sin interrupción ni redundancia:** Se corrigió la cola en `front-end/js/ui.js` para que un error entrante se priorice en la cola sin interrumpir anticipadamente un aviso de éxito visible, se eliminó texto redundante y referencias a `#id` internos en los mensajes emergentes, y se descartaron notificaciones pendientes o respuestas tardías de módulos anteriores al cambiar de sección.
- **Precisión decimal en calificaciones:** Se preservó la presentación de hasta 2 decimales (`2.95`, `3.75`) en la tabla de `Calificaciones` y se ajustó `step="0.01"` en el campo numérico para alinear entrada, validación y resaltado `< 3.0`.
- **Verificación integral aprobada:** Se ejecutaron pruebas funcionales y de regresión en los seis módulos sobre un `db.json` aislado (CRUD completo, `PATCH`, `404`, validaciones instantáneas, persistencia, accesibilidad y responsividad móvil).

## Versión 0.1.0 (MVP) — 2026-12-02

Primera versión mínima viable (MVP) del aplicativo de gestión académica conectada a JSON Server en `http://localhost:3000`.

### Cambios incluidos

- **Interfaz tipo dashboard con modal CRUD:** Se diseñaron `front-end/index.html` y `front-end/css/styles.css` con barra lateral colapsable, tarjetas de resumen, tabla con búsqueda y modal de creación/edición usando el logo del SENA y los íconos del proyecto.
- **Separación entre cliente API e interfaz:** Se dejó `front-end/js/app.js` dedicada exclusivamente a las peticiones HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) hacia `http://localhost:3000` con `fetch`, `async/await`, `try/catch`, tiempo límite de espera (`AbortController`), validación de recursos/parámetros, prueba controlada `404` y mensajes HTTP en español; y se trasladó la lógica visual, el manejo de estilos CSS, las validaciones en tiempo real y el renderizado a `front-end/js/ui.js`.
- **Acción `PATCH`, alertas visuales y evidencias:** Se incorporó el interruptor accesible por fila para alternar el estado `Activo`/`Inactivo` de aprendices mediante `PATCH`, el resaltado visual para calificaciones inferiores a `3.0`, la prueba controlada hacia un recurso inexistente (`404 Not Found`) con alerta amigable no bloqueante y las capturas de ejecución simultánea en `README.md`.
- **Mejoras de UI/UX, accesibilidad y cola de notificaciones:** Se ocultaron los identificadores internos en las tablas de los seis módulos, se unificaron nombres y apellidos, se reemplazaron encabezados técnicos por etiquetas claras, se simplificaron los botones de acción, se corrigió la concordancia gramatical, se optimizó la búsqueda sin tildes ni mayúsculas incluyendo datos relacionados, se diferenciaron los estados vacíos de las búsquedas sin resultados, se añadieron modales personalizados de confirmación (eliminación y cambios sin guardar), se reforzó la navegación por teclado y vista móvil, y se rediseñaron las notificaciones con cola priorizada (`2 s` éxito / `5 s` error, `280`–`320 px`).
- **Cola de notificaciones emergentes:** Se implementó un sistema compacto y discreto en la esquina inferior derecha (`280`–`320 px`) que muestra una notificación a la vez con código HTTP, ícono, mensaje breve, prioridad para errores, deduplicación, cierre manual y animaciones suaves.
- **Validación estricta en frontend:** Se incorporaron en `front-end/js/ui.js` reglas por campo (normalización de espacios y mayúsculas/minúsculas, longitudes mínimas y máximas, patrones estrictos para códigos, documentos no nulos, nombres sin signos repetidos ni números, teléfonos, correos sin puntos consecutivos, títulos con letras obligatorias, edad mínima y bloqueo de notación científica/HTML, validación de referencias e impedimento de eliminación con registros dependientes).
- **Documentación del repositorio:** Se adaptaron `README.md`, `CONTRIBUTING.md` y `CHANGELOG.md` al alcance actual del MVP y al flujo de ramas `dev`, `qa` y `main`.
