/**
 * Cliente HTTP para la API REST (http://localhost:3000).
 * Centraliza las peticiones GET, POST, PUT, PATCH y DELETE hacia JSON Server,
 * con control de tiempo de espera, validación de parámetros y respuestas uniformes.
 */

/* ============================================================================
 * MÓDULO 1: CONFIGURACIÓN DE LA API Y CATÁLOGO DE ERRORES HTTP
 * ============================================================================ */

const API_URL = "http://localhost:3000";
const TIMEOUT_MS = 8000;
const RECURSOS = new Set([
    "programas",
    "aprendices",
    "instructores",
    "cursos",
    "matriculas",
    "calificaciones",
]);

const MENSAJES_HTTP = {
    400: "La solicitud contiene datos inválidos.",
    404: "No se encontró el recurso o registro solicitado.",
    409: "Existe un conflicto con los datos actuales del servidor.",
    500: "Ocurrió un error interno en el servidor.",
    503: "El servidor no está disponible en este momento.",
};

/* ============================================================================
 * MÓDULO 2: VALIDACIÓN DE ENTRADA Y NÚCLEO FETCH (ASYNC/AWAIT + TRY/CATCH)
 * ============================================================================ */

/** Construye una ruta segura validando el recurso y, si aplica, el id. */
function construirRuta(recurso, id = null) {
    if (!RECURSOS.has(recurso)) return null;
    if (id === null) return `/${recurso}`;
    const idLimpio = String(id ?? "").trim();
    return idLimpio ? `/${recurso}/${encodeURIComponent(idLimpio)}` : null;
}

/** Verifica que los datos enviados en POST/PUT correspondan a un objeto válido. */
function esObjetoValido(datos) {
    return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

/**
 * Ejecuta una petición HTTP con tiempo límite y devuelve { ok, status, data, descripcion }.
 * @param {string} ruta
 * @param {RequestInit} [opciones]
 * @param {string} [mensajeExito]
 */
async function peticion(ruta, opciones = {}, mensajeExito = "Solicitud completada.") {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS);

    const headers = { Accept: "application/json", ...(opciones.headers || {}) };
    if (opciones.body) headers["Content-Type"] = "application/json";

    try {
        const res = await fetch(`${API_URL}${ruta}`, {
            cache: "no-store",
            ...opciones,
            headers,
            signal: controlador.signal,
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
            const errorServidor = data?.error && data.error !== "Not Found" ? data.error : "";
            return {
                ok: false,
                status: res.status,
                data,
                descripcion:
                    errorServidor ||
                    MENSAJES_HTTP[res.status] ||
                    res.statusText ||
                    "Error al procesar la solicitud.",
            };
        }

        return { ok: true, status: res.status, data, descripcion: mensajeExito };
    } catch (error) {
        const esTimeout = error?.name === "AbortError";
        return {
            ok: false,
            status: esTimeout ? "Tiempo agotado" : "Sin conexión",
            data: null,
            descripcion: esTimeout
                ? "El servidor tardó demasiado en responder."
                : "No se pudo conectar con el servidor local.",
        };
    } finally {
        clearTimeout(temporizador);
    }
}

/* ============================================================================
 * MÓDULO 3: MÉTODOS CRUD (GET, POST, PUT, PATCH, DELETE)
 * ============================================================================ */

/** GET /:recurso — Consulta todos los registros de una colección. */
export async function obtenerTodos(recurso) {
    const ruta = construirRuta(recurso);
    if (!ruta) {
        return { ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] };
    }

    const res = await peticion(ruta);
    if (res.ok && Array.isArray(res.data)) {
        const n = res.data.length;
        res.descripcion = `Se consultaron ${n} ${n === 1 ? "registro" : "registros"} correctamente.`;
    }
    return res;
}

/** POST /:recurso — Crea un nuevo registro en el servidor. */
export function crearRegistro(recurso, datos) {
    const ruta = construirRuta(recurso);
    if (!ruta || !esObjetoValido(datos)) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "POST", body: JSON.stringify(datos) },
        "El nuevo registro se guardó correctamente en el servidor."
    );
}

/** PUT /:recurso/:id — Actualiza un registro existente. */
export function actualizarRegistro(recurso, id, datos) {
    const ruta = construirRuta(recurso, id);
    if (!ruta || !esObjetoValido(datos)) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "PUT", body: JSON.stringify(datos) },
        `El registro #${id} se actualizó correctamente.`
    );
}

/** PATCH /:recurso/:id — Actualiza parcialmente un registro existente. */
export function parchearRegistro(recurso, id, datosParciales) {
    const ruta = construirRuta(recurso, id);
    if (!ruta || !esObjetoValido(datosParciales)) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "PATCH", body: JSON.stringify(datosParciales) },
        `El registro #${id} se actualizó parcialmente.`
    );
}

/** Prueba controlada hacia un recurso inexistente para capturar HTTP 404 Not Found. */
export function consultarRecursoInexistente(ruta = "/recurso-inexistente") {
    return peticion(ruta, { method: "GET" });
}

/** DELETE /:recurso/:id — Elimina un registro del servidor. */
export function eliminarRegistro(recurso, id) {
    const ruta = construirRuta(recurso, id);
    if (!ruta) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "DELETE" },
        `El registro #${id} se eliminó correctamente.`
    );
}

/** GET paralelo — Carga el resumen de las 6 colecciones para el inicio. */
export async function consultarResumenInicial() {
    const lista = await Promise.all([...RECURSOS].map(async (r) => [r, await obtenerTodos(r)]));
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
