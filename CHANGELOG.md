# Historial de cambios

Los cambios se agrupan por versión y fecha de desarrollo en el repositorio.

## Versión 0.1.0 (MVP) — 2026-12-02

Primera versión mínima viable (MVP) del aplicativo de gestión académica conectada a JSON Server en `http://localhost:3000`.

### Cambios incluidos

- **Interfaz tipo dashboard con modal CRUD:** Se diseñaron `front-end/index.html` y `front-end/css/styles.css` con barra lateral colapsable, barra superior con estado de conexión, tarjetas de resumen, tabla con búsqueda y modal de creación/edición usando el logo del SENA y los íconos del proyecto.
- **Lógica modular en frontend:** Se estructuró `front-end/js/app.js` por módulos documentados para configuración, esquemas de los seis recursos (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas` y `calificaciones`), servicio HTTP (`GET`, `POST`, `PUT`, `DELETE`) con `fetch`, `async/await` y `try/catch`, validaciones simples y renderizado dinámico.
- **Mensajes emergentes de 10 segundos:** Se implementó el sistema de notificaciones tipo toast que permanece visible durante 10 segundos mostrando el código HTTP de cada solicitud o error y la descripción de la operación realizada.
- **Documentación del repositorio:** Se adaptaron `README.md`, `CONTRIBUTING.md` y `CHANGELOG.md` al alcance actual del MVP y al flujo de ramas `dev`, `qa` y `main`.
