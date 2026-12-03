# Gestión Académica SENA (MVP)

Aplicación web para administrar la información académica del SENA mediante peticiones HTTP (`GET`, `POST`, `PUT`, `PATCH` y `DELETE`) hacia una API REST local en `http://localhost:3000`.

## Módulos disponibles

- **Programas:** registro y gestión de programas de formación.
- **Aprendices:** administración de aprendices y su estado (`Activo` / `Inactivo`).
- **Instructores:** registro del equipo de instructores y su especialidad.
- **Cursos:** gestión de cursos con intensidad horaria e instructor asignado.
- **Matrículas:** inscripción de aprendices a los cursos disponibles.
- **Calificaciones:** registro de resultados académicos por matrícula.

## Características principales

- **Operaciones HTTP completas:** `GET`, `POST`, `PUT`, `PATCH` y `DELETE` mediante `fetch`, `async/await` y manejo de errores con `try/catch`.
- **Tablas priorizadas y legibles:** ocultamiento de identificadores internos, encabezados descriptivos, nombre completo unificado en aprendices e instructores y acciones simplificadas.
- **Interruptor de estado (`PATCH`):** control accesible por fila en `Aprendices` para alternar entre `Activo` e `Inactivo`.
- **Alertas visuales académicas:** resaltado automático de calificaciones inferiores a `3.0` en la tabla de `Calificaciones`.
- **Búsqueda optimizada y estados claros:** filtrado que ignora tildes y mayúsculas sobre columnas visibles y registros relacionados, diferenciando tablas vacías de búsquedas sin resultados.
- **Confirmaciones integradas y prevención de pérdida de datos:** modales accesibles que reemplazan las alertas nativas del navegador al eliminar registros o al descartar cambios sin guardar.
- **Prueba controlada `404 Not Found`:** botón en el panel inicial para consultar un recurso inexistente y mostrar una alerta amigable sin bloquear el aplicativo.
- **Validaciones instantáneas y accesibilidad:** verificación en tiempo real mientras se escribe, navegación por teclado (`Escape`, trampa de foco, enlace de salto) y diseño adaptable a dispositivos móviles.
- **Cola de notificaciones emergentes:** avisos compactos (`280`–`320 px`) en la esquina inferior derecha con ícono, código HTTP, mensaje breve, prioridad de errores, prevención de duplicados, cierre manual y duración de `2 s` para éxitos y `5 s` para errores.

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

### Prueba controlada `404 Not Found` sin bloqueo

![Alerta amigable ante recurso inexistente 404](docs/img/prueba-404-no-bloqueante.png)

## Documentación del repositorio

- [Guía de colaboración y flujo de ramas](CONTRIBUTING.md)
- [Convenciones de commits](docs/COMMITS.md)
- [Historial de cambios](CHANGELOG.md)
