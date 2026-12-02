/**
 * Cliente HTTP para la API REST (http://localhost:3000).
 * Contiene únicamente las peticiones GET, POST, PUT y DELETE hacia JSON Server.
 */

/* ============================================================================
 * MÓDULO 1: CONFIGURACIÓN DE LA API
 * ============================================================================ */

const API_URL = "http://localhost:3000";
const RECURSOS = ["programas", "aprendices", "instructores", "cursos", "matriculas", "calificaciones"];

/* ============================================================================
 * MÓDULO 2: FUNCIÓN BASE DE PETICIONES (FETCH + ASYNC/AWAIT + TRY/CATCH)
 * ============================================================================ */

/**
 * Envía una petición HTTP y devuelve { ok, status, data, descripcion }.
 * @param {string} ruta
 * @param {RequestInit} [opciones]
 * @param {string} [mensajeExito]
 */
async function peticion(ruta, opciones = {}, mensajeExito = "Solicitud completada.") {
    try {
        const res = await fetch(`${API_URL}${ruta}`, {
            headers: { "Content-Type": "application/json" },
            ...opciones,
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
            return {
                ok: false,
                status: res.status,
                data,
                descripcion: data?.error || res.statusText || "Error en la solicitud.",
            };
        }

        return { ok: true, status: res.status, data, descripcion: mensajeExito };
    } catch {
        return {
            ok: false,
            status: "Sin conexión",
            data: null,
            descripcion: "No se pudo conectar con el servidor local.",
        };
    }
}

/* ============================================================================
 * MÓDULO 3: MÉTODOS CRUD (GET, POST, PUT, DELETE)
 * ============================================================================ */

/** GET /:recurso — Consulta todos los registros de una colección. */
export async function obtenerTodos(recurso) {
    const res = await peticion(`/${recurso}`);
    if (res.ok && Array.isArray(res.data)) {
        const n = res.data.length;
        res.descripcion = `Se consultaron ${n} ${n === 1 ? "registro" : "registros"} correctamente.`;
    }
    return res;
}

/** POST /:recurso — Crea un nuevo registro en el servidor. */
export function crearRegistro(recurso, datos) {
    return peticion(
        `/${recurso}`,
        { method: "POST", body: JSON.stringify(datos) },
        "El nuevo registro se guardó correctamente en el servidor."
    );
}

/** PUT /:recurso/:id — Actualiza un registro existente. */
export function actualizarRegistro(recurso, id, datos) {
    return peticion(
        `/${recurso}/${encodeURIComponent(id)}`,
        { method: "PUT", body: JSON.stringify(datos) },
        `El registro #${id} se actualizó correctamente.`
    );
}

/** DELETE /:recurso/:id — Elimina un registro del servidor. */
export function eliminarRegistro(recurso, id) {
    return peticion(
        `/${recurso}/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        `El registro #${id} se eliminó correctamente.`
    );
}

/** GET paralelo — Carga el resumen de las 6 colecciones para el inicio. */
export async function consultarResumenInicial() {
    const lista = await Promise.all(RECURSOS.map(async (r) => [r, await obtenerTodos(r)]));
    const colecciones = {};
    let primerError = null;
    let total = 0;

    for (const [recurso, res] of lista) {
        colecciones[recurso] = res.ok && Array.isArray(res.data) ? res.data : [];
        total += colecciones[recurso].length;
        if (!res.ok && !primerError) primerError = res;
    }

    if (primerError) {
        return { ok: false, status: primerError.status, colecciones, descripcion: primerError.descripcion };
    }

    return {
        ok: true,
        status: 200,
        colecciones,
        descripcion: `Se cargó el resumen general con ${total} ${total === 1 ? "registro" : "registros"}.`,
    };
}
