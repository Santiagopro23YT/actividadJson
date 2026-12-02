/**
 * Aplicación principal del panel de gestión académica.
 *
 * El archivo está organizado en módulos lógicos dentro de un único punto de entrada
 * para facilitar su lectura y comprensión:
 *  1. Configuración y estado global
 *  2. Definición de recursos (esquemas del MVP)
 *  3. Servicio HTTP (GET, POST, PUT, DELETE con fetch, async/await y try/catch)
 *  4. Notificaciones emergentes (mensajes de 10 segundos con código y descripción)
 *  5. Validaciones simples de formularios
 *  6. Utilidades DOM y formato de referencias
 *  7. Vistas del dashboard (inicio, listado, formulario, detalle y confirmación)
 *  8. Controladores CRUD y enrutamiento por hash
 *  9. Inicialización de la aplicación
 */

/* ============================================================================
 * MÓDULO 1: CONFIGURACIÓN Y ESTADO GLOBAL
 * ============================================================================ */

/** URL base de la API REST local. */
const API_URL = 'http://localhost:3000';

/** Duración exacta de los mensajes emergentes en milisegundos (10 segundos). */
const TOAST_DURACION_MS = 10000;

/** Catálogo fijo de tipos de documento soportados en los formularios. */
const TIPOS_DOCUMENTO = [
    { valor: 'CC', etiqueta: 'Cédula de Ciudadanía (CC)' },
    { valor: 'TI', etiqueta: 'Tarjeta de Identidad (TI)' },
    { valor: 'CE', etiqueta: 'Cédula de Extranjería (CE)' },
    { valor: 'Pasaporte', etiqueta: 'Pasaporte' },
];

/**
 * Estado compartido en memoria durante la sesión del navegador.
 * @type {{
 *   datos: Record<string, Array<Record<string, any>>>,
 *   busqueda: string,
 *   enviando: boolean
 * }}
 */
const estado = {
    datos: {
        programas: [],
        aprendices: [],
        instructores: [],
        cursos: [],
        matriculas: [],
        calificaciones: [],
    },
    busqueda: '',
    enviando: false,
};

/** Referencias principales a contenedores estáticos del documento HTML. */
const dom = {
    navegacion: document.getElementById('navegacion'),
    contenido: document.getElementById('contenido'),
    seccionActual: document.getElementById('seccion-actual'),
    menuLateral: document.getElementById('menu-lateral'),
    alternarMenu: document.getElementById('alternar-menu'),
    fondoMenu: document.getElementById('fondo-menu'),
    estadoServidor: document.getElementById('estado-servidor'),
    textoEstadoServidor: document.getElementById('texto-estado-servidor'),
    toastContainer: document.getElementById('toast-container'),
};

/* ============================================================================
 * MÓDULO 2: DEFINICIÓN DE RECURSOS (ESQUEMAS DEL MVP)
 * ============================================================================ */

/**
 * Describe cómo obtener el nombre legible de una persona.
 * @param {Record<string, any>} registro
 * @returns {string}
 */
function formatearNombrePersona(registro) {
    return `${registro.nombres || ''} ${registro.apellidos || ''}`.trim() || 'Sin nombre';
}

/**
 * Describe el documento completo de una persona.
 * @param {Record<string, any>} registro
 * @returns {string}
 */
function formatearDocumento(registro) {
    return [registro.tipoDocumento, registro.numeroDocumento].filter(Boolean).join(' ') || '—';
}

/**
 * Catálogo declarativo de los 6 recursos disponibles en la API.
 * Cada entrada define ícono, campos, columnas de tabla y texto descriptivo.
 */
const RECURSOS = {
    programas: {
        clave: 'programas',
        nombre: 'Programas',
        singular: 'programa',
        articulo: 'el',
        icono: 'graduation-cap.png',
        descripcion: 'Programas de formación académica',
        ayudaVacio: 'Registra el primer programa para asociar aprendices y cursos.',
        campos: [
            {
                nombre: 'codigo',
                etiqueta: 'Código',
                tipo: 'text',
                requerido: true,
                maxLongitud: 20,
                mayusculas: true,
                ejemplo: 'ADSO',
            },
            {
                nombre: 'nombre',
                etiqueta: 'Nombre del programa',
                tipo: 'text',
                requerido: true,
                maxLongitud: 120,
                ejemplo: 'Análisis y Desarrollo de Software',
            },
            {
                nombre: 'nivel',
                etiqueta: 'Nivel de formación',
                tipo: 'select',
                requerido: true,
                indicacion: 'Selecciona el nivel',
                opciones: [
                    { valor: 'Tecnólogo', etiqueta: 'Tecnólogo' },
                    { valor: 'Técnico', etiqueta: 'Técnico' },
                    { valor: 'Operario', etiqueta: 'Operario' },
                    { valor: 'Curso Corto', etiqueta: 'Curso Corto' },
                ],
            },
        ],
        etiquetaRegistro: (registro) => `${registro.codigo ? registro.codigo + ' — ' : ''}${registro.nombre || 'Programa'}`,
        columnas: [
            { titulo: 'Código', valor: (r) => r.codigo || '—' },
            { titulo: 'Programa', valor: (r) => r.nombre || '—' },
            { titulo: 'Nivel', valor: (r) => r.nivel || '—' },
        ],
    },

    aprendices: {
        clave: 'aprendices',
        nombre: 'Aprendices',
        singular: 'aprendiz',
        articulo: 'el',
        icono: 'users-round.png',
        descripcion: 'Registro de aprendices',
        ayudaVacio: 'Agrega aprendices para poder matricularlos en los cursos.',
        dependenciasLectura: ['programas'],
        campos: [
            {
                nombre: 'tipoDocumento',
                etiqueta: 'Tipo de documento',
                tipo: 'select',
                requerido: true,
                indicacion: 'Selecciona el tipo',
                opciones: TIPOS_DOCUMENTO,
            },
            {
                nombre: 'numeroDocumento',
                etiqueta: 'Número de documento',
                tipo: 'text',
                requerido: true,
                maxLongitud: 20,
                soloAlfanumerico: true,
                ejemplo: '1001234567',
            },
            {
                nombre: 'nombres',
                etiqueta: 'Nombres',
                tipo: 'text',
                requerido: true,
                maxLongitud: 80,
                ejemplo: 'Juan David',
            },
            {
                nombre: 'apellidos',
                etiqueta: 'Apellidos',
                tipo: 'text',
                requerido: true,
                maxLongitud: 80,
                ejemplo: 'Pérez López',
            },
            {
                nombre: 'programaId',
                etiqueta: 'Programa de formación',
                tipo: 'select',
                requerido: false,
                recursoRelacionado: 'programas',
                indicacion: 'Sin programa asignado (opcional)',
                anchoCompleto: true,
            },
        ],
        etiquetaRegistro: (registro) => `${formatearNombrePersona(registro)} (${formatearDocumento(registro)})`,
        columnas: [
            { titulo: 'Aprendiz', valor: (r) => formatearNombrePersona(r) },
            { titulo: 'Documento', valor: (r) => formatearDocumento(r) },
            { titulo: 'Programa', valor: (r) => describirReferencia('programas', r.programaId) },
        ],
    },

    instructores: {
        clave: 'instructores',
        nombre: 'Instructores',
        singular: 'instructor',
        articulo: 'el',
        icono: 'presentation.png',
        descripcion: 'Equipo de instructores',
        ayudaVacio: 'Registra los instructores disponibles para los cursos.',
        campos: [
            {
                nombre: 'tipoDocumento',
                etiqueta: 'Tipo de documento',
                tipo: 'select',
                requerido: true,
                indicacion: 'Selecciona el tipo',
                opciones: TIPOS_DOCUMENTO,
            },
            {
                nombre: 'numeroDocumento',
                etiqueta: 'Número de documento',
                tipo: 'text',
                requerido: true,
                maxLongitud: 20,
                soloAlfanumerico: true,
                ejemplo: '12345678',
            },
            {
                nombre: 'nombres',
                etiqueta: 'Nombres',
                tipo: 'text',
                requerido: true,
                maxLongitud: 80,
                ejemplo: 'Carlos Andrés',
            },
            {
                nombre: 'apellidos',
                etiqueta: 'Apellidos',
                tipo: 'text',
                requerido: true,
                maxLongitud: 80,
                ejemplo: 'Ramírez Gómez',
            },
            {
                nombre: 'especialidad',
                etiqueta: 'Especialidad',
                tipo: 'text',
                requerido: false,
                maxLongitud: 100,
                ejemplo: 'Desarrollo de Software',
                anchoCompleto: true,
            },
        ],
        etiquetaRegistro: (registro) => `${formatearNombrePersona(registro)} (${formatearDocumento(registro)})`,
        columnas: [
            { titulo: 'Instructor', valor: (r) => formatearNombrePersona(r) },
            { titulo: 'Documento', valor: (r) => formatearDocumento(r) },
            { titulo: 'Especialidad', valor: (r) => r.especialidad || 'No especificada' },
        ],
    },

    cursos: {
        clave: 'cursos',
        nombre: 'Cursos',
        singular: 'curso',
        articulo: 'el',
        icono: 'book-open.png',
        descripcion: 'Oferta de cursos',
        ayudaVacio: 'Crea cursos para asignar instructores y matricular aprendices.',
        dependenciasLectura: ['programas', 'instructores'],
        campos: [
            {
                nombre: 'nombre',
                etiqueta: 'Nombre del curso',
                tipo: 'text',
                requerido: true,
                maxLongitud: 120,
                ejemplo: 'Fundamentos de JavaScript',
                anchoCompleto: true,
            },
            {
                nombre: 'programaId',
                etiqueta: 'Programa asociado',
                tipo: 'select',
                requerido: false,
                recursoRelacionado: 'programas',
                indicacion: 'Sin programa asociado (opcional)',
            },
            {
                nombre: 'instructorId',
                etiqueta: 'Instructor asignado',
                tipo: 'select',
                requerido: false,
                recursoRelacionado: 'instructores',
                indicacion: 'Sin instructor asignado (opcional)',
            },
        ],
        etiquetaRegistro: (registro) => registro.nombre || 'Curso sin nombre',
        columnas: [
            { titulo: 'Curso', valor: (r) => r.nombre || '—' },
            { titulo: 'Programa', valor: (r) => describirReferencia('programas', r.programaId) },
            { titulo: 'Instructor', valor: (r) => describirReferencia('instructores', r.instructorId) },
        ],
    },

    matriculas: {
        clave: 'matriculas',
        nombre: 'Matrículas',
        singular: 'matrícula',
        articulo: 'la',
        icono: 'user-round.png',
        descripcion: 'Inscripciones a cursos',
        ayudaVacio: 'Registra primero aprendices y cursos para crear una matrícula.',
        dependenciasLectura: ['aprendices', 'cursos'],
        campos: [
            {
                nombre: 'aprendizId',
                etiqueta: 'Aprendiz',
                tipo: 'select',
                requerido: true,
                recursoRelacionado: 'aprendices',
                indicacion: 'Selecciona un aprendiz',
            },
            {
                nombre: 'cursoId',
                etiqueta: 'Curso',
                tipo: 'select',
                requerido: true,
                recursoRelacionado: 'cursos',
                indicacion: 'Selecciona un curso',
            },
            {
                nombre: 'fecha',
                etiqueta: 'Fecha de matrícula',
                tipo: 'date',
                requerido: true,
                valorPorDefecto: () => new Date().toISOString().slice(0, 10),
            },
        ],
        etiquetaRegistro: (registro) =>
            `${describirReferencia('aprendices', registro.aprendizId)} — ${describirReferencia('cursos', registro.cursoId)}`,
        columnas: [
            { titulo: 'Aprendiz', valor: (r) => describirReferencia('aprendices', r.aprendizId) },
            { titulo: 'Curso', valor: (r) => describirReferencia('cursos', r.cursoId) },
            { titulo: 'Fecha', valor: (r) => r.fecha || '—' },
        ],
    },

    calificaciones: {
        clave: 'calificaciones',
        nombre: 'Calificaciones',
        singular: 'calificación',
        articulo: 'la',
        icono: 'clipboard-check.png',
        descripcion: 'Resultados académicos',
        ayudaVacio: 'Registra primero una matrícula para asignar su calificación.',
        dependenciasLectura: ['matriculas', 'aprendices', 'cursos'],
        campos: [
            {
                nombre: 'matriculaId',
                etiqueta: 'Matrícula',
                tipo: 'select',
                requerido: true,
                recursoRelacionado: 'matriculas',
                indicacion: 'Selecciona una matrícula',
                anchoCompleto: true,
            },
            {
                nombre: 'resultado',
                etiqueta: 'Resultado',
                tipo: 'select',
                requerido: true,
                indicacion: 'Selecciona el resultado',
                opciones: [
                    { valor: 'Aprobado', etiqueta: 'Aprobado' },
                    { valor: 'No aprobado', etiqueta: 'No aprobado' },
                ],
            },
            {
                nombre: 'observacion',
                etiqueta: 'Observación',
                tipo: 'textarea',
                requerido: false,
                maxLongitud: 300,
                ejemplo: 'Excelente desempeño en el desarrollo de actividades.',
                anchoCompleto: true,
            },
        ],
        etiquetaRegistro: (registro) =>
            `${describirReferencia('matriculas', registro.matriculaId)} (${registro.resultado || 'Sin resultado'})`,
        columnas: [
            { titulo: 'Matrícula', valor: (r) => describirReferencia('matriculas', r.matriculaId) },
            { titulo: 'Resultado', valor: (r) => r.resultado || '—', tipo: 'badge-resultado' },
            { titulo: 'Observación', valor: (r) => r.observacion || 'Sin observación' },
        ],
    },
};

const LISTA_RECURSOS = Object.values(RECURSOS);

/* ============================================================================
 * MÓDULO 3: SERVICIO HTTP (GET, POST, PUT, DELETE CON FETCH Y TRY/CATCH)
 * ============================================================================ */

/**
 * Ejecuta una petición HTTP contra la API REST usando async/await, fetch y try/catch.
 *
 * @param {string} ruta Ruta relativa en la API (ejemplo: "/programas" o "/programas/1").
 * @param {RequestInit} [opciones] Configuración opcional de fetch (method, body, headers).
 * @returns {Promise<{ ok: boolean, status: number | string, data: any, errorMensaje?: string }>}
 */
async function ejecutarPeticion(ruta, opciones = {}) {
    const configuracion = {
        headers: {
            'Content-Type': 'application/json',
            ...(opciones.headers || {}),
        },
        ...opciones,
    };

    try {
        const respuesta = await fetch(`${API_URL}${ruta}`, configuracion);
        const texto = await respuesta.text();
        let cuerpo = null;

        if (texto) {
            try {
                cuerpo = JSON.parse(texto);
            } catch {
                cuerpo = texto;
            }
        }

        if (!respuesta.ok) {
            const detalle = (cuerpo && cuerpo.error) || respuesta.statusText || 'Error en la solicitud';
            actualizarIndicadorServidor(false, respuesta.status);
            return {
                ok: false,
                status: respuesta.status,
                data: cuerpo,
                errorMensaje: detalle,
            };
        }

        actualizarIndicadorServidor(true, respuesta.status);
        return {
            ok: true,
            status: respuesta.status,
            data: cuerpo,
        };
    } catch (error) {
        actualizarIndicadorServidor(false, 'Sin conexión');
        return {
            ok: false,
            status: 'Sin conexión',
            data: null,
            errorMensaje: `No se pudo conectar con ${API_URL}. Verifica que el servidor esté encendido.`,
        };
    }
}

/**
 * Obtiene todos los registros de una colección (GET /:recurso).
 * @param {string} recurso
 */
async function obtenerRegistros(recurso) {
    return ejecutarPeticion(`/${recurso}`, { method: 'GET' });
}

/**
 * Obtiene un registro puntual por identificador (GET /:recurso/:id).
 * @param {string} recurso
 * @param {string|number} id
 */
async function obtenerRegistroPorId(recurso, id) {
    return ejecutarPeticion(`/${recurso}/${encodeURIComponent(id)}`, { method: 'GET' });
}

/**
 * Crea un nuevo registro en el servidor (POST /:recurso).
 * @param {string} recurso
 * @param {Record<string, any>} datos
 */
async function crearRegistro(recurso, datos) {
    return ejecutarPeticion(`/${recurso}`, {
        method: 'POST',
        body: JSON.stringify(datos),
    });
}

/**
 * Actualiza completamente un registro existente (PUT /:recurso/:id).
 * @param {string} recurso
 * @param {string|number} id
 * @param {Record<string, any>} datos
 */
async function actualizarRegistro(recurso, id, datos) {
    return ejecutarPeticion(`/${recurso}/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(datos),
    });
}

/**
 * Elimina un registro existente por su identificador (DELETE /:recurso/:id).
 * @param {string} recurso
 * @param {string|number} id
 */
async function eliminarRegistro(recurso, id) {
    return ejecutarPeticion(`/${recurso}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    });
}

/**
 * Actualiza el indicador visual de conexión en la barra superior.
 * @param {boolean} conectado
 * @param {number|string} codigo
 */
function actualizarIndicadorServidor(conectado, codigo) {
    dom.estadoServidor.classList.remove('status-badge--ok', 'status-badge--error');

    if (conectado) {
        dom.estadoServidor.classList.add('status-badge--ok');
        dom.textoEstadoServidor.textContent = `Servidor en línea (${codigo})`;
    } else {
        dom.estadoServidor.classList.add('status-badge--error');
        dom.textoEstadoServidor.textContent =
            typeof codigo === 'number' ? `Error HTTP (${codigo})` : 'Sin conexión';
    }
}

/* ============================================================================
 * MÓDULO 4: NOTIFICACIONES EMERGENTES (TOAST DE 10 SEGUNDOS)
 * ============================================================================ */

/**
 * Muestra un mensaje emergente durante exactamente 10 segundos con el código HTTP
 * y una descripción clara de la operación realizada o del error ocurrido.
 *
 * @param {{
 *   tipo: 'success' | 'error',
 *   codigo: number | string,
 *   titulo: string,
 *   descripcion: string
 * }} opciones
 */
function mostrarMensajeEmergente({ tipo, codigo, titulo, descripcion }) {
    const esError = tipo === 'error';
    const toast = crearElemento('div', {
        className: `toast ${esError ? 'toast--error' : 'toast--success'}`,
        role: esError ? 'alert' : 'status',
    });

    const icono = crearIcono(esError ? 'circle-alert.png' : 'circle-check.png', 'toast-icon');

    const cuerpo = crearElemento('div', { className: 'toast-body' }, [
        crearElemento('p', {
            className: 'toast-title',
            textContent: `(${codigo}) ${titulo}`,
        }),
        crearElemento('p', {
            className: 'toast-description',
            textContent: descripcion,
        }),
    ]);

    const botonCerrar = crearElemento(
        'button',
        {
            type: 'button',
            className: 'toast-close',
            'aria-label': 'Cerrar notificación',
            title: 'Cerrar notificación',
        },
        [crearIcono('x.png')],
    );

    const barraProgreso = crearElemento('span', {
        className: 'toast-progress',
        'aria-hidden': 'true',
    });

    toast.append(icono, cuerpo, botonCerrar, barraProgreso);
    dom.toastContainer.appendChild(toast);

    // Mantiene un máximo de 4 notificaciones visibles para no saturar la pantalla.
    while (dom.toastContainer.children.length > 4) {
        dom.toastContainer.firstElementChild?.remove();
    }

    let temporizador = setTimeout(cerrarToast, TOAST_DURACION_MS);

    function cerrarToast() {
        clearTimeout(temporizador);
        toast.remove();
    }

    botonCerrar.addEventListener('click', cerrarToast);
}

/* ============================================================================
 * MÓDULO 5: VALIDACIONES SIMPLES DE FORMULARIO
 * ============================================================================ */

/**
 * Limpia y valida los valores capturados de un formulario según la definición del recurso.
 *
 * @param {typeof RECURSOS[keyof typeof RECURSOS]} esquema
 * @param {FormData} formData
 * @returns {{
 *   valido: boolean,
 *   datos: Record<string, any>,
 *   errores: Record<string, string>
 * }}
 */
function validarFormulario(esquema, formData) {
    const datos = {};
    const errores = {};

    for (const campo of esquema.campos) {
        let valor = String(formData.get(campo.nombre) ?? '').trim();

        if (campo.mayusculas) {
            valor = valor.toUpperCase();
        }

        if (campo.requerido && !valor) {
            errores[campo.nombre] = `El campo "${campo.etiqueta}" es obligatorio.`;
            continue;
        }

        if (valor && campo.maxLongitud && valor.length > campo.maxLongitud) {
            errores[campo.nombre] = `No debe superar ${campo.maxLongitud} caracteres.`;
            continue;
        }

        if (valor && campo.soloAlfanumerico && !/^[A-Za-z0-9-]+$/.test(valor)) {
            errores[campo.nombre] = 'Usa únicamente letras, números o guiones sin espacios.';
            continue;
        }

        datos[campo.nombre] = valor;
    }

    return {
        valido: Object.keys(errores).length === 0,
        datos,
        errores,
    };
}

/**
 * Refleja los errores de validación directamente debajo de cada campo en el DOM.
 * @param {HTMLFormElement} formulario
 * @param {Record<string, string>} errores
 */
function mostrarErroresFormulario(formulario, errores) {
    formulario.querySelectorAll('.field-error').forEach((el) => {
        el.textContent = '';
    });
    formulario.querySelectorAll('[aria-invalid]').forEach((el) => {
        el.removeAttribute('aria-invalid');
    });

    let primerInvalido = null;

    for (const [nombre, mensaje] of Object.entries(errores)) {
        const control = formulario.elements.namedItem(nombre);
        const contenedorError = formulario.querySelector(`[data-error-for="${nombre}"]`);

        if (control instanceof HTMLElement) {
            control.setAttribute('aria-invalid', 'true');
            if (!primerInvalido) primerInvalido = control;
        }
        if (contenedorError) {
            contenedorError.textContent = mensaje;
        }
    }

    primerInvalido?.focus();
}

/* ============================================================================
 * MÓDULO 6: UTILIDADES DOM Y HELPERS DE DATOS
 * ============================================================================ */

/**
 * Crea un elemento HTML asignando atributos, propiedades e hijos de forma segura.
 *
 * @param {string} etiqueta
 * @param {Record<string, any>} [atributos]
 * @param {Array<Node|string>} [hijos]
 * @returns {HTMLElement}
 */
function crearElemento(etiqueta, atributos = {}, hijos = []) {
    const elemento = document.createElement(etiqueta);

    for (const [clave, valor] of Object.entries(atributos)) {
        if (valor === undefined || valor === null || valor === false) continue;

        if (clave === 'className') {
            elemento.className = valor;
        } else if (clave === 'textContent') {
            elemento.textContent = valor;
        } else if (clave === 'value') {
            elemento.value = valor;
        } else if (clave.startsWith('on') && typeof valor === 'function') {
            elemento.addEventListener(clave.slice(2).toLowerCase(), valor);
        } else if (valor === true) {
            elemento.setAttribute(clave, '');
        } else {
            elemento.setAttribute(clave, String(valor));
        }
    }

    for (const hijo of hijos) {
        if (hijo === null || hijo === undefined) continue;
        elemento.append(typeof hijo === 'string' ? document.createTextNode(hijo) : hijo);
    }

    return elemento;
}

/**
 * Crea un ícono usando las imágenes locales mediante máscara CSS.
 * @param {string} archivo Nombre del archivo dentro de ./icons/
 * @param {string} [claseExtra]
 * @returns {HTMLSpanElement}
 */
function crearIcono(archivo, claseExtra = '') {
    const icono = document.createElement('span');
    icono.className = `icon ${claseExtra}`.trim();
    icono.setAttribute('aria-hidden', 'true');
    icono.style.webkitMaskImage = `url('./icons/${archivo}')`;
    icono.style.maskImage = `url('./icons/${archivo}')`;
    return icono;
}

/**
 * Busca una etiqueta legible para un ID relacionado en memoria.
 * @param {string} claveRecurso
 * @param {string|number} id
 * @returns {string}
 */
function describirReferencia(claveRecurso, id) {
    if (!id) return 'Sin asignar';
    const lista = estado.datos[claveRecurso] || [];
    const encontrado = lista.find((item) => String(item.id) === String(id));
    if (!encontrado) return `ID ${id}`;
    return RECURSOS[claveRecurso].etiquetaRegistro(encontrado);
}

/**
 * Construye las opciones para un campo de tipo select.
 * @param {Record<string, any>} campo
 * @returns {Array<{ valor: string, etiqueta: string }>}
 */
function obtenerOpcionesCampo(campo) {
    if (campo.opciones) {
        return campo.opciones;
    }

    if (campo.recursoRelacionado) {
        const esquemaRel = RECURSOS[campo.recursoRelacionado];
        const lista = estado.datos[campo.recursoRelacionado] || [];
        return lista.map((registro) => ({
            valor: String(registro.id),
            etiqueta: esquemaRel.etiquetaRegistro(registro),
        }));
    }

    return [];
}

/**
 * Actualiza el título del documento y la ruta visible en la barra superior.
 * @param {string} modulo
 * @param {string} [subtitulo]
 */
function actualizarEncabezado(modulo, subtitulo = '') {
    dom.seccionActual.replaceChildren();
    dom.seccionActual.append(document.createTextNode(modulo));

    if (subtitulo) {
        dom.seccionActual.append(
            crearElemento('span', { className: 'ruta-actual', textContent: ` › ${subtitulo}` }),
        );
    }

    document.title = `${subtitulo ? `${subtitulo} — ` : ''}${modulo} | Gestión Académica SENA`;
}

/**
 * Genera el menú lateral de navegación con Inicio y los 6 módulos.
 * @param {string} rutaActiva
 */
function renderizarNavegacion(rutaActiva) {
    const enlaces = [
        { hash: '#inicio', texto: 'Inicio', icono: 'house.png', clave: 'inicio' },
        ...LISTA_RECURSOS.map((recurso) => ({
            hash: `#${recurso.clave}`,
            texto: recurso.nombre,
            icono: recurso.icono,
            clave: recurso.clave,
        })),
    ];

    dom.navegacion.replaceChildren(
        ...enlaces.map((item) => {
            const esActual = rutaActiva === item.clave;
            return crearElemento(
                'a',
                {
                    href: item.hash,
                    className: 'nav-link',
                    'aria-current': esActual ? 'page' : null,
                },
                [crearIcono(item.icono), crearElemento('span', { textContent: item.texto })],
            );
        }),
    );
}

/* ============================================================================
 * MÓDULO 7: VISTAS DEL DASHBOARD (INICIO, LISTADO, FORMULARIO, DETALLE)
 * ============================================================================ */

/**
 * Renderiza la vista principal del dashboard con las tarjetas de los 6 módulos.
 * @param {boolean} [huboErrorCarga=false]
 */
function renderizarInicio(huboErrorCarga = false) {
    actualizarEncabezado('Inicio');

    const bienvenida = crearElemento('section', { className: 'welcome' }, [
        crearElemento('h1', { textContent: 'Panel de Gestión Académica' }),
        crearElemento('p', {
            className: 'description',
            textContent:
                'Administra programas, aprendices, instructores, cursos, matrículas y calificaciones en tiempo real.',
        }),
    ]);

    const resumenBarra = crearElemento('div', { className: 'dashboard-summary' }, [
        crearElemento('h2', { textContent: 'Módulos disponibles' }),
        crearElemento(
            'button',
            {
                type: 'button',
                className: 'button',
                onClick: () => cargarDashboard(true),
            },
            [crearIcono('layout-dashboard.png'), crearElemento('span', { textContent: 'Actualizar conteos' })],
        ),
    ]);

    if (huboErrorCarga) {
        resumenBarra.append(
            crearElemento('p', {
                className: 'summary-meta',
                textContent: 'No se pudieron obtener todos los conteos desde el servidor.',
            }),
        );
    }

    const grilla = crearElemento(
        'section',
        { className: 'dashboard-grid', 'aria-label': 'Accesos rápidos a módulos' },
        LISTA_RECURSOS.map((recurso) => {
            const total = estado.datos[recurso.clave]?.length ?? 0;
            const textoConteo = `${total} ${total === 1 ? 'registro' : 'registros'}`;

            return crearElemento(
                'a',
                { href: `#${recurso.clave}`, className: 'module-card' },
                [
                    crearElemento('span', { className: 'card-icon' }, [crearIcono(recurso.icono)]),
                    crearElemento('span', {}, [
                        crearElemento('span', { className: 'card-title', textContent: recurso.nombre }),
                        crearElemento('span', { className: 'card-description', textContent: recurso.descripcion }),
                        crearElemento('span', { className: 'card-count', textContent: textoConteo }),
                    ]),
                ],
            );
        }),
    );

    dom.contenido.replaceChildren(bienvenida, resumenBarra, grilla);
}

/**
 * Renderiza el listado de registros con barra de búsqueda y botones Ver, Editar y Eliminar.
 * @param {typeof RECURSOS[keyof typeof RECURSOS]} esquema
 */
function renderizarListado(esquema) {
    actualizarEncabezado(esquema.nombre);

    const cabecera = crearElemento('div', { className: 'section-header' }, [
        crearElemento('div', {}, [
            crearElemento('h1', { textContent: esquema.nombre }),
            crearElemento('p', { className: 'description', textContent: esquema.descripcion }),
        ]),
        crearElemento('div', { className: 'section-header-actions' }, [
            crearElemento(
                'button',
                {
                    type: 'button',
                    className: 'button',
                    onClick: () => cargarModulo(esquema.clave, true),
                },
                [crearIcono('clipboard-list.png'), crearElemento('span', { textContent: 'Consultar (GET)' })],
            ),
            crearElemento(
                'a',
                { href: `#${esquema.clave}/nuevo`, className: 'button button-primary' },
                [crearIcono('plus.png'), crearElemento('span', { textContent: `Nuevo ${esquema.singular}` })],
            ),
        ]),
    ]);

    const registros = estado.datos[esquema.clave] || [];

    if (registros.length === 0) {
        const panelVacio = crearElemento('section', { className: 'panel' }, [
            crearElemento('div', { className: 'empty-state' }, [
                crearIcono(esquema.icono),
                crearElemento('h2', { textContent: `No hay ${esquema.nombre.toLowerCase()} registrados` }),
                crearElemento('p', { textContent: esquema.ayudaVacio }),
                crearElemento(
                    'a',
                    { href: `#${esquema.clave}/nuevo`, className: 'button button-primary' },
                    [crearIcono('plus.png'), crearElemento('span', { textContent: `Registrar ${esquema.singular}` })],
                ),
            ]),
        ]);

        dom.contenido.replaceChildren(cabecera, panelVacio);
        return;
    }

    const inputBusqueda = crearElemento('input', {
        type: 'search',
        value: estado.busqueda,
        placeholder: `Buscar en ${esquema.nombre.toLowerCase()}...`,
        'aria-label': `Buscar en ${esquema.nombre.toLowerCase()}`,
    });

    const botonLimpiar = crearElemento(
        'button',
        {
            type: 'button',
            className: 'icon-action',
            'aria-label': 'Limpiar búsqueda',
            title: 'Limpiar búsqueda',
            hidden: !estado.busqueda,
            onClick: () => {
                estado.busqueda = '';
                inputBusqueda.value = '';
                botonLimpiar.hidden = true;
                actualizarFilasTabla();
                inputBusqueda.focus();
            },
        },
        [crearIcono('x.png')],
    );

    const contador = crearElemento('span', { className: 'record-count' });

    const barra = crearElemento('div', { className: 'toolbar' }, [
        crearElemento('div', { className: 'search' }, [
            crearIcono('search.png'),
            inputBusqueda,
            botonLimpiar,
        ]),
        contador,
    ]);

    const cuerpoTabla = crearElemento('tbody');

    const tabla = crearElemento('div', { className: 'table-wrap' }, [
        crearElemento('table', {}, [
            crearElemento('thead', {}, [
                crearElemento('tr', {}, [
                    ...esquema.columnas.map((col) => crearElemento('th', { scope: 'col', textContent: col.titulo })),
                    crearElemento('th', { scope: 'col', textContent: 'Acciones' }),
                ]),
            ]),
            cuerpoTabla,
        ]),
    ]);

    function actualizarFilasTabla() {
        const termino = estado.busqueda.trim().toLowerCase();
        const filtrados = registros.filter((registro) => {
            if (!termino) return true;
            return esquema.columnas.some((col) => String(col.valor(registro)).toLowerCase().includes(termino));
        });

        contador.textContent = `${filtrados.length} de ${registros.length} ${
            registros.length === 1 ? 'registro' : 'registros'
        }`;

        if (filtrados.length === 0) {
            cuerpoTabla.replaceChildren(
                crearElemento('tr', {}, [
                    crearElemento('td', {
                        className: 'no-results',
                        colspan: esquema.columnas.length + 1,
                        textContent: 'No se encontraron registros que coincidan con la búsqueda.',
                    }),
                ]),
            );
            return;
        }

        cuerpoTabla.replaceChildren(
            ...filtrados.map((registro) => {
                const celdas = esquema.columnas.map((col) => {
                    const textoValor = String(col.valor(registro));
                    if (col.tipo === 'badge-resultado') {
                        const claseBadge =
                            textoValor === 'Aprobado' ? 'badge-aprobado' : 'badge-no-aprobado';
                        return crearElemento('td', {}, [
                            crearElemento('span', {
                                className: `badge-resultado ${claseBadge}`,
                                textContent: textoValor,
                            }),
                        ]);
                    }
                    return crearElemento('td', { textContent: textoValor });
                });

                const acciones = crearElemento('td', {}, [
                    crearElemento('div', { className: 'actions' }, [
                        crearElemento(
                            'a',
                            {
                                href: `#${esquema.clave}/ver/${encodeURIComponent(registro.id)}`,
                                className: 'icon-action',
                                title: 'Ver detalle',
                                'aria-label': `Ver ${esquema.singular}`,
                            },
                            [crearIcono('eye.png')],
                        ),
                        crearElemento(
                            'a',
                            {
                                href: `#${esquema.clave}/editar/${encodeURIComponent(registro.id)}`,
                                className: 'icon-action',
                                title: 'Editar registro (PUT)',
                                'aria-label': `Editar ${esquema.singular}`,
                            },
                            [crearIcono('pencil.png')],
                        ),
                        crearElemento(
                            'a',
                            {
                                href: `#${esquema.clave}/eliminar/${encodeURIComponent(registro.id)}`,
                                className: 'icon-action icon-action-danger',
                                title: 'Eliminar registro (DELETE)',
                                'aria-label': `Eliminar ${esquema.singular}`,
                            },
                            [crearIcono('trash-2.png')],
                        ),
                    ]),
                ]);

                return crearElemento('tr', {}, [...celdas, acciones]);
            }),
        );
    }

    inputBusqueda.addEventListener('input', () => {
        estado.busqueda = inputBusqueda.value;
        botonLimpiar.hidden = !estado.busqueda;
        actualizarFilasTabla();
    });

    actualizarFilasTabla();
    dom.contenido.replaceChildren(cabecera, crearElemento('section', { className: 'panel' }, [barra, tabla]));
}

/**
 * Renderiza el formulario de creación (POST) o edición (PUT).
 * @param {typeof RECURSOS[keyof typeof RECURSOS]} esquema
 * @param {Record<string, any> | null} registroExistente
 */
function renderizarFormulario(esquema, registroExistente = null) {
    const esEdicion = Boolean(registroExistente);
    const tituloVista = esEdicion ? `Editar ${esquema.singular}` : `Nuevo ${esquema.singular}`;
    actualizarEncabezado(esquema.nombre, tituloVista);

    const cabecera = crearElemento('div', { className: 'section-header' }, [
        crearElemento('div', {}, [
            crearElemento('h1', { textContent: tituloVista }),
            crearElemento('p', {
                className: 'description',
                textContent: esEdicion
                    ? 'Modifica los campos necesarios y guarda para actualizar el registro en el servidor.'
                    : 'Completa los campos requeridos para registrar la información en el servidor.',
            }),
        ]),
        crearElemento(
            'a',
            { href: `#${esquema.clave}`, className: 'button' },
            [crearIcono('arrow-left.png'), crearElemento('span', { textContent: 'Volver al listado' })],
        ),
    ]);

    const grillaCampos = crearElemento('div', { className: 'fields' });

    for (const campo of esquema.campos) {
        const idControl = `campo-${campo.nombre}`;
        const valorInicial = esEdicion
            ? registroExistente[campo.nombre] ?? ''
            : campo.valorPorDefecto
              ? campo.valorPorDefecto()
              : '';

        const etiqueta = crearElemento('label', { for: idControl }, [
            campo.etiqueta,
            !campo.requerido ? crearElemento('span', { className: 'optional', textContent: ' (opcional)' }) : null,
        ]);

        let control;
        let avisoDependencia = null;

        if (campo.tipo === 'select') {
            const opciones = obtenerOpcionesCampo(campo);
            control = crearElemento('select', {
                id: idControl,
                name: campo.nombre,
                required: campo.requerido,
            });

            control.append(
                crearElemento('option', {
                    value: '',
                    textContent: campo.indicacion || 'Selecciona una opción',
                }),
            );

            for (const op of opciones) {
                control.append(
                    crearElemento('option', {
                        value: op.valor,
                        textContent: op.etiqueta,
                    }),
                );
            }

            control.value = String(valorInicial);

            if (campo.recursoRelacionado && opciones.length === 0) {
                const nombreRel = RECURSOS[campo.recursoRelacionado].nombre.toLowerCase();
                avisoDependencia = crearElemento('span', {
                    className: 'field-hint',
                    textContent: campo.requerido
                        ? `No hay ${nombreRel} registrados. Registra uno primero para continuar.`
                        : `Aún no hay ${nombreRel} registrados; puedes dejar este campo sin asignar.`,
                });
            }
        } else if (campo.tipo === 'textarea') {
            control = crearElemento('textarea', {
                id: idControl,
                name: campo.nombre,
                rows: 3,
                maxlength: campo.maxLongitud,
                placeholder: campo.ejemplo || '',
                required: campo.requerido,
            });
            control.value = String(valorInicial);
        } else {
            control = crearElemento('input', {
                id: idControl,
                name: campo.nombre,
                type: campo.tipo || 'text',
                value: String(valorInicial),
                maxlength: campo.maxLongitud,
                placeholder: campo.ejemplo || '',
                required: campo.requerido,
            });
        }

        const contenedorError = crearElemento('span', {
            className: 'field-error',
            'data-error-for': campo.nombre,
            role: 'alert',
        });

        grillaCampos.append(
            crearElemento(
                'div',
                { className: `field ${campo.anchoCompleto ? 'field-wide' : ''}`.trim() },
                [etiqueta, control, avisoDependencia, contenedorError],
            ),
        );
    }

    const botonGuardar = crearElemento(
        'button',
        { type: 'submit', className: 'button button-primary' },
        [
            crearIcono('save.png'),
            crearElemento('span', { textContent: esEdicion ? 'Actualizar (PUT)' : 'Guardar (POST)' }),
        ],
    );

    const formulario = crearElemento('form', { novalidate: true }, [
        grillaCampos,
        crearElemento('div', { className: 'form-actions' }, [
            botonGuardar,
            crearElemento(
                'a',
                { href: `#${esquema.clave}`, className: 'button' },
                [crearElemento('span', { textContent: 'Cancelar' })],
            ),
        ]),
    ]);

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (estado.enviando) return;

        const validacion = validarFormulario(esquema, new FormData(formulario));
        if (!validacion.valido) {
            mostrarErroresFormulario(formulario, validacion.errores);
            mostrarMensajeEmergente({
                tipo: 'error',
                codigo: 'Validación',
                titulo: 'Formulario incompleto',
                descripcion: 'Revisa los campos marcados antes de enviar la solicitud al servidor.',
            });
            return;
        }

        estado.enviando = true;
        botonGuardar.disabled = true;

        try {
            if (esEdicion) {
                const payload = { id: registroExistente.id, ...validacion.datos };
                const resultado = await actualizarRegistro(esquema.clave, registroExistente.id, payload);

                if (resultado.ok) {
                    mostrarMensajeEmergente({
                        tipo: 'success',
                        codigo: resultado.status,
                        titulo: `${esquema.singular} actualizado`,
                        descripcion: `Se actualizó ${esquema.articulo} ${esquema.singular} "${esquema.etiquetaRegistro(
                            resultado.data || payload,
                        )}" correctamente.`,
                    });
                    window.location.hash = `#${esquema.clave}`;
                } else {
                    mostrarMensajeEmergente({
                        tipo: 'error',
                        codigo: resultado.status,
                        titulo: `No se pudo actualizar ${esquema.articulo} ${esquema.singular}`,
                        descripcion: resultado.errorMensaje || 'El servidor rechazó la actualización.',
                    });
                }
            } else {
                const resultado = await crearRegistro(esquema.clave, validacion.datos);

                if (resultado.ok) {
                    mostrarMensajeEmergente({
                        tipo: 'success',
                        codigo: resultado.status,
                        titulo: `${esquema.singular} creado`,
                        descripcion: `Se creó ${esquema.articulo} ${esquema.singular} "${esquema.etiquetaRegistro(
                            resultado.data || validacion.datos,
                        )}" en el servidor.`,
                    });
                    window.location.hash = `#${esquema.clave}`;
                } else {
                    mostrarMensajeEmergente({
                        tipo: 'error',
                        codigo: resultado.status,
                        titulo: `No se pudo crear ${esquema.articulo} ${esquema.singular}`,
                        descripcion: resultado.errorMensaje || 'El servidor no pudo guardar el registro.',
                    });
                }
            }
        } finally {
            estado.enviando = false;
            botonGuardar.disabled = false;
        }
    });

    dom.contenido.replaceChildren(
        cabecera,
        crearElemento('section', { className: 'panel panel-content' }, [formulario]),
    );
}

/**
 * Renderiza el detalle individual de un registro obtenido por GET /:recurso/:id.
 * @param {typeof RECURSOS[keyof typeof RECURSOS]} esquema
 * @param {Record<string, any>} registro
 */
function renderizarDetalle(esquema, registro) {
    actualizarEncabezado(esquema.nombre, `Detalle de ${esquema.singular}`);

    const cabecera = crearElemento('div', { className: 'section-header' }, [
        crearElemento('div', {}, [
            crearElemento('h1', { textContent: esquema.etiquetaRegistro(registro) }),
            crearElemento('p', {
                className: 'description',
                textContent: `Información completa del registro #${registro.id}.`,
            }),
        ]),
        crearElemento(
            'a',
            { href: `#${esquema.clave}`, className: 'button' },
            [crearIcono('arrow-left.png'), crearElemento('span', { textContent: 'Volver al listado' })],
        ),
    ]);

    const items = [
        { titulo: 'Identificador', valor: String(registro.id) },
        ...esquema.campos.map((campo) => {
            const crudo = registro[campo.nombre];
            const valor = campo.recursoRelacionado
                ? describirReferencia(campo.recursoRelacionado, crudo)
                : crudo || 'No especificado';
            return { titulo: campo.etiqueta, valor };
        }),
    ];

    const lista = crearElemento(
        'dl',
        { className: 'detail-list' },
        items.flatMap((item) => [
            crearElemento('div', {}, [
                crearElemento('dt', { textContent: item.titulo }),
                crearElemento('dd', { textContent: item.valor }),
            ]),
        ]),
    );

    const acciones = crearElemento('div', { className: 'form-actions' }, [
        crearElemento(
            'a',
            {
                href: `#${esquema.clave}/editar/${encodeURIComponent(registro.id)}`,
                className: 'button button-primary',
            },
            [crearIcono('pencil.png'), crearElemento('span', { textContent: 'Editar registro' })],
        ),
        crearElemento(
            'a',
            {
                href: `#${esquema.clave}/eliminar/${encodeURIComponent(registro.id)}`,
                className: 'button button-danger',
            },
            [crearIcono('trash-2.png'), crearElemento('span', { textContent: 'Eliminar registro' })],
        ),
    ]);

    dom.contenido.replaceChildren(
        cabecera,
        crearElemento('section', { className: 'panel panel-content' }, [lista, acciones]),
    );
}

/**
 * Renderiza la confirmación antes de ejecutar la petición DELETE /:recurso/:id.
 * @param {typeof RECURSOS[keyof typeof RECURSOS]} esquema
 * @param {Record<string, any>} registro
 */
function renderizarConfirmacionEliminar(esquema, registro) {
    actualizarEncabezado(esquema.nombre, `Eliminar ${esquema.singular}`);

    const cabecera = crearElemento('div', { className: 'section-header' }, [
        crearElemento('h1', { textContent: `Eliminar ${esquema.singular}` }),
        crearElemento(
            'a',
            { href: `#${esquema.clave}`, className: 'button' },
            [crearIcono('arrow-left.png'), crearElemento('span', { textContent: 'Volver al listado' })],
        ),
    ]);

    const botonConfirmar = crearElemento(
        'button',
        {
            type: 'button',
            className: 'button button-danger',
            onClick: async () => {
                if (estado.enviando) return;
                estado.enviando = true;
                botonConfirmar.disabled = true;

                try {
                    const resultado = await eliminarRegistro(esquema.clave, registro.id);
                    if (resultado.ok) {
                        mostrarMensajeEmergente({
                            tipo: 'success',
                            codigo: resultado.status,
                            titulo: `${esquema.singular} eliminado`,
                            descripcion: `Se eliminó ${esquema.articulo} ${esquema.singular} "${esquema.etiquetaRegistro(
                                registro,
                            )}" del servidor.`,
                        });
                        window.location.hash = `#${esquema.clave}`;
                    } else {
                        mostrarMensajeEmergente({
                            tipo: 'error',
                            codigo: resultado.status,
                            titulo: `No se pudo eliminar ${esquema.articulo} ${esquema.singular}`,
                            descripcion: resultado.errorMensaje || 'El servidor no pudo eliminar el registro.',
                        });
                    }
                } finally {
                    estado.enviando = false;
                    botonConfirmar.disabled = false;
                }
            },
        },
        [crearIcono('trash-2.png'), crearElemento('span', { textContent: 'Confirmar eliminación (DELETE)' })],
    );

    const panel = crearElemento('section', { className: 'panel panel-content' }, [
        crearElemento('p', {
            className: 'confirm-text',
            textContent: `¿Seguro que deseas eliminar ${esquema.articulo} ${esquema.singular} "${esquema.etiquetaRegistro(
                registro,
            )}"?`,
        }),
        crearElemento('p', {
            className: 'confirm-text',
            textContent: 'Esta acción enviará una petición DELETE al servidor y no se puede deshacer.',
        }),
        crearElemento('div', { className: 'form-actions' }, [
            botonConfirmar,
            crearElemento(
                'a',
                { href: `#${esquema.clave}`, className: 'button' },
                [crearElemento('span', { textContent: 'Cancelar' })],
            ),
        ]),
    ]);

    dom.contenido.replaceChildren(cabecera, panel);
}

/**
 * Renderiza un panel informativo cuando un recurso o registro no se puede cargar.
 * @param {string} titulo
 * @param {string} mensaje
 * @param {string} hashRetorno
 */
function renderizarPanelError(titulo, mensaje, hashRetorno = '#inicio') {
    actualizarEncabezado('Aviso', titulo);
    dom.contenido.replaceChildren(
        crearElemento('section', { className: 'panel panel-message' }, [
            crearElemento('h1', { textContent: titulo }),
            crearElemento('p', { textContent: mensaje }),
            crearElemento(
                'a',
                { href: hashRetorno, className: 'button' },
                [crearIcono('arrow-left.png'), crearElemento('span', { textContent: 'Volver' })],
            ),
        ]),
    );
}

/* ============================================================================
 * MÓDULO 8: CONTROLADORES DE FLUJO Y ENRUTAMIENTO
 * ============================================================================ */

/**
 * Carga todos los recursos del panel inicial mediante peticiones GET paralelas.
 * @param {boolean} [notificarExito=false]
 */
async function cargarDashboard(notificarExito = false) {
    renderizarInicio(false);

    const resultados = await Promise.all(
        LISTA_RECURSOS.map(async (recurso) => ({
            clave: recurso.clave,
            respuesta: await obtenerRegistros(recurso.clave),
        })),
    );

    let primerError = null;
    let totalRegistros = 0;

    for (const { clave, respuesta } of resultados) {
        if (respuesta.ok && Array.isArray(respuesta.data)) {
            estado.datos[clave] = respuesta.data;
            totalRegistros += respuesta.data.length;
        } else if (!primerError) {
            primerError = respuesta;
        }
    }

    renderizarInicio(Boolean(primerError));

    if (primerError) {
        mostrarMensajeEmergente({
            tipo: 'error',
            codigo: primerError.status,
            titulo: 'Error al consultar el panel',
            descripcion: primerError.errorMensaje || 'No fue posible cargar los datos iniciales.',
        });
    } else if (notificarExito) {
        mostrarMensajeEmergente({
            tipo: 'success',
            codigo: 200,
            titulo: 'Panel actualizado',
            descripcion: `Se consultaron los 6 módulos correctamente (${totalRegistros} registros en total).`,
        });
    }
}

/**
 * Carga un módulo y sus catálogos relacionados mediante peticiones GET.
 * @param {string} claveRecurso
 * @param {boolean} [notificarSiempre=false]
 */
async function cargarModulo(claveRecurso, notificarSiempre = false) {
    const esquema = RECURSOS[claveRecurso];
    const dependencias = esquema.dependenciasLectura || [];
    const clavesACargar = [claveRecurso, ...dependencias];

    const resultados = await Promise.all(
        clavesACargar.map(async (clave) => ({
            clave,
            respuesta: await obtenerRegistros(clave),
        })),
    );

    const principal = resultados.find((item) => item.clave === claveRecurso)?.respuesta;

    for (const { clave, respuesta } of resultados) {
        if (respuesta.ok && Array.isArray(respuesta.data)) {
            estado.datos[clave] = respuesta.data;
        }
    }

    if (!principal || !principal.ok) {
        const codigoError = principal?.status ?? 'Sin conexión';
        const detalle = principal?.errorMensaje || 'No se pudo consultar el listado en el servidor.';

        mostrarMensajeEmergente({
            tipo: 'error',
            codigo: codigoError,
            titulo: `Error al consultar ${esquema.nombre.toLowerCase()}`,
            descripcion: detalle,
        });
        renderizarPanelError(`No se pudo cargar ${esquema.nombre}`, detalle, '#inicio');
        return;
    }

    if (notificarSiempre) {
        const total = estado.datos[claveRecurso].length;
        mostrarMensajeEmergente({
            tipo: 'success',
            codigo: principal.status,
            titulo: `Consulta de ${esquema.nombre.toLowerCase()}`,
            descripcion: `Se obtuvieron ${total} ${total === 1 ? 'registro' : 'registros'} desde el servidor.`,
        });
    }

    renderizarListado(esquema);
}

/**
 * Carga las dependencias necesarias para un formulario y abre la vista de creación o edición.
 * @param {string} claveRecurso
 * @param {string | null} id
 */
async function abrirFormulario(claveRecurso, id = null) {
    const esquema = RECURSOS[claveRecurso];
    const dependencias = esquema.dependenciasLectura || [];

    for (const dep of dependencias) {
        const respDep = await obtenerRegistros(dep);
        if (respDep.ok && Array.isArray(respDep.data)) {
            estado.datos[dep] = respDep.data;
        }
    }

    if (!id) {
        renderizarFormulario(esquema, null);
        return;
    }

    const respuesta = await obtenerRegistroPorId(claveRecurso, id);
    if (!respuesta.ok || !respuesta.data) {
        mostrarMensajeEmergente({
            tipo: 'error',
            codigo: respuesta.status,
            titulo: `${esquema.singular} no encontrado`,
            descripcion: respuesta.errorMensaje || `No se encontró el registro #${id} para editar.`,
        });
        renderizarPanelError(
            'Registro no disponible',
            `No fue posible recuperar el registro #${id} del servidor.`,
            `#${claveRecurso}`,
        );
        return;
    }

    renderizarFormulario(esquema, respuesta.data);
}

/**
 * Abre la vista de detalle o confirmación de eliminación cargando el registro puntual por GET.
 * @param {string} claveRecurso
 * @param {string} accion
 * @param {string} id
 */
async function abrirRegistroIndividual(claveRecurso, accion, id) {
    const esquema = RECURSOS[claveRecurso];
    const dependencias = esquema.dependenciasLectura || [];

    for (const dep of dependencias) {
        const respDep = await obtenerRegistros(dep);
        if (respDep.ok && Array.isArray(respDep.data)) {
            estado.datos[dep] = respDep.data;
        }
    }

    const respuesta = await obtenerRegistroPorId(claveRecurso, id);
    if (!respuesta.ok || !respuesta.data) {
        mostrarMensajeEmergente({
            tipo: 'error',
            codigo: respuesta.status,
            titulo: `No se encontró ${esquema.articulo} ${esquema.singular}`,
            descripcion: respuesta.errorMensaje || `El registro #${id} no existe en el servidor.`,
        });
        renderizarPanelError(
            'Registro no encontrado',
            `No existe un registro con identificador #${id}.`,
            `#${claveRecurso}`,
        );
        return;
    }

    if (accion === 'ver') {
        mostrarMensajeEmergente({
            tipo: 'success',
            codigo: respuesta.status,
            titulo: `Detalle consultado`,
            descripcion: `Se consultó ${esquema.articulo} ${esquema.singular} "${esquema.etiquetaRegistro(
                respuesta.data,
            )}".`,
        });
        renderizarDetalle(esquema, respuesta.data);
    } else {
        renderizarConfirmacionEliminar(esquema, respuesta.data);
    }
}

/**
 * Interpreta el hash de la URL (#modulo/accion/id) y ejecuta la vista correspondiente.
 */
async function navegarSegunHash() {
    cerrarMenuMovil();

    const hashLimpio = window.location.hash.replace(/^#/, '').trim();
    const partes = hashLimpio ? hashLimpio.split('/') : ['inicio'];
    const modulo = partes[0] || 'inicio';
    const accion = partes[1] || '';
    const id = partes[2] ? decodeURIComponent(partes[2]) : '';

    if (modulo === 'inicio' || !RECURSOS[modulo]) {
        estado.busqueda = '';
        renderizarNavegacion('inicio');
        await cargarDashboard(false);
        return;
    }

    renderizarNavegacion(modulo);

    if (!accion) {
        await cargarModulo(modulo, true);
    } else if (accion === 'nuevo') {
        await abrirFormulario(modulo, null);
    } else if (accion === 'editar' && id) {
        await abrirFormulario(modulo, id);
    } else if ((accion === 'ver' || accion === 'eliminar') && id) {
        await abrirRegistroIndividual(modulo, accion, id);
    } else {
        await cargarModulo(modulo, false);
    }
}

/* ============================================================================
 * MÓDULO 9: MENÚ ADAPTATIVO E INICIALIZACIÓN DE LA APLICACIÓN
 * ============================================================================ */

/** Cierra el cajón lateral en pantallas pequeñas. */
function cerrarMenuMovil() {
    document.body.classList.remove('menu-open');
    dom.fondoMenu.hidden = true;
}

/** Alterna el menú lateral según el ancho de pantalla actual. */
function alternarMenuLateral() {
    const esMovil = window.matchMedia('(max-width: 760px)').matches;

    if (esMovil) {
        const abierto = document.body.classList.toggle('menu-open');
        dom.fondoMenu.hidden = !abierto;
        dom.alternarMenu.setAttribute('aria-expanded', String(abierto));
    } else {
        const colapsado = document.body.classList.toggle('sidebar-collapsed');
        dom.alternarMenu.setAttribute('aria-expanded', String(!colapsado));
    }
}

/** Punto de entrada principal cuando el DOM está listo. */
function iniciarAplicacion() {
    dom.alternarMenu.addEventListener('click', alternarMenuLateral);
    dom.fondoMenu.addEventListener('click', cerrarMenuMovil);

    window.addEventListener('hashchange', () => {
        estado.busqueda = '';
        navegarSegunHash();
    });

    navegarSegunHash();
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);
