# Gestión Académica SENA (v1.0.0)

Aplicación web MVP independiente para administrar la información académica del SENA mediante peticiones HTTP (`GET`, `POST`, `PUT`, `PATCH` y `DELETE`) hacia una API REST local en `http://localhost:3000`.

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
- **Alertas visuales académicas:** resaltado automático de calificaciones inferiores a `3.0` en la tabla de `Calificaciones`, conservando precisión de hasta 2 decimales (`2.95`, `3.75`).
- **Búsqueda optimizada y estados claros:** filtrado que ignora tildes y mayúsculas sobre columnas visibles y registros relacionados, diferenciando tablas vacías de búsquedas sin resultados.
- **Confirmaciones integradas y prevención de pérdida de datos:** modales accesibles que reemplazan las alertas nativas del navegador al eliminar registros o al descartar cambios sin guardar.
- **Prueba controlada `404 Not Found`:** botón en el panel inicial para consultar un recurso inexistente y mostrar una alerta amigable sin bloquear el aplicativo.
- **Validaciones instantáneas y accesibilidad:** verificación en tiempo real mientras se escribe, navegación por teclado (`Escape`, trampa de foco, enlace de salto) y diseño adaptable a dispositivos móviles.
- **Cola de notificaciones emergentes:** avisos compactos (`280`–`320 px`) en la esquina inferior derecha con ícono, código HTTP y mensaje breve no redundante, cola priorizada por errores sin interrumpir avisos activos, descarte de notificaciones pendientes al cambiar de módulo, prevención de duplicados, cierre manual y duración de `2 s` para éxitos y `5 s` para errores.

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

## Evaluación funcional (Semáforo v1.0.0)

Criterio: 🟢 **Verde** (aprobado) · 🟡 **Amarillo** (parcial) · 🔴 **Rojo** (grave).

| Aspecto evaluado | Estado | Evidencia observada |
|---|---|---|
| CRUD y persistencia en los 6 módulos (`db.json` aislado) | 🟢 Verde | `POST` (`201`), `GET` (`200`), `PUT` (`200`), `PATCH` (`200`), `DELETE` (`200`) y prueba `404` verificados; persistencia comprobada y limpieza final a `0` registros en las 6 colecciones (`109` peticiones HTTP). |
| Validaciones instantáneas e integridad referencial | 🟢 Verde | Errores inmediatos al escribir (`AD--1`, `Juan123`), límite de 2 decimales en notas, `aria-describedby` y bloqueo de eliminación con registros dependientes. |
| Notificaciones emergentes (cola, brevedad y cambio de módulo) | 🟢 Verde | Ancho `312 px` abajo a la derecha; el error no interrumpe un éxito activo y pasa al frente de la cola; mensajes sin redundancia (`404 Recurso no encontrado`); limpieza al cambiar de módulo. |
| Precisión decimal en calificaciones | 🟢 Verde | Notas con 2 decimales (`2.95`, `3.75`) conservan exactitud visual y el resaltado `< 3.0` aplica correctamente sobre `2.95`. |
| Accesibilidad, teclado y diseño móvil | 🟢 Verde | `.skip-link`, `aria-current="page"`, `role="switch"`, modales personalizados (`Escape` y confirmación de cambios sin guardar) sin diálogos nativos, y vista `390×844` sin desbordamiento horizontal. |

## Documentación del repositorio

- [Guía de colaboración y flujo de ramas](CONTRIBUTING.md)
- [Convenciones de commits](docs/COMMITS.md)
- [Historial de cambios](CHANGELOG.md)
