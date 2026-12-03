# Gestión Académica SENA

Aplicación web MVP independiente para administrar la información académica del SENA mediante peticiones HTTP (`GET`, `POST`, `PUT`, `PATCH` y `DELETE`) hacia una API REST local en `http://localhost:3000`.

## Módulos disponibles

- **Programas:** registro y gestión de programas de formación.
- **Aprendices:** administración de aprendices y su estado (`Activo` / `Inactivo`).
- **Instructores:** registro del equipo de instructores y su especialidad.
- **Cursos:** gestión de cursos con intensidad horaria e instructor asignado.
- **Matrículas:** inscripción de aprendices a los cursos disponibles.
- **Calificaciones:** registro de resultados académicos por matrícula.

## Características principales

- **Operaciones HTTP completas y sincronización automática:** `GET`, `POST`, `PUT`, `PATCH` y `DELETE` mediante `fetch`, `async/await` y manejo de errores con `try/catch`, con actualización automática de los datos al cambiar de vista, tras cada operación o al volver a la pestaña.
- **Tablas priorizadas y legibles:** ocultamiento de identificadores internos, encabezados descriptivos, nombre completo unificado en aprendices e instructores y acciones simplificadas.
- **Interruptor de estado (`PATCH`):** control accesible por fila en `Aprendices` para alternar entre `Activo` e `Inactivo`.
- **Alertas visuales académicas:** resaltado automático de calificaciones inferiores a `3.0` en la tabla de `Calificaciones`, conservando precisión de hasta 2 decimales (`2.95`, `3.75`).
- **Búsqueda optimizada y estados claros:** filtrado que ignora tildes y mayúsculas sobre columnas visibles y registros relacionados, diferenciando tablas vacías de búsquedas sin resultados.
- **Confirmaciones integradas y prevención de pérdida de datos:** modales accesibles que reemplazan las alertas nativas del navegador al eliminar registros o al descartar cambios sin guardar.
- **Manejo de errores HTTP (`404 Not Found` y red):** captura de respuestas `404` y fallos de conexión en lenguaje claro desde `front-end/js/app.js` con notificación no bloqueante y prueba controlada en entorno aislado (`consultarRecursoInexistente`).
- **Validaciones instantáneas y accesibilidad:** verificación en tiempo real mientras se escribe, navegación por teclado (`Escape`, trampa de foco, enlace de salto) y diseño adaptable a dispositivos móviles.
- **Cola de notificaciones emergentes:** avisos compactos (`280`–`320 px`) en la esquina inferior derecha con ícono, código HTTP y mensaje breve comprensible para operaciones de escritura y errores (sin avisos innecesarios en consultas `GET` de navegación), cola priorizada por errores, prevención de duplicados, cierre manual y duración de `2 s` para éxitos y `5 s` para errores.

## Instalación y ejecución

### Requisitos

- Node.js y npm instalados.

### Pasos

1. Instala las dependencias del servidor desde la carpeta `server/`:

   ```bash
   cd server
   npm install
   ```

2. Inicia el servidor JSON Server en el puerto `3000` sirviendo también el frontend:

   ```bash
   npx json-server db.json --host localhost --port 3000 --static ../front-end
   ```

3. Abre en el navegador:

   ```text
   http://localhost:3000/
   ```

> También puedes iniciar únicamente `npx json-server db.json` en `server/` y abrir `front-end/index.html` con un servidor local (como Live Server), manteniendo la API en `http://localhost:3000`.

## Evidencias de ejecución

### Ejecución simultánea del cliente web y consola de JSON Server

![Ejecución simultánea del cliente web y actividad en consola de JSON Server](docs/img/ejecucion-simultanea-consola.png)

### Alternancia de estado con `PATCH` en Aprendices

![Alternancia de estado Activo e Inactivo con PATCH](docs/img/aprendices-patch-estado.png)

### Resaltado de calificaciones inferiores a `3.0`

![Resaltado visual de calificaciones menores a 3.0](docs/img/calificaciones-nota-baja.png)

### Manejo de error HTTP `404 Not Found` sin bloqueo

![Notificación no bloqueante ante respuesta HTTP 404](docs/img/prueba-404-no-bloqueante.png)

## Validación y pruebas

El aplicativo superó todas las pruebas funcionales y de regresión en los seis módulos sobre un entorno aislado (`db.json` temporal), verificando operaciones `GET`, `POST`, `PUT`, `PATCH` y `DELETE`, validaciones instantáneas, cola de notificaciones, precisión decimal, accesibilidad y diseño móvil (todos los criterios en estado 🟢 Verde).

Consulta el informe completo, el semáforo de evaluación y las evidencias en [Evaluación funcional y pruebas](docs/TESTING.md).

## Documentación y versiones

- [Evaluación funcional y pruebas](docs/TESTING.md)
- [Guía de colaboración y flujo de ramas](CONTRIBUTING.md)
- [Convenciones de commits](docs/COMMITS.md)
- [Historial de cambios](CHANGELOG.md)
- [Publicaciones en GitHub Releases](https://github.com/Santiagopro23YT/actividadJson/releases)
