# Gestión Académica SENA (MVP)

Aplicación web para administrar la información académica del SENA mediante peticiones HTTP (`GET`, `POST`, `PUT`, `PATCH` y `DELETE`) hacia una API REST local en `http://localhost:3000`.

## Módulos disponibles

- **Programas:** registro y gestión de programas de formación.
- **Aprendices:** administración de aprendices y su programa asociado.
- **Instructores:** registro del equipo de instructores y su especialidad.
- **Cursos:** gestión de cursos con programa e instructor asignados.
- **Matrículas:** inscripción de aprendices a los cursos disponibles.
- **Calificaciones:** registro de resultados académicos por matrícula.

## Características principales

- **Operaciones HTTP completas:** `GET`, `POST`, `PUT`, `PATCH` y `DELETE` mediante `fetch`, `async/await` y manejo de errores con `try/catch`.
- **Cambio rápido de estado (`PATCH`):** acción directa por fila en `Aprendices` para alternar entre `Activo` e `Inactivo`.
- **Alertas visuales académicas:** resaltado automático de calificaciones inferiores a `3.0` en la tabla de `Calificaciones`.
- **Prueba controlada `404 Not Found`:** botón en el panel inicial para consultar un recurso inexistente y mostrar una alerta amigable sin bloquear el aplicativo.
- **Validaciones instantáneas:** validación de formato, longitudes, rangos, fechas y duplicados en tiempo real mientras se escribe o modifica cada campo.
- **Notificaciones emergentes:** mensajes de 3 segundos con el código HTTP (`(200)`, `(201)`, `(404)`) y descripción de la acción o error.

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
