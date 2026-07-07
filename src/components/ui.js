import { icon } from "./icons.js";
import { escapeHTML } from "../utils/format.js";

export function pageHeader({ eyebrow, title, description, actions = "" }) {
  return `
    <section class="page-header">
      <div>
        ${eyebrow ? `<p class="eyebrow">${escapeHTML(eyebrow)}</p>` : ""}
        <h1>${escapeHTML(title)}</h1>
        ${description ? `<p>${escapeHTML(description)}</p>` : ""}
      </div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ""}
    </section>
  `;
}

export function primaryButton(label, action, iconName = "plus", extra = "") {
  return `
    <button class="primary-button" type="button" data-open-modal="${action}" ${extra}>
      ${icon(iconName)}
      <span>${escapeHTML(label)}</span>
    </button>
  `;
}

export function toolbar({ searchValue = "", searchKey, placeholder = "Ara", filters = "", actions = "" }) {
  return `
    <div class="toolbar">
      <label class="search-input">
        ${icon("search")}
        <input
          type="search"
          placeholder="${escapeHTML(placeholder)}"
          value="${escapeHTML(searchValue)}"
          data-search="${escapeHTML(searchKey)}"
        />
      </label>
      ${filters ? `<div class="toolbar-filters">${filters}</div>` : ""}
      ${actions ? `<div class="toolbar-actions">${actions}</div>` : ""}
    </div>
  `;
}

export function selectFilter(key, value, options) {
  return `
    <label class="select-control">
      ${icon("filter")}
      <select data-filter="${escapeHTML(key)}">
        ${options
          .map(
            (option) => `
              <option value="${escapeHTML(option.value)}" ${option.value === value ? "selected" : ""}>
                ${escapeHTML(option.label)}
              </option>
            `
          )
          .join("")}
      </select>
    </label>
  `;
}

export function emptyState(title, text, action = "") {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">${icon("note", 24)}</div>
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(text)}</p>
      ${action}
    </div>
  `;
}

export function modal(title, body, submitLabel, formType, mode = "create") {
  return `
    <div class="modal-backdrop" data-close-modal>
      <section class="modal" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}" data-modal-panel>
        <header class="modal-header">
          <div>
            <p class="eyebrow">${mode === "edit" ? "Düzenle" : "Yeni kayıt"}</p>
            <h2>${escapeHTML(title)}</h2>
          </div>
          <button class="icon-button" type="button" data-close-modal aria-label="Kapat">
            ${icon("close", 20)}
          </button>
        </header>
        <form class="form-grid" data-form="${escapeHTML(formType)}">
          ${body}
          <footer class="modal-actions">
            <button class="ghost-button" type="button" data-close-modal>Vazgeç</button>
            <button class="primary-button" type="submit">
              ${icon("check")}
              <span>${escapeHTML(submitLabel)}</span>
            </button>
          </footer>
        </form>
      </section>
    </div>
  `;
}

export function textInput({ label, name, value = "", type = "text", placeholder = "", required = false }) {
  return `
    <label class="field">
      <span>${escapeHTML(label)}</span>
      <input
        name="${escapeHTML(name)}"
        type="${escapeHTML(type)}"
        value="${escapeHTML(value)}"
        placeholder="${escapeHTML(placeholder)}"
        ${required ? "required" : ""}
      />
    </label>
  `;
}

export function textareaInput({ label, name, value = "", placeholder = "", rows = 5, required = false }) {
  return `
    <label class="field full">
      <span>${escapeHTML(label)}</span>
      <textarea
        name="${escapeHTML(name)}"
        rows="${rows}"
        placeholder="${escapeHTML(placeholder)}"
        ${required ? "required" : ""}
      >${escapeHTML(value)}</textarea>
    </label>
  `;
}

export function selectInput({ label, name, value = "", options = [], required = false }) {
  return `
    <label class="field">
      <span>${escapeHTML(label)}</span>
      <select name="${escapeHTML(name)}" ${required ? "required" : ""}>
        ${options
          .map(
            (option) => `
              <option value="${escapeHTML(option.value)}" ${option.value === value ? "selected" : ""}>
                ${escapeHTML(option.label)}
              </option>
            `
          )
          .join("")}
      </select>
    </label>
  `;
}

export function statusPill(value) {
  const key = String(value || "").toLowerCase().replaceAll(" ", "-");
  return `<span class="pill status-${key}">${escapeHTML(value || "Durum yok")}</span>`;
}

export function priorityPill(value) {
  const priority = value || "orta";
  return `<span class="pill priority-${escapeHTML(priority)}">${escapeHTML(priority)}</span>`;
}

export function progressBar(value) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  return `
    <div class="progress" aria-label="İlerleme ${safeValue}%">
      <span style="width: ${safeValue}%"></span>
    </div>
  `;
}
