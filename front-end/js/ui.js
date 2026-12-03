/**
 * Capa de interfaz de usuario, estilos dinámicos, modal y notificaciones.
 *
 * Consume las operaciones HTTP exportadas desde ./app.js y mantiene separada
 * la lógica visual (DOM y clases CSS) de la comunicación con el servidor.
 */

import {
    obtenerTodos,
    crearRegistro,
    actualizarRegistro,
    parchearRegistro,
    eliminarRegistro,
    consultarResumenInicial,
    consultarRecursoInexistente,
} from "./app.js";

/* ============================================================================
 * 1. CONFIGURACIÓN VISUAL DE LOS MÓDULOS Y ESTADO DE LA INTERFAZ
 * ============================================================================ */

const TOAST_DURATION_MS = 3000;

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
    editingRecord: null,
    busy: false,
};

const els = {
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    btnToggleMenu: document.getElementById("btn-toggle-menu"),
    navLinks: document.querySelectorAll(".nav-link[data-section]"),
    brandLink: document.querySelector(".brand[data-section]"),
    topbarTitle: document.getElementById("topbar-title"),

    dashboardView: document.getElementById("dashboard-view"),
    dashboardGrid: document.getElementById("dashboard-grid"),
    btnRefreshDashboard: document.getElementById("btn-refresh-dashboard"),
    btnTest404: document.getElementById("btn-test-404"),
    friendlyAlert: document.getElementById("friendly-alert"),
    friendlyAlertTitle: document.getElementById("friendly-alert-title"),
    friendlyAlertMessage: document.getElementById("friendly-alert-message"),
    btnCloseFriendlyAlert: document.getElementById("btn-close-friendly-alert"),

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

const PATTERNS = {
    codigo: {
        regex: /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
        message: "Usa letras o dígitos; los guiones solo pueden separar bloques (ej. ADSO-01).",
    },
    soloLetras: {
        regex: /^\p{L}[\p{L}\p{M}]*(?:(?: |'|-|\. )\p{L}[\p{L}\p{M}]*)*\.?$/u,
        message: "Usa solo letras y separadores válidos (sin signos repetidos ni números).",
    },
    documento: {
        regex: /^(?!0+$)\d{5,12}$/,
        message: "Usa entre 5 y 12 dígitos numéricos válidos, sin puntos ni todos en cero.",
    },
    telefono: {
        regex: /^(?!0+$)\d{7,10}$/,
        message: "Usa entre 7 y 10 dígitos numéricos válidos, sin espacios ni todos en cero.",
    },
    correo: {
        regex: /^(?!.*\.\.)[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i,
        message: "Ingresa un correo electrónico válido (ej. usuario@dominio.com).",
    },
};

const DEPENDENCIES = {
    aprendices: [
        {
            collection: "matriculas",
            field: "aprendizId",
            message: (n) => `No se puede eliminar el aprendiz porque tiene ${n} ${n === 1 ? "matrícula" : "matrículas"}.`,
        },
    ],
    instructores: [
        {
            collection: "cursos",
            field: "instructorId",
            message: (n) => `El instructor está asignado a ${n} ${n === 1 ? "curso" : "cursos"}. Reasigna o elimina primero.`,
        },
    ],
    cursos: [
        {
            collection: "matriculas",
            field: "cursoId",
            message: (n) => `El curso tiene ${n} ${n === 1 ? "matrícula asociada" : "matrículas asociadas"}. Elimínalas primero.`,
        },
    ],
    matriculas: [
        {
            collection: "calificaciones",
            field: "matriculaId",
            message: () => "La matrícula tiene una calificación asociada. Elimina la calificación primero.",
        },
    ],
};

const MODULES = {
    programas: {
        key: "programas",
        title: "Programas",
        singular: "Programa",
        description: "Programas de formación",
        icon: "graduation-cap.png",
        uniqueFields: [{ fields: ["codigo"], message: "Ya existe un programa con este código." }],
        columns: ["id", "codigo", "nombre", "nivel", "duracion", "estado"],
        fields: [
            {
                name: "codigo",
                label: "Código *",
                type: "text",
                required: true,
                uppercase: true,
                minLength: 2,
                maxLength: 20,
                pattern: PATTERNS.codigo,
                placeholder: "Ej. ADSO",
            },
            {
                name: "nombre",
                label: "Nombre *",
                type: "text",
                required: true,
                minLength: 3,
                maxLength: 120,
                textType: "titulo",
                placeholder: "Ej. Análisis y Desarrollo de Software",
            },
            {
                name: "nivel",
                label: "Nivel *",
                type: "select",
                required: true,
                options: ["Tecnólogo", "Técnico", "Operario", "Curso Corto"],
            },
            {
                name: "duracion",
                label: "Duración (meses)",
                type: "number",
                integer: true,
                min: 1,
                max: 60,
                placeholder: "Ej. 24",
            },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },

    aprendices: {
        key: "aprendices",
        title: "Aprendices",
        singular: "Aprendiz",
        description: "Gestión de aprendices",
        icon: "users-round.png",
        uniqueFields: [
            { fields: ["documento"], message: "Ya existe un aprendiz con este número de documento." },
            { fields: ["correo"], message: "Ya existe un aprendiz con este correo electrónico." },
        ],
        columns: ["id", "documento", "nombres", "apellidos", "correo", "telefono", "ciudad", "estado"],
        fields: [
            {
                name: "documento",
                label: "Documento *",
                type: "text",
                required: true,
                maxLength: 12,
                pattern: PATTERNS.documento,
                placeholder: "Ej. 1001234567",
            },
            {
                name: "nombres",
                label: "Nombres *",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Juan David",
            },
            {
                name: "apellidos",
                label: "Apellidos *",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Pérez López",
            },
            {
                name: "correo",
                label: "Correo electrónico *",
                type: "email",
                required: true,
                lowercase: true,
                maxLength: 120,
                pattern: PATTERNS.correo,
                placeholder: "juan.perez@example.com",
            },
            {
                name: "telefono",
                label: "Teléfono",
                type: "tel",
                maxLength: 10,
                pattern: PATTERNS.telefono,
                placeholder: "Ej. 3001234567",
            },
            {
                name: "fechaNacimiento",
                label: "Fecha de nacimiento",
                type: "date",
                minDate: "1920-01-01",
                minAgeYears: 14,
                noFutureDate: true,
            },
            {
                name: "ciudad",
                label: "Ciudad",
                type: "text",
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Neiva",
            },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },

    instructores: {
        key: "instructores",
        title: "Instructores",
        singular: "Instructor",
        description: "Equipo de instructores",
        icon: "presentation.png",
        uniqueFields: [
            { fields: ["documento"], message: "Ya existe un instructor con este número de documento." },
            { fields: ["correo"], message: "Ya existe un instructor con este correo electrónico." },
        ],
        columns: ["id", "documento", "nombres", "apellidos", "correo", "especialidad", "estado"],
        fields: [
            {
                name: "documento",
                label: "Documento *",
                type: "text",
                required: true,
                maxLength: 12,
                pattern: PATTERNS.documento,
                placeholder: "Ej. 12345678",
            },
            {
                name: "nombres",
                label: "Nombres *",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Carlos",
            },
            {
                name: "apellidos",
                label: "Apellidos *",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Ramírez",
            },
            {
                name: "correo",
                label: "Correo electrónico *",
                type: "email",
                required: true,
                lowercase: true,
                maxLength: 120,
                pattern: PATTERNS.correo,
                placeholder: "carlos.ramirez@example.com",
            },
            {
                name: "especialidad",
                label: "Especialidad",
                type: "text",
                minLength: 3,
                maxLength: 80,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Desarrollo de Software",
            },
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
        uniqueFields: [{ fields: ["nombre"], message: "Ya existe un curso con este nombre." }],
        columns: ["id", "nombre", "descripcion", "horas", "instructorId", "estado"],
        fields: [
            {
                name: "nombre",
                label: "Nombre del curso *",
                type: "text",
                required: true,
                minLength: 3,
                maxLength: 100,
                textType: "titulo",
                placeholder: "Ej. Fundamentos de Java",
            },
            {
                name: "horas",
                label: "Horas",
                type: "number",
                integer: true,
                min: 1,
                max: 1000,
                placeholder: "Ej. 60",
            },
            {
                name: "instructorId",
                label: "Instructor",
                type: "select",
                relation: "instructores",
                optionLabel: (item) => `${item.nombres || ""} ${item.apellidos || ""}`.trim() || `ID ${item.id}`,
                emptyOption: "Sin instructor asignado",
            },
            { name: "estado", label: "Estado", type: "select", options: ["Disponible", "Finalizado"] },
            {
                name: "descripcion",
                label: "Descripción",
                type: "textarea",
                maxLength: 300,
                textType: "libre",
                fullWidth: true,
                placeholder: "Resumen del contenido del curso",
            },
        ],
    },

    matriculas: {
        key: "matriculas",
        title: "Matrículas",
        singular: "Matrícula",
        description: "Inscripciones a cursos",
        icon: "user-round.png",
        deps: ["aprendices", "cursos"],
        uniqueFields: [
            { fields: ["aprendizId", "cursoId"], message: "El aprendiz ya está matriculado en este curso." },
        ],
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
                minDate: "2000-01-01",
                noFutureDate: true,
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
        uniqueFields: [
            { fields: ["matriculaId"], message: "Esta matrícula ya tiene una calificación registrada." },
        ],
        columns: ["id", "matriculaId", "nota", "observacion", "fecha"],
        fields: [
            {
                name: "matriculaId",
                label: "Matrícula *",
                type: "select",
                required: true,
                fixedOnEdit: true,
                relation: "matriculas",
                optionLabel: (item) =>
                    `${resolveRelationLabel("aprendices", item.aprendizId)} — ${resolveRelationLabel("cursos", item.cursoId)}`,
                emptyOption: "Selecciona una matrícula",
                fullWidth: true,
            },
            {
                name: "nota",
                label: "Nota (0.0 - 5.0) *",
                type: "number",
                step: "0.1",
                min: 0,
                max: 5,
                required: true,
                placeholder: "Ej. 4.5",
            },
            {
                name: "fecha",
                label: "Fecha *",
                type: "date",
                required: true,
                minDate: "2000-01-01",
                noFutureDate: true,
                defaultValue: () => new Date().toISOString().slice(0, 10),
            },
            {
                name: "observacion",
                label: "Observación",
                type: "textarea",
                maxLength: 300,
                textType: "libre",
                fullWidth: true,
                placeholder: "Ej. Excelente desempeño",
            },
        ],
    },
};

/* ============================================================================
 * 2. NOTIFICACIONES EMERGENTES (DURACIÓN 3 SEGUNDOS)
 * ============================================================================ */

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
 * 3. UTILIDADES VISUALES Y RENDERIZADO DEL DASHBOARD, TABLA Y MODAL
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

function formatCellValue(col, item) {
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
        els.tableHead.innerHTML = "";
        els.tableBody.innerHTML = "";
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
            const esNotaBaja = mod.key === "calificaciones" && Number(item.nota) < 3.0;
            const cells = columns
                .map((col) => {
                    const text = formatCellValue(col, item);
                    if (mod.key === "calificaciones" && col === "nota") {
                        const cls = esNotaBaja ? "nota-baja" : "nota-aprobada";
                        return `<td><span class="nota-badge ${cls}">${escapeHtml(text)}</span></td>`;
                    }
                    if (mod.key === "aprendices" && col === "estado") {
                        const cls = item.estado === "Inactivo" ? "estado-inactivo" : "estado-activo";
                        return `<td><span class="estado-badge ${cls}">${escapeHtml(text)}</span></td>`;
                    }
                    return `<td>${escapeHtml(text)}</td>`;
                })
                .join("");

            const toggleBtn =
                mod.key === "aprendices"
                    ? `<button type="button" class="btn btn-patch btn-sm" data-action="toggle-estado" data-id="${escapeHtml(
                          id
                      )}" title="Alternar estado (PATCH)">
                            <span class="icon" style="--icon-url: url('../icons/settings.png')" aria-hidden="true"></span>
                            <span>${item.estado === "Inactivo" ? "Activar" : "Desactivar"}</span>
                       </button>`
                    : "";

            return `
                <tr class="${esNotaBaja ? "row-nota-baja" : ""}">
                    ${cells}
                    <td>
                        <div class="actions-cell">
                            ${toggleBtn}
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
    state.editingRecord = item ? { ...item } : null;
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

                const isLocked = Boolean(item && field.fixedOnEdit);
                controlHtml = `
                    <select id="${idAttr}" name="${field.name}" ${field.required ? "required" : ""} ${
                        isLocked ? "disabled" : ""
                    }>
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
                const maxAttr = field.maxLength ? `maxlength="${field.maxLength}"` : "";
                controlHtml = `<textarea id="${idAttr}" name="${field.name}" rows="3" ${maxAttr} placeholder="${escapeHtml(
                    field.placeholder || ""
                )}">${escapeHtml(rawVal)}</textarea>`;
            } else {
                const extra = [
                    field.min !== undefined ? `min="${field.min}"` : "",
                    field.max !== undefined ? `max="${field.max}"` : "",
                    field.step !== undefined ? `step="${field.step}"` : "",
                    field.minLength !== undefined ? `minlength="${field.minLength}"` : "",
                    field.maxLength !== undefined ? `maxlength="${field.maxLength}"` : "",
                    field.minDate !== undefined ? `min="${field.minDate}"` : "",
                    field.noFutureDate ? `max="${new Date().toISOString().slice(0, 10)}"` : "",
                    field.uppercase ? 'spellcheck="false" autocapitalize="characters"' : "",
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
    state.editingRecord = null;
}

/* ============================================================================
 * 4. VALIDACIÓN ESTRICTA DE FORMULARIO Y CONEXIÓN CON LAS FUNCIONES DE app.js
 * ============================================================================ */

function normalizeFieldValue(field, rawValue) {
    let val = String(rawValue ?? "").trim();
    if (field.type !== "textarea") {
        val = val.replace(/\s+/g, " ");
    }
    if (field.uppercase) val = val.toUpperCase();
    if (field.lowercase) val = val.toLowerCase();
    return val;
}

function getValidSelectValues(field) {
    if (field.relation) {
        return (state.records[field.relation] || []).map((rel) => String(getRecordId(rel)));
    }
    return field.options || [];
}

function setFieldError(fieldName, message = "") {
    const input = els.form.elements.namedItem(fieldName);
    const errorEl = els.form.querySelector(`[data-error-for="${fieldName}"]`);

    if (input instanceof HTMLElement) {
        if (message) {
            input.classList.add("field-invalid");
            input.setAttribute("aria-invalid", "true");
        } else {
            input.classList.remove("field-invalid");
            input.removeAttribute("aria-invalid");
        }
    }
    if (errorEl) {
        errorEl.textContent = message;
    }
}

function validateTituloText(value) {
    if (!/^[\p{L}\p{M}0-9 .,'()-]+$/u.test(value)) {
        return "Debe usar solo letras, números, espacios o puntuación básica.";
    }
    if (!/^[\p{L}0-9]/u.test(value) || /[-']$/.test(value)) {
        return "Debe iniciar con letra o número y no terminar en guion o apóstrofo.";
    }
    if (/([.,'-])\1|[.,'-]{2,}/.test(value)) {
        return "No repitas signos de puntuación consecutivos.";
    }
    if ((value.match(/\p{L}/gu) || []).length < 2) {
        return "Debe incluir al menos dos letras (no puede ser solo números).";
    }
    return "";
}

function validateFreeText(value) {
    if (/[<>]/.test(value)) {
        return "No se permiten los caracteres < o >.";
    }
    if (!/[\p{L}0-9]/u.test(value)) {
        return "Ingresa un texto válido con letras o números.";
    }
    return "";
}

function validateSingleField(field, rawValue) {
    const value = normalizeFieldValue(field, rawValue);

    if (field.type === "select") {
        if (!value) {
            return {
                error: field.required ? `Selecciona una opción para ${field.label.replace(" *", "").toLowerCase()}.` : "",
                parsed: "",
            };
        }
        const validOptions = getValidSelectValues(field);
        if (!validOptions.includes(value)) {
            return { error: "La opción seleccionada no es válida.", parsed: "" };
        }
        return { error: "", parsed: value };
    }

    if (!value) {
        return {
            error: field.required ? "Este campo es obligatorio." : "",
            parsed: "",
        };
    }

    if (field.minLength && value.length < field.minLength) {
        return {
            error: `Debe tener al menos ${field.minLength} caracteres.`,
            parsed: value,
        };
    }

    if (field.maxLength && value.length > field.maxLength) {
        return {
            error: `Usa como máximo ${field.maxLength} caracteres.`,
            parsed: value,
        };
    }

    if (field.textType === "titulo") {
        const errTitulo = validateTituloText(value);
        if (errTitulo) return { error: errTitulo, parsed: value };
    }

    if (field.textType === "libre") {
        const errLibre = validateFreeText(value);
        if (errLibre) return { error: errLibre, parsed: value };
    }

    if (field.pattern && !field.pattern.regex.test(value)) {
        return { error: field.pattern.message, parsed: value };
    }

    if (field.type === "number") {
        const normalizedNum = value.replace(",", ".");
        const numericPattern = field.integer ? /^\d+$/ : /^\d+(?:\.\d{1,2})?$/;
        if (!numericPattern.test(normalizedNum)) {
            return {
                error: field.integer
                    ? "Ingresa únicamente dígitos enteros positivos."
                    : "Ingresa un número válido con máximo 2 decimales (sin notación científica).",
                parsed: value,
            };
        }

        const num = Number(normalizedNum);
        if (Number.isNaN(num)) {
            return { error: "Ingresa un número válido.", parsed: value };
        }
        if ((field.min !== undefined && num < field.min) || (field.max !== undefined && num > field.max)) {
            return {
                error: `El valor debe estar entre ${field.min ?? 0} y ${field.max ?? "el máximo permitido"}.`,
                parsed: value,
            };
        }
        return { error: "", parsed: num };
    }

    if (field.type === "date") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return { error: "Ingresa una fecha válida.", parsed: value };
        }
        const parsedDate = new Date(`${value}T00:00:00`);
        if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value) {
            return { error: "La fecha ingresada no existe en el calendario.", parsed: value };
        }
        if (field.minDate && value < field.minDate) {
            return { error: `La fecha no puede ser anterior a ${field.minDate}.`, parsed: value };
        }
        const today = new Date().toISOString().slice(0, 10);
        if (field.noFutureDate && value > today) {
            return { error: "La fecha no puede ser futura.", parsed: value };
        }
        if (field.minAgeYears) {
            const limitDate = new Date();
            limitDate.setFullYear(limitDate.getFullYear() - field.minAgeYears);
            const maxBirthDate = limitDate.toISOString().slice(0, 10);
            if (value > maxBirthDate) {
                return { error: `Debe tener al menos ${field.minAgeYears} años de edad.`, parsed: value };
            }
        }
        return { error: "", parsed: value };
    }

    return { error: "", parsed: value };
}

function checkUniqueConstraints(mod, payload, editingId) {
    if (!mod.uniqueFields?.length) return [];

    const existing = state.records[mod.key] || [];
    const conflicts = [];

    for (const rule of mod.uniqueFields) {
        const allPresent = rule.fields.every((f) => String(payload[f] ?? "") !== "");
        if (!allPresent) continue;

        const isDuplicate = existing.some((item) => {
            if (editingId && String(getRecordId(item)) === String(editingId)) return false;
            return rule.fields.every(
                (f) => String(item[f] ?? "").trim().toLowerCase() === String(payload[f] ?? "").trim().toLowerCase()
            );
        });

        if (isDuplicate) {
            conflicts.push({ field: rule.fields[rule.fields.length - 1], message: rule.message });
        }
    }

    return conflicts;
}

function validateForm(mod) {
    const payload = {};
    let firstInvalidInput = null;
    let hasErrors = false;

    for (const field of mod.fields) {
        const input = els.form.elements.namedItem(field.name);
        const isLocked = Boolean(state.editingId && field.fixedOnEdit);
        const rawInput = isLocked ? state.editingRecord?.[field.name] ?? "" : input ? input.value : "";

        if (!isLocked && input instanceof HTMLInputElement && input.validity?.badInput) {
            hasErrors = true;
            setFieldError(field.name, "Ingresa un número o fecha válida.");
            if (!firstInvalidInput) firstInvalidInput = input;
            continue;
        }

        const { error, parsed } = validateSingleField(field, rawInput);

        if (input && !isLocked && field.type !== "select" && field.type !== "number" && typeof parsed === "string") {
            input.value = parsed;
        }

        if (error) {
            hasErrors = true;
            setFieldError(field.name, error);
            if (!firstInvalidInput && input instanceof HTMLElement) {
                firstInvalidInput = input;
            }
        } else {
            setFieldError(field.name, "");
            payload[field.name] = parsed;
        }
    }

    if (!hasErrors) {
        const duplicates = checkUniqueConstraints(mod, payload, state.editingId);
        for (const dup of duplicates) {
            hasErrors = true;
            setFieldError(dup.field, dup.message);
            const input = els.form.elements.namedItem(dup.field);
            if (!firstInvalidInput && input instanceof HTMLElement) {
                firstInvalidInput = input;
            }
        }
    }

    firstInvalidInput?.focus();
    return { isValid: !hasErrors, payload };
}

async function handleLoadDashboard(notifySuccess = false) {
    const resumen = await consultarResumenInicial();
    state.records = { ...state.records, ...resumen.colecciones };
    renderDashboard();

    if (!resumen.ok) {
        showToast("error", resumen.status, "Error al consultar el panel", resumen.descripcion);
    } else if (notifySuccess) {
        showToast("success", resumen.status, "Panel actualizado", resumen.descripcion);
    }
}

async function handleLoadModule(moduleKey, showSuccessToast = true) {
    const mod = MODULES[moduleKey];
    if (!mod) return;

    setLoading(true);
    const deps = mod.deps || [];
    const targets = [moduleKey, ...deps];

    const responses = await Promise.all(
        targets.map(async (key) => ({ key, res: await obtenerTodos(key) }))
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
            mainRes?.descripcion || "No fue posible obtener los registros."
        );
        return;
    }

    applyFilter();

    if (showSuccessToast) {
        showToast("success", mainRes.status, `Consulta de ${mod.title.toLowerCase()}`, mainRes.descripcion);
    }
}

async function syncLiveReferencesAndCheckDuplicates(mod, payload, editingId) {
    const keys = [mod.key, ...(mod.deps || [])];
    const responses = await Promise.all(keys.map(async (k) => [k, await obtenerTodos(k)]));

    for (const [k, res] of responses) {
        if (!res.ok || !Array.isArray(res.data)) {
            return {
                ok: false,
                status: res.status,
                title: "No se pudo verificar los datos",
                message: res.descripcion,
            };
        }
        state.records[k] = res.data;
    }

    for (const field of mod.fields) {
        if (field.relation && payload[field.name]) {
            const exists = (state.records[field.relation] || []).some(
                (rel) => String(getRecordId(rel)) === String(payload[field.name])
            );
            if (!exists) {
                setFieldError(field.name, "El registro seleccionado ya no está disponible en el servidor.");
                return {
                    ok: false,
                    status: "Validación",
                    title: "Referencia no disponible",
                    message: "El registro relacionado ya fue eliminado o no existe.",
                };
            }
        }
    }

    const duplicates = checkUniqueConstraints(mod, payload, editingId);
    if (duplicates.length) {
        for (const dup of duplicates) setFieldError(dup.field, dup.message);
        els.form.elements.namedItem(duplicates[0].field)?.focus();
        return {
            ok: false,
            status: "Validación",
            title: "Registro duplicado",
            message: duplicates[0].message,
        };
    }

    return { ok: true };
}

async function handleSaveRecord(event) {
    event.preventDefault();
    if (state.busy) return;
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
    state.busy = true;
    els.btnSave.disabled = true;

    try {
        const integrity = await syncLiveReferencesAndCheckDuplicates(mod, payload, editingId);
        if (!integrity.ok) {
            showToast("error", integrity.status, integrity.title, integrity.message);
            return;
        }

        const res = isEdit
            ? await actualizarRegistro(mod.key, editingId, { id: editingId, ...payload })
            : await crearRegistro(mod.key, payload);

        if (!res.ok) {
            showToast(
                "error",
                res.status,
                `No se pudo ${isEdit ? "actualizar" : "crear"} el ${mod.singular.toLowerCase()}`,
                res.descripcion
            );
            return;
        }

        closeModal();
        showToast(
            "success",
            res.status,
            isEdit ? `${mod.singular} actualizado` : `${mod.singular} creado`,
            res.descripcion
        );

        await handleLoadModule(mod.key, false);
    } finally {
        state.busy = false;
        els.btnSave.disabled = false;
    }
}

async function handleToggleEstado(id) {
    if (state.busy) return;
    const item = (state.records.aprendices || []).find((a) => String(getRecordId(a)) === String(id));
    if (!item) return;

    const nuevoEstado = item.estado === "Inactivo" ? "Activo" : "Inactivo";
    state.busy = true;
    try {
        const res = await parchearRegistro("aprendices", id, { estado: nuevoEstado });
        if (!res.ok) {
            showToast("error", res.status, "No se pudo cambiar el estado", res.descripcion);
            return;
        }
        showToast(
            "success",
            res.status,
            "Estado actualizado",
            `El aprendiz cambió a ${nuevoEstado} correctamente.`
        );
        await handleLoadModule("aprendices", false);
    } finally {
        state.busy = false;
    }
}

function showFriendlyAlert(title, message) {
    els.friendlyAlertTitle.textContent = title;
    els.friendlyAlertMessage.textContent = message;
    els.friendlyAlert.classList.remove("hidden");
}

function hideFriendlyAlert() {
    els.friendlyAlert.classList.add("hidden");
}

async function handleTest404() {
    const res = await consultarRecursoInexistente();
    if (!res.ok) {
        const titulo = res.status === 404 ? "404 Not Found — Recurso no encontrado" : `Error (${res.status})`;
        showFriendlyAlert(
            titulo,
            `${res.descripcion} La prueba controlada finalizó sin bloquear el aplicativo.`
        );
        showToast("error", res.status, "Recurso no encontrado", res.descripcion);
    }
}

async function handleDeleteRecord(id) {
    if (state.busy) return;
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    if (!confirm(`¿Seguro que deseas eliminar este ${mod.singular.toLowerCase()}?`)) return;

    state.busy = true;
    try {
        const depRules = DEPENDENCIES[mod.key] || [];
        for (const rule of depRules) {
            const depRes = await obtenerTodos(rule.collection);
            if (!depRes.ok || !Array.isArray(depRes.data)) {
                showToast("error", depRes.status, "No se pudo verificar dependencias", depRes.descripcion);
                return;
            }
            const count = depRes.data.filter((r) => String(r[rule.field]) === String(id)).length;
            if (count > 0) {
                showToast("error", "Validación", "Eliminación bloqueada", rule.message(count));
                return;
            }
        }

        const res = await eliminarRegistro(mod.key, id);

        if (!res.ok) {
            showToast(
                "error",
                res.status,
                `No se pudo eliminar el ${mod.singular.toLowerCase()}`,
                res.descripcion
            );
            return;
        }

        showToast("success", res.status, `${mod.singular} eliminado`, res.descripcion);
        await handleLoadModule(mod.key, false);
    } finally {
        state.busy = false;
    }
}

/* ============================================================================
 * 5. NAVEGACIÓN, MENÚ RESPONSIVO Y EVENTOS
 * ============================================================================ */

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
        handleLoadDashboard(false);
        return;
    }

    const mod = MODULES[sectionKey];
    els.topbarTitle.textContent = mod.title;
    els.moduleTitle.textContent = mod.title;
    els.moduleSubtitle.textContent = mod.description;
    els.btnNewLabel.textContent = `Nuevo ${mod.singular}`;

    els.dashboardView.classList.add("hidden");
    els.crudView.classList.remove("hidden");
    handleLoadModule(mod.key, true);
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

els.btnRefreshDashboard.addEventListener("click", () => handleLoadDashboard(true));
els.btnTest404.addEventListener("click", handleTest404);
els.btnCloseFriendlyAlert.addEventListener("click", hideFriendlyAlert);
els.btnRefresh.addEventListener("click", () => handleLoadModule(state.activeSection, true));
els.btnNew.addEventListener("click", () => openModal());
els.btnCloseModal.addEventListener("click", closeModal);
els.btnCancel.addEventListener("click", closeModal);
els.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.modalBackdrop) closeModal();
});
function validateFieldEvent(target, normalizeControl = false) {
    const mod = MODULES[state.activeSection];
    if (!mod || !(target instanceof HTMLElement) || !target.getAttribute("name")) return;

    const field = mod.fields.find((f) => f.name === target.getAttribute("name"));
    if (!field) return;

    if (target instanceof HTMLInputElement && target.validity?.badInput) {
        setFieldError(field.name, "Ingresa un número o fecha válida.");
        return;
    }

    const { error, parsed } = validateSingleField(field, target.value);
    if (normalizeControl && field.type !== "select" && field.type !== "number" && typeof parsed === "string") {
        target.value = parsed;
    }

    if (error) {
        setFieldError(field.name, error);
        return;
    }

    // Validación instantánea de duplicados en vivo
    const partialPayload = {};
    for (const f of mod.fields) {
        const ctrl = els.form.elements.namedItem(f.name);
        partialPayload[f.name] = f.name === field.name ? parsed : normalizeFieldValue(f, ctrl ? ctrl.value : "");
    }
    const dup = checkUniqueConstraints(mod, partialPayload, state.editingId).find(
        (d) => d.field === field.name || (mod.uniqueFields || []).some((u) => u.fields.includes(field.name) && d.field === u.fields[u.fields.length - 1])
    );
    setFieldError(field.name, dup ? dup.message : "");
}

els.formFields.addEventListener("input", (e) => validateFieldEvent(e.target, false));
els.formFields.addEventListener("change", (e) => validateFieldEvent(e.target, true));
els.formFields.addEventListener("focusout", (e) => validateFieldEvent(e.target, true));

els.searchInput.addEventListener("input", applyFilter);
els.form.addEventListener("submit", handleSaveRecord);

els.tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const { action, id } = btn.dataset;
    const currentList = state.records[state.activeSection] || [];

    if (action === "toggle-estado") {
        handleToggleEstado(id);
    } else if (action === "edit") {
        const item = currentList.find((r) => String(getRecordId(r)) === String(id));
        if (item) openModal(item);
    } else if (action === "delete") {
        handleDeleteRecord(id);
    }
});

// Inicializar aplicación
selectSection("inicio");
