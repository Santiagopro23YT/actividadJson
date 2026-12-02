# Historial de cambios

Los cambios se agrupan por versión y fecha de desarrollo en el repositorio.

## Versión 0.1.0 (MVP) — 2026-12-02

Primera versión mínima viable (MVP) del aplicativo de gestión académica conectada a JSON Server en `http://localhost:3000`.

### Cambios incluidos

- **Interfaz tipo dashboard con modal CRUD:** Se diseñaron `front-end/index.html` y `front-end/css/styles.css` con barra lateral colapsable, tarjetas de resumen, tabla con búsqueda y modal de creación/edición usando el logo del SENA y los íconos del proyecto.
- **Separación entre cliente API e interfaz:** Se dejó `front-end/js/app.js` dedicada exclusivamente a las peticiones HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) hacia `http://localhost:3000` con `fetch`, `async/await`, `try/catch`, tiempo límite de espera (`AbortController`), validación de recursos/parámetros, prueba controlada `404` y mensajes HTTP en español; y se trasladó la lógica visual, el manejo de estilos CSS, las validaciones en tiempo real y el renderizado a `front-end/js/ui.js`.
- **Acción `PATCH`, alertas visuales y evidencias:** Se incorporó el botón por fila para alternar el estado `Activo`/`Inactivo` de aprendices mediante `PATCH`, el resaltado visual para calificaciones inferiores a `3.0`, la prueba controlada hacia un recurso inexistente (`404 Not Found`) con alerta amigable no bloqueante y las capturas de ejecución simultánea en `README.md`.
- **Mensajes emergentes de 3 segundos:** Se implementó el sistema de notificaciones tipo toast que permanece visible durante 3 segundos mostrando el código HTTP de cada solicitud o error y la descripción de la operación realizada.
- **Validación estricta en frontend:** Se incorporaron en `front-end/js/ui.js` reglas por campo (normalización de espacios y mayúsculas/minúsculas, longitudes mínimas y máximas, patrones estrictos para códigos, documentos no nulos, nombres sin signos repetidos ni números, teléfonos, correos sin puntos consecutivos, títulos con letras obligatorias, edad mínima y bloqueo de notación científica/HTML, validación de referencias e impedimento de eliminación con registros dependientes).
- **Documentación del repositorio:** Se adaptaron `README.md`, `CONTRIBUTING.md` y `CHANGELOG.md` al alcance actual del MVP y al flujo de ramas `dev`, `qa` y `main`.
