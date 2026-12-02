/**
 * Aplicación Frontend MVP — Gestión Académica SENA
 *
 * Estructura modular dentro de app.js:
 *  1. Configuración y estado global
 *  2. Definición de los 6 módulos disponibles en la API
 *  3. Servicio HTTP (GET, POST, PUT, DELETE con fetch, async/await y try/catch)
 *  4. Mensajes emergentes (toasts de 10 segundos con código HTTP y descripción)
 *  5. Renderizado de dashboard, tabla, filtros y modal
 *  6. Controladores CRUD, validación simple, eventos e inicialización
 */

/* ============================================================================
 * MÓDULO 1: CONFIGURACIÓN Y ESTADO GLOBAL
 * ============================================================================ */

const API_BASE = "http://localhost:3000";
const TOAST_DURATION_MS = 10000; // 10 segundos

const state = {
    activeSection: "inicio",
    records: {
        programas: [],
        aprendices: [],
        instructores: [],
        cursos: [],
        matriculas: [],
        calificaciones: [],
    },
    filtered: [],
    editingId: null,
};

const els = {
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    btnToggleMenu: document.getElementById("btn-toggle-menu"),
    navLinks: document.querySelectorAll(".nav-link[data-section]"),
    brandLink: document.querySelector(".brand[data-section]"),
    topbarTitle: document.getElementById("topbar-title"),
    serverStatus: document.getElementById("server-status"),

    dashboardView: document.getElementById("dashboard-view"),
    dashboardGrid: document.getElementById("dashboard-grid"),
    btnRefreshDashboard: document.getElementById("btn-refresh-dashboard"),

    crudView: document.getElementById("crud-view"),
    moduleTitle: document.getElementById("module-title"),
    moduleSubtitle: document.getElementById("module-subtitle"),
    btnRefresh: document.getElementById("btn-refresh"),
    btnNew: document.getElementById("btn-new"),
    btnNewLabel: document.getElementById("btn-new-label"),
    searchInput: document.getElementById("search-input"),
    totalCount: document.getElementById("total-count"),
    loadingState: document.getElementById("loading-state"),
    emptyState: document.getElementById("empty-state"),
    table: document.getElementById("crud-table"),
    tableHead: document.getElementById("table-head"),
    tableBody: document.getElementById("table-body"),

    modalBackdrop: document.getElementById("modal-backdrop"),
    modalTitle: document.getElementById("modal-title"),
    btnCloseModal: document.getElementById("btn-close-modal"),
    btnCancel: document.getElementById("btn-cancel"),
    form: document.getElementById("crud-form"),
    formFields: document.getElementById("form-fields"),
    btnSave: document.getElementById("btn-save"),

    toastContainer: document.getElementById("toast-container"),
};

/* ============================================================================
 * MÓDULO 2: DEFINICIÓN DE LOS 6 MÓDULOS DE LA API
 * ============================================================================ */

const MODULES = {
    programas: {
        key: "programas",
        title: "Programas",
        singular: "Programa",
        description: "Programas de formación",
        icon: "graduation-cap.png",
        columns: ["id", "codigo", "nombre", "nivel", "duracion", "estado"],
        fields: [
            { name: "codigo", label: "Código *", type: "text", required: true, placeholder: "Ej. ADSO" },
            { name: "nombre", label: "Nombre *", type: "text", required: true, placeholder: "Ej. Análisis y Desarrollo de Software" },
            {
                name: "nivel",
                label: "Nivel *",
                type: "select",
                required: true,
                options: ["Tecnólogo", "Técnico", "Operario", "Curso Corto"],
            },
            { name: "duracion", label: "Duración (meses)", type: "number", min: 1, max: 60, placeholder: "Ej. 24" },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },

    aprendices: {
        key: "aprendices",
        title: "Aprendices",
        singular: "Aprendiz",
        description: "Gestión de aprendices",
        icon: "users-round.png",
        columns: ["id", "documento", "nombres", "apellidos", "correo", "telefono", "ciudad", "estado"],
        fields: [
            { name: "documento", label: "Documento *", type: "text", required: true, placeholder: "Ej. 1001234567" },
            { name: "nombres", label: "Nombres *", type: "text", required: true, placeholder: "Ej. Juan David" },
            { name: "apellidos", label: "Apellidos *", type: "text", required: true, placeholder: "Ej. Pérez López" },
            { name: "correo", label: "Correo electrónico *", type: "email", required: true, placeholder: "juan.perez@example.com" },
            { name: "telefono", label: "Teléfono", type: "tel", placeholder: "Ej. 3001234567" },
            { name: "fechaNacimiento", label: "Fecha de nacimiento", type: "date" },
            { name: "ciudad", label: "Ciudad", type: "text", placeholder: "Ej. Neiva" },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },

    instructores: {
        key: "instructores",
        title: "Instructores",
        singular: "Instructor",
        description: "Equipo de instructores",
        icon: "presentation.png",
        columns: ["id", "documento", "nombres", "apellidos", "correo", "especialidad", "estado"],
        fields: [
            { name: "documento", label: "Documento *", type: "text", required: true, placeholder: "Ej. 12345678" },
            { name: "nombres", label: "Nombres *", type: "text", required: true, placeholder: "Ej. Carlos" },
            { name: "apellidos", label: "Apellidos *", type: "text", required: true, placeholder: "Ej. Ramírez" },
            { name: "correo", label: "Correo electrónico *", type: "email", required: true, placeholder: "carlos.ramirez@example.com" },
            { name: "especialidad", label: "Especialidad", type: "text", placeholder: "Ej. Desarrollo de Software" },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },

    cursos: {
        key: "cursos",
        title: "Cursos",
        singular: "Curso",
        description: "Oferta de cursos",
        icon: "book-open.png",
        deps: ["instructores"],
        columns: ["id", "nombre", "descripcion", "horas", "instructorId", "estado"],
        fields: [
            { name: "nombre", label: "Nombre del curso *", type: "text", required: true, placeholder: "Ej. Fundamentos de Java" },
            { name: "horas", label: "Horas", type: "number", min: 1, max: 500, placeholder: "Ej. 60" },
            {
                name: "instructorId",
                label: "Instructor",
                type: "select",
                relation: "instructores",
                optionLabel: (item) => `${item.nombres || ""} ${item.apellidos || ""}`.trim() || `ID ${item.id}`,
                emptyOption: "Sin instructor asignado",
            },
            { name: "estado", label: "Estado", type: "select", options: ["Disponible", "Finalizado"] },
            { name: "descripcion", label: "Descripción", type: "textarea", fullWidth: true, placeholder: "Resumen del contenido del curso" },
        ],
    },

    matriculas: {
        key: "matriculas",
        title: "Matrículas",
        singular: "Matrícula",
        description: "Inscripciones a cursos",
        icon: "user-round.png",
        deps: ["aprendices", "cursos"],
        columns: ["id", "aprendizId", "cursoId", "fechaMatricula", "estado"],
        fields: [
            {
                name: "aprendizId",
                label: "Aprendiz *",
                type: "select",
                required: true,
                relation: "aprendices",
                optionLabel: (item) => `${item.nombres || ""} ${item.apellidos || ""}`.trim() || item.documento,
                emptyOption: "Selecciona un aprendiz",
            },
            {
                name: "cursoId",
                label: "Curso *",
                type: "select",
                required: true,
                relation: "cursos",
                optionLabel: (item) => item.nombre || `Curso ${item.id}`,
                emptyOption: "Selecciona un curso",
            },
            {
                name: "fechaMatricula",
                label: "Fecha de matrícula *",
                type: "date",
                required: true,
                defaultValue: () => new Date().toISOString().slice(0, 10),
            },
            { name: "estado", label: "Estado", type: "select", options: ["Matriculado", "Retirado"] },
        ],
    },

    calificaciones: {
        key: "calificaciones",
        title: "Calificaciones",
        singular: "Calificación",
        description: "Resultados académicos",
        icon: "clipboard-check.png",
        deps: ["matriculas", "aprendices", "cursos"],
        columns: ["id", "matriculaId", "nota", "observacion", "fecha"],
        fields: [
            {
                name: "matriculaId",
                label: "Matrícula *",
                type: "select",
                required: true,
                relation: "matriculas",
                optionLabel: (item) =>
                    `${resolveRelationLabel("aprendices", item.aprendizId)} — ${resolveRelationLabel("cursos", item.cursoId)}`,
                emptyOption: "Selecciona una matrícula",
                fullWidth: true,
            },
            { name: "nota", label: "Nota (0.0 - 5.0) *", type: "number", step: "0.1", min: 0, max: 5, required: true, placeholder: "Ej. 4.5" },
            {
                name: "fecha",
                label: "Fecha *",
                type: "date",
                required: true,
                defaultValue: () => new Date().toISOString().slice(0, 10),
            },
            { name: "observacion", label: "Observación", type: "textarea", fullWidth: true, placeholder: "Ej. Excelente desempeño" },
        ],
    },
};

/* ============================================================================
 * MÓDULO 3: SERVICIO HTTP (GET, POST, PUT, DELETE CON TRY / CATCH)
 * ============================================================================ */

/**
 * Envía una petición HTTP a la API y devuelve un objeto uniforme con código y datos.
 * @param {string} endpoint Ruta relativa del recurso (ej. "/aprendices")
 * @param {RequestInit} [options] Opciones de fetch
 */
async function requestApi(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: { "Content-Type": "application/json", ...(options.headers || {}) },
            ...options,
        });

        const text = await response.text();
        let data = null;
        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = text;
            }
        }

        if (!response.ok) {
            updateServerStatus(false, response.status);
            return {
                ok: false,
                status: response.status,
                data,
                message: (data && data.error) || response.statusText || "Error en la solicitud",
            };
        }

        updateServerStatus(true, response.status);
        return { ok: true, status: response.status, data };
    } catch (error) {
        updateServerStatus(false, "Sin conexión");
        return {
            ok: false,
            status: "Sin conexión",
            data: null,
            message: `No se pudo conectar con ${API_BASE}. Verifica que el servidor esté encendido.`,
        };
    }
}

/** Petición GET /:recurso */
async function getAll(resource) {
    return requestApi(`/${resource}`, { method: "GET" });
}

/** Petición POST /:recurso */
async function createItem(resource, payload) {
    return requestApi(`/${resource}`, {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

/** Petición PUT /:recurso/:id */
async function updateItem(resource, id, payload) {
    return requestApi(`/${resource}/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

/** Petición DELETE /:recurso/:id */
async function deleteItem(resource, id) {
    return requestApi(`/${resource}/${encodeURIComponent(id)}`, {
        method: "DELETE",
    });
}

/** Actualiza el indicador visual de estado del servidor en la barra superior. */
function updateServerStatus(isOnline, code) {
    els.serverStatus.classList.remove("ok", "error");
    if (isOnline) {
        els.serverStatus.classList.add("ok");
        els.serverStatus.textContent = `En línea (${code})`;
    } else {
        els.serverStatus.classList.add("error");
        els.serverStatus.textContent = typeof code === "number" ? `Error (${code})` : "Sin conexión";
    }
}

/* ============================================================================
 * MÓDULO 4: MENSAJES EMERGENTES (DURACIÓN 10 SEGUNDOS)
 * ============================================================================ */

/**
 * Muestra un mensaje emergente durante 10 segundos con el código HTTP y descripción.
 * @param {"success" | "error"} type
 * @param {number | string} code
 * @param {string} title
 * @param {string} description
 */
function showToast(type, code, title, description) {
    const isError = type === "error";
    const toast = document.createElement("div");
    toast.className = `toast ${isError ? "toast-error" : "toast-success"}`;
    toast.setAttribute("role", isError ? "alert" : "status");

    const icon = document.createElement("span");
    icon.className = "icon toast-icon";
    icon.style.setProperty(
        "--icon-url",
        `url('../icons/${isError ? "circle-alert.png" : "circle-check.png"}')`
    );

    const content = document.createElement("div");
    const titleEl = document.createElement("p");
    titleEl.className = "toast-title";
    titleEl.textContent = `(${code}) ${title}`;

    const descEl = document.createElement("p");
    descEl.className = "toast-desc";
    descEl.textContent = description;

    content.append(titleEl, descEl);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Cerrar mensaje");
    const closeIcon = document.createElement("span");
    closeIcon.className = "icon";
    closeIcon.style.setProperty("--icon-url", "url('../icons/x.png')");
    closeBtn.appendChild(closeIcon);

    const progress = document.createElement("span");
    progress.className = "toast-progress";
    progress.setAttribute("aria-hidden", "true");

    toast.append(icon, content, closeBtn, progress);
    els.toastContainer.appendChild(toast);

    // Máximo 4 mensajes visibles simultáneamente
    while (els.toastContainer.children.length > 4) {
        els.toastContainer.firstElementChild.remove();
    }

    const timer = setTimeout(() => toast.remove(), TOAST_DURATION_MS);
    closeBtn.addEventListener("click", () => {
        clearTimeout(timer);
        toast.remove();
    });
}

/* ============================================================================
 * MÓDULO 5: UTILIDADES Y RENDERIZADO (DASHBOARD, TABLA, MODAL)
 * ============================================================================ */

function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getRecordId(item) {
    return item.id ?? item._id;
}

function resolveRelationLabel(relationKey, id) {
    if (!id) return "—";
    const list = state.records[relationKey] || [];
    const found = list.find((item) => String(getRecordId(item)) === String(id));
    if (!found) return `ID ${id}`;

    if (relationKey === "aprendices" || relationKey === "instructores") {
        return `${found.nombres || ""} ${found.apellidos || ""}`.trim() || found.documento;
    }
    if (relationKey === "cursos" || relationKey === "programas") {
        return found.nombre || `ID ${id}`;
    }
    if (relationKey === "matriculas") {
        return `${resolveRelationLabel("aprendices", found.aprendizId)} — ${resolveRelationLabel("cursos", found.cursoId)}`;
    }
    return String(id);
}

function formatCellValue(moduleKey, col, item) {
    const val = item[col];
    if (col === "instructorId") return resolveRelationLabel("instructores", val);
    if (col === "aprendizId") return resolveRelationLabel("aprendices", val);
    if (col === "cursoId") return resolveRelationLabel("cursos", val);
    if (col === "matriculaId") return resolveRelationLabel("matriculas", val);
    return val ?? "";
}

function renderDashboard() {
    els.dashboardGrid.innerHTML = Object.values(MODULES)
        .map((mod) => {
            const count = state.records[mod.key]?.length ?? 0;
            return `
                <button type="button" class="module-card" data-open-module="${escapeHtml(mod.key)}">
                    <span class="module-card-icon">
                        <span class="icon" style="--icon-url: url('../icons/${escapeHtml(mod.icon)}')" aria-hidden="true"></span>
                    </span>
                    <span>
                        <div class="module-card-title">${escapeHtml(mod.title)}</div>
                        <div class="module-card-desc">${escapeHtml(mod.description)}</div>
                        <div class="module-card-count">${count} ${count === 1 ? "registro" : "registros"}</div>
                    </span>
                </button>
            `;
        })
        .join("");
}

function setLoading(isLoading) {
    els.loadingState.classList.toggle("hidden", !isLoading);
    if (isLoading) {
        els.table.classList.add("hidden");
        els.emptyState.classList.add("hidden");
    }
}

function applyFilter() {
    const currentList = state.records[state.activeSection] || [];
    const q = els.searchInput.value.trim().toLowerCase();

    if (!q) {
        state.filtered = [...currentList];
    } else {
        state.filtered = currentList.filter((item) =>
            Object.values(item).some((val) => String(val ?? "").toLowerCase().includes(q))
        );
    }

    renderTable();
}

function renderTable() {
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    els.totalCount.textContent = state.filtered.length;

    if (state.filtered.length === 0) {
        els.table.classList.add("hidden");
        els.emptyState.classList.remove("hidden");
        return;
    }

    els.emptyState.classList.add("hidden");
    els.table.classList.remove("hidden");

    const columns = mod.columns;

    els.tableHead.innerHTML = `
        <tr>
            ${columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("")}
            <th>Acciones</th>
        </tr>
    `;

    els.tableBody.innerHTML = state.filtered
        .map((item) => {
            const id = getRecordId(item);
            const cells = columns
                .map((col) => `<td>${escapeHtml(formatCellValue(mod.key, col, item))}</td>`)
                .join("");

            return `
                <tr>
                    ${cells}
                    <td>
                        <div class="actions-cell">
                            <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(id)}">
                                <span class="icon" style="--icon-url: url('../icons/pencil.png')" aria-hidden="true"></span>
                                <span>Editar</span>
                            </button>
                            <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(id)}">
                                <span class="icon" style="--icon-url: url('../icons/trash-2.png')" aria-hidden="true"></span>
                                <span>Eliminar</span>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        })
        .join("");
}

function openModal(item = null) {
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    state.editingId = item ? getRecordId(item) : null;
    els.modalTitle.textContent = item ? `Editar ${mod.singular}` : `Nuevo ${mod.singular}`;

    els.formFields.innerHTML = mod.fields
        .map((field) => {
            const rawVal = item
                ? item[field.name] ?? ""
                : typeof field.defaultValue === "function"
                ? field.defaultValue()
                : "";
            const fullClass = field.fullWidth ? " full-width" : "";
            const idAttr = `field-${field.name}`;

            let controlHtml = "";
            if (field.type === "select") {
                const options = field.relation
                    ? (state.records[field.relation] || []).map((rel) => ({
                          value: String(getRecordId(rel)),
                          label: field.optionLabel(rel),
                      }))
                    : (field.options || []).map((opt) => ({ value: opt, label: opt }));

                const firstOpt = field.emptyOption
                    ? `<option value="">${escapeHtml(field.emptyOption)}</option>`
                    : "";

                controlHtml = `
                    <select id="${idAttr}" name="${field.name}" ${field.required ? "required" : ""}>
                        ${firstOpt}
                        ${options
                            .map(
                                (o) =>
                                    `<option value="${escapeHtml(o.value)}" ${
                                        String(rawVal) === String(o.value) ? "selected" : ""
                                    }>${escapeHtml(o.label)}</option>`
                            )
                            .join("")}
                    </select>
                `;
            } else if (field.type === "textarea") {
                controlHtml = `<textarea id="${idAttr}" name="${field.name}" rows="3" placeholder="${escapeHtml(
                    field.placeholder || ""
                )}">${escapeHtml(rawVal)}</textarea>`;
            } else {
                const extra = [
                    field.min !== undefined ? `min="${field.min}"` : "",
                    field.max !== undefined ? `max="${field.max}"` : "",
                    field.step !== undefined ? `step="${field.step}"` : "",
                ]
                    .filter(Boolean)
                    .join(" ");

                controlHtml = `<input type="${field.type}" id="${idAttr}" name="${field.name}" value="${escapeHtml(
                    rawVal
                )}" placeholder="${escapeHtml(field.placeholder || "")}" ${
                    field.required ? "required" : ""
                } ${extra} />`;
            }

            return `
                <div class="form-group${fullClass}">
                    <label for="${idAttr}">${escapeHtml(field.label)}</label>
                    ${controlHtml}
                    <span class="field-error" data-error-for="${field.name}"></span>
                </div>
            `;
        })
        .join("");

    els.modalBackdrop.classList.remove("hidden");
    els.modalBackdrop.setAttribute("aria-hidden", "false");
    els.formFields.querySelector("input, select, textarea")?.focus();
}

function closeModal() {
    els.modalBackdrop.classList.add("hidden");
    els.modalBackdrop.setAttribute("aria-hidden", "true");
    els.form.reset();
    state.editingId = null;
}

/* ============================================================================
 * MÓDULO 6: CONTROLADORES CRUD, VALIDACIÓN SIMPLE E INICIALIZACIÓN
 * ============================================================================ */

/** Valida campos obligatorios y tipos básicos antes de enviar POST o PUT. */
function validateForm(mod) {
    const payload = {};
    let isValid = true;

    els.form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
    els.form.querySelectorAll(".field-invalid").forEach((el) => el.classList.remove("field-invalid"));

    for (const field of mod.fields) {
        const input = els.form.elements.namedItem(field.name);
        const errorEl = els.form.querySelector(`[data-error-for="${field.name}"]`);
        const rawValue = input ? String(input.value).trim() : "";

        if (field.required && !rawValue) {
            isValid = false;
            input?.classList.add("field-invalid");
            if (errorEl) errorEl.textContent = "Este campo es obligatorio.";
            continue;
        }

        if (field.type === "email" && rawValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawValue)) {
            isValid = false;
            input?.classList.add("field-invalid");
            if (errorEl) errorEl.textContent = "Ingresa un correo electrónico válido.";
            continue;
        }

        if (field.type === "number" && rawValue !== "") {
            const num = Number(rawValue);
            if (Number.isNaN(num) || (field.min !== undefined && num < field.min) || (field.max !== undefined && num > field.max)) {
                isValid = false;
                input?.classList.add("field-invalid");
                if (errorEl) errorEl.textContent = `Ingresa un número válido (${field.min ?? 0} - ${field.max ?? "máx"}).`;
                continue;
            }
            payload[field.name] = num;
        } else {
            payload[field.name] = rawValue;
        }
    }

    return { isValid, payload };
}

/** Carga los 6 módulos para el Dashboard inicial (GET). */
async function loadDashboard(notifySuccess = false) {
    const keys = Object.keys(MODULES);
    const responses = await Promise.all(
        keys.map(async (key) => ({ key, res: await getAll(key) }))
    );

    let firstError = null;
    let total = 0;

    for (const { key, res } of responses) {
        if (res.ok && Array.isArray(res.data)) {
            state.records[key] = res.data;
            total += res.data.length;
        } else if (!firstError) {
            firstError = res;
        }
    }

    renderDashboard();

    if (firstError) {
        showToast("error", firstError.status, "Error al consultar el panel", firstError.message);
    } else if (notifySuccess) {
        showToast(
            "success",
            200,
            "Panel consultado",
            `Se consultaron los 6 módulos correctamente (${total} registros en total).`
        );
    }
}

/** Consulta los registros de un módulo mediante GET y actualiza la tabla. */
async function loadModule(moduleKey, showSuccessToast = true) {
    const mod = MODULES[moduleKey];
    if (!mod) return;

    setLoading(true);
    const deps = mod.deps || [];
    const targets = [moduleKey, ...deps];

    const responses = await Promise.all(
        targets.map(async (key) => ({ key, res: await getAll(key) }))
    );

    for (const { key, res } of responses) {
        if (res.ok && Array.isArray(res.data)) {
            state.records[key] = res.data;
        }
    }

    const mainRes = responses.find((r) => r.key === moduleKey)?.res;
    setLoading(false);

    if (!mainRes || !mainRes.ok) {
        state.records[moduleKey] = [];
        applyFilter();
        showToast(
            "error",
            mainRes?.status ?? "Sin conexión",
            `Error al consultar ${mod.title.toLowerCase()}`,
            mainRes?.message || "No fue posible obtener los datos del servidor."
        );
        return;
    }

    applyFilter();

    if (showSuccessToast) {
        const count = state.records[moduleKey].length;
        showToast(
            "success",
            mainRes.status,
            `Consulta de ${mod.title.toLowerCase()}`,
            `Se consultaron ${count} ${count === 1 ? "registro" : "registros"} desde /${moduleKey}.`
        );
    }
}

/** Guarda un registro nuevo (POST) o editado (PUT). */
async function saveRecord(event) {
    event.preventDefault();
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    const { isValid, payload } = validateForm(mod);
    if (!isValid) {
        showToast(
            "error",
            "Validación",
            "Campos incompletos o inválidos",
            "Revisa los campos marcados en rojo antes de guardar."
        );
        return;
    }

    const editingId = state.editingId;
    const isEdit = Boolean(editingId);
    els.btnSave.disabled = true;

    try {
        const res = isEdit
            ? await updateItem(mod.key, editingId, { id: editingId, ...payload })
            : await createItem(mod.key, payload);

        if (!res.ok) {
            showToast(
                "error",
                res.status,
                `No se pudo ${isEdit ? "actualizar" : "crear"} el ${mod.singular.toLowerCase()}`,
                res.message
            );
            return;
        }

        closeModal();
        showToast(
            "success",
            res.status,
            isEdit ? `${mod.singular} actualizado` : `${mod.singular} creado`,
            isEdit
                ? `Se actualizó el registro #${editingId} en /${mod.key}.`
                : `Se registró un nuevo ${mod.singular.toLowerCase()} en /${mod.key}.`
        );

        await loadModule(mod.key, false);
    } finally {
        els.btnSave.disabled = false;
    }
}

/** Elimina un registro mediante DELETE /:recurso/:id. */
async function deleteRecord(id) {
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    if (!confirm(`¿Seguro que deseas eliminar este ${mod.singular.toLowerCase()}?`)) return;

    const res = await deleteItem(mod.key, id);

    if (!res.ok) {
        showToast(
            "error",
            res.status,
            `No se pudo eliminar el ${mod.singular.toLowerCase()}`,
            res.message
        );
        return;
    }

    showToast(
        "success",
        res.status,
        `${mod.singular} eliminado`,
        `Se eliminó el registro #${id} de /${mod.key}.`
    );

    await loadModule(mod.key, false);
}

/** Cambia entre el Dashboard inicial y cualquiera de los 6 módulos CRUD. */
function selectSection(sectionKey) {
    state.activeSection = sectionKey;
    els.searchInput.value = "";
    closeMobileMenu();

    els.navLinks.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.section === sectionKey);
    });

    if (sectionKey === "inicio" || !MODULES[sectionKey]) {
        els.topbarTitle.textContent = "Inicio";
        els.dashboardView.classList.remove("hidden");
        els.crudView.classList.add("hidden");
        loadDashboard(false);
        return;
    }

    const mod = MODULES[sectionKey];
    els.topbarTitle.textContent = mod.title;
    els.moduleTitle.textContent = mod.title;
    els.moduleSubtitle.innerHTML = `CRUD conectado a <code>${API_BASE}/${escapeHtml(mod.key)}</code>`;
    els.btnNewLabel.textContent = `Nuevo ${mod.singular}`;

    els.dashboardView.classList.add("hidden");
    els.crudView.classList.remove("hidden");
    loadModule(mod.key, true);
}

function closeMobileMenu() {
    document.body.classList.remove("menu-open");
    els.sidebarBackdrop.classList.add("hidden");
}

function toggleMenu() {
    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    if (isMobile) {
        const isOpen = document.body.classList.toggle("menu-open");
        els.sidebarBackdrop.classList.toggle("hidden", !isOpen);
    } else {
        document.body.classList.toggle("sidebar-collapsed");
    }
}

/* Eventos de la interfaz */
els.btnToggleMenu.addEventListener("click", toggleMenu);
els.sidebarBackdrop.addEventListener("click", closeMobileMenu);
els.brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    selectSection("inicio");
});
els.navLinks.forEach((btn) => {
    btn.addEventListener("click", () => selectSection(btn.dataset.section));
});

els.dashboardGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-open-module]");
    if (card) selectSection(card.dataset.openModule);
});

els.btnRefreshDashboard.addEventListener("click", () => loadDashboard(true));
els.btnRefresh.addEventListener("click", () => loadModule(state.activeSection, true));
els.btnNew.addEventListener("click", () => openModal());
els.btnCloseModal.addEventListener("click", closeModal);
els.btnCancel.addEventListener("click", closeModal);
els.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.modalBackdrop) closeModal();
});
els.searchInput.addEventListener("input", applyFilter);
els.form.addEventListener("submit", saveRecord);

els.tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const { action, id } = btn.dataset;
    const currentList = state.records[state.activeSection] || [];

    if (action === "edit") {
        const item = currentList.find((r) => String(getRecordId(r)) === String(id));
        if (item) openModal(item);
    } else if (action === "delete") {
        deleteRecord(id);
    }
});

// Inicializar aplicación
selectSection("inicio");
