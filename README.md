# Gestión Académica SENA (MVP)

Aplicación web para administrar la información académica del SENA mediante peticiones HTTP (`GET`, `POST`, `PUT` y `DELETE`) hacia una API REST local en `http://localhost:3000`.

## Módulos disponibles

- **Programas:** registro y gestión de programas de formación.
- **Aprendices:** administración de aprendices y su programa asociado.
- **Instructores:** registro del equipo de instructores y su especialidad.
- **Cursos:** gestión de cursos con programa e instructor asignados.
- **Matrículas:** inscripción de aprendices a los cursos disponibles.
- **Calificaciones:** registro de resultados académicos por matrícula.

## Características principales

- Panel tipo dashboard con conteo de registros por módulo y menú lateral adaptable.
- Operaciones `GET`, `POST`, `PUT` y `DELETE` mediante `fetch`, `async/await` y manejo de errores con `try/catch`.
- Validaciones básicas de campos obligatorios, longitud y formato en formularios.
- Mensajes emergentes con duración de 10 segundos que muestran el código HTTP de la respuesta (por ejemplo `(200)`, `(201)`, `(404)`) y la descripción de la acción realizada o del error.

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

## Documentación del repositorio

- [Guía de colaboración y flujo de ramas](CONTRIBUTING.md)
- [Convenciones de commits](docs/COMMITS.md)
- [Historial de cambios](CHANGELOG.md)
