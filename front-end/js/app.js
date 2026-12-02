/**
 * Capa de comunicación con la API REST (http://localhost:3000).
 *
 * Este archivo se encarga únicamente de realizar las peticiones HTTP hacia
 * JSON Server (GET, POST, PUT y DELETE) y normalizar cada respuesta para que
 * la interfaz pueda mostrar el código HTTP y su descripción al usuario.
 *
 * No contiene manipulación del DOM, estilos CSS ni lógica visual.
 *
 * Módulos internos:
 *  1. Configuración de la API y recursos permitidos
 *  2. Núcleo de peticiones HTTP con fetch, async/await y try/catch
 *  3. Operaciones CRUD (GET, POST, PUT, DELETE)
 */

/* ============================================================================
 * MÓDULO 1: CONFIGURACIÓN DE LA API Y RECURSOS PERMITIDOS
 * ============================================================================ */

/** Dirección base del servidor JSON Server. */
export const API_URL = "http://localhost:3000";

/** Colecciones disponibles en el servidor. */
export const RECURSOS_API = [
    "programas",
    "aprendices",
    "instructores",
    "cursos",
    "matriculas",
    "calificaciones",
];

/**
 * Valida que el recurso solicitado pertenezca a los disponibles en el servidor.
 * @param {string} recurso
 */
function validarRecurso(recurso) {
    if (!RECURSOS_API.includes(recurso)) {
        throw new Error(`El recurso "${recurso}" no está disponible en el servidor.`);
    }
}

/* ============================================================================
 * MÓDULO 2: NÚCLEO DE PETICIONES HTTP (FETCH, ASYNC/AWAIT Y TRY/CATCH)
 * ============================================================================ */

/**
 * Ejecuta una petición HTTP contra la API y devuelve una respuesta uniforme.
 *
 * @param {string} ruta Ruta relativa del endpoint (ej. "/programas" o "/programas/1").
 * @param {RequestInit} [opciones] Configuración de la petición (method, body, headers).
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number | string,
 *   data: any,
 *   descripcion: string
 * }>}
 */
async function ejecutarPeticion(ruta, opciones = {}) {
    const configuracion = {
        headers: {
            "Content-Type": "application/json",
            ...(opciones.headers || {}),
        },
        ...opciones,
    };

    try {
        const respuesta = await fetch(`${API_URL}${ruta}`, configuracion);
        const texto = await respuesta.text();
        let data = null;

        if (texto) {
            try {
                data = JSON.parse(texto);
            } catch {
                data = texto;
            }
        }

        if (!respuesta.ok) {
            const detalle =
                (data && data.error) ||
                respuesta.statusText ||
                "El servidor devolvió un error al procesar la solicitud.";

            return {
                ok: false,
                status: respuesta.status,
                data,
                descripcion: detalle,
            };
        }

        return {
            ok: true,
            status: respuesta.status,
            data,
            descripcion: "Solicitud procesada correctamente.",
        };
    } catch {
        return {
            ok: false,
            status: "Sin conexión",
            data: null,
            descripcion: "No fue posible comunicarse con el servidor local. Verifica que esté encendido.",
        };
    }
}

/* ============================================================================
 * MÓDULO 3: OPERACIONES CRUD (GET, POST, PUT, DELETE)
 * ============================================================================ */

/**
 * Consulta todos los registros de una colección (GET /:recurso).
 * @param {string} recurso
 */
export async function obtenerTodos(recurso) {
    validarRecurso(recurso);
    const resultado = await ejecutarPeticion(`/${recurso}`, { method: "GET" });

    if (resultado.ok && Array.isArray(resultado.data)) {
        const total = resultado.data.length;
        resultado.descripcion = `Se consultaron ${total} ${total === 1 ? "registro" : "registros"} correctamente.`;
    }

    return resultado;
}

/**
 * Consulta un registro específico por identificador (GET /:recurso/:id).
 * @param {string} recurso
 * @param {string | number} id
 */
export async function obtenerPorId(recurso, id) {
    validarRecurso(recurso);
    const resultado = await ejecutarPeticion(`/${recurso}/${encodeURIComponent(id)}`, {
        method: "GET",
    });

    if (resultado.ok) {
        resultado.descripcion = `Se consultó el registro #${id} correctamente.`;
    }

    return resultado;
}

/**
 * Envía un nuevo registro para guardarlo en el servidor (POST /:recurso).
 * @param {string} recurso
 * @param {Record<string, any>} datos
 */
export async function crearRegistro(recurso, datos) {
    validarRecurso(recurso);
    const resultado = await ejecutarPeticion(`/${recurso}`, {
        method: "POST",
        body: JSON.stringify(datos),
    });

    if (resultado.ok) {
        resultado.descripcion = "El nuevo registro se guardó correctamente en el servidor.";
    }

    return resultado;
}

/**
 * Actualiza un registro existente en el servidor (PUT /:recurso/:id).
 * @param {string} recurso
 * @param {string | number} id
 * @param {Record<string, any>} datos
 */
export async function actualizarRegistro(recurso, id, datos) {
    validarRecurso(recurso);
    const resultado = await ejecutarPeticion(`/${recurso}/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(datos),
    });

    if (resultado.ok) {
        resultado.descripcion = `El registro #${id} se actualizó correctamente.`;
    }

    return resultado;
}

/**
 * Elimina un registro existente del servidor (DELETE /:recurso/:id).
 * @param {string} recurso
 * @param {string | number} id
 */
export async function eliminarRegistro(recurso, id) {
    validarRecurso(recurso);
    const resultado = await ejecutarPeticion(`/${recurso}/${encodeURIComponent(id)}`, {
        method: "DELETE",
    });

    if (resultado.ok) {
        resultado.descripcion = `El registro #${id} se eliminó correctamente.`;
    }

    return resultado;
}

/**
 * Consulta en paralelo los 6 recursos del servidor para obtener sus conteos.
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number | string,
 *   colecciones: Record<string, Array<Record<string, any>>>,
 *   totalRegistros: number,
 *   descripcion: string
 * }>}
 */
export async function consultarResumenInicial() {
    const respuestas = await Promise.all(
        RECURSOS_API.map(async (recurso) => ({
            recurso,
            respuesta: await obtenerTodos(recurso),
        }))
    );

    const colecciones = {};
    let primerError = null;
    let totalRegistros = 0;

    for (const { recurso, respuesta } of respuestas) {
        if (respuesta.ok && Array.isArray(respuesta.data)) {
            colecciones[recurso] = respuesta.data;
            totalRegistros += respuesta.data.length;
        } else {
            colecciones[recurso] = [];
            if (!primerError) primerError = respuesta;
        }
    }

    if (primerError) {
        return {
            ok: false,
            status: primerError.status,
            colecciones,
            totalRegistros,
            descripcion: primerError.descripcion,
        };
    }

    return {
        ok: true,
        status: 200,
        colecciones,
        totalRegistros,
        descripcion: `Se cargó el resumen general con ${totalRegistros} ${totalRegistros === 1 ? "registro" : "registros"}.`,
    };
}
