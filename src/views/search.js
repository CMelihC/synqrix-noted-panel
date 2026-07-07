import { icon } from "../components/icons.js";
import { emptyState, pageHeader } from "../components/ui.js";
import { escapeHTML, formatRelativeDate, matchesQuery, smartUrl } from "../utils/format.js";

export function renderSearch(state, ui) {
  const query = ui.globalQuery.trim();
  const noteResults = query
    ? state.notes.filter((note) =>
        matchesQuery({ ...note, tags: note.tags.join(", ") }, query, ["title", "content", "category", "tags"])
      )
    : [];
  const taskResults = query ? state.tasks.filter((task) => matchesQuery(task, query, ["title", "description", "priority"])) : [];
  const projectResults = query ? state.projects.filter((project) => matchesQuery(project, query, ["name", "description", "status"])) : [];
  const linkResults = query ? state.quickLinks.filter((link) => matchesQuery(link, query, ["title", "url", "icon"])) : [];
  const total = noteResults.length + taskResults.length + projectResults.length + linkResults.length;

  return `
    ${pageHeader({
      eyebrow: "Global arama",
      title: "Her yerde ara",
      description: "Not, görev, proje ve hızlı linkleri tek arama alanından bul."
    })}

    <label class="search-hero">
      ${icon("search", 22)}
      <input
        type="search"
        placeholder="Aramak istediğin şeyi yaz"
        value="${escapeHTML(ui.globalQuery)}"
        data-global-search
      />
    </label>

    ${
      query
        ? `<p class="result-count">${total} sonuç bulundu</p>
          <section class="search-results">
            ${renderResultGroup("Notlar", noteResults, renderNoteResult)}
            ${renderResultGroup("Görevler", taskResults, renderTaskResult)}
            ${renderResultGroup("Projeler", projectResults, renderProjectResult)}
            ${renderResultGroup("Linkler", linkResults, renderLinkResult)}
          </section>`
        : emptyState("Arama hazır", "Üstteki alana yazmaya başladığında tüm panel içinde arama yapılır.")
    }
  `;
}

function renderResultGroup(title, items, renderItem) {
  if (!items.length) return "";
  return `
    <div class="panel">
      <div class="panel-header">
        <h2>${escapeHTML(title)}</h2>
        <span class="soft-label">${items.length} sonuç</span>
      </div>
      <div class="stack-list">${items.map(renderItem).join("")}</div>
    </div>
  `;
}

function renderNoteResult(note) {
  return `
    <article class="result-item">
      ${icon("note")}
      <div>
        <strong>${escapeHTML(note.title)}</strong>
        <span>${escapeHTML(note.category || "Kategori yok")} · ${formatRelativeDate(note.updatedAt)}</span>
      </div>
      <button class="icon-button" type="button" data-edit="note" data-id="${note.id}" aria-label="Notu aç">
        ${icon("edit")}
      </button>
    </article>
  `;
}

function renderTaskResult(task) {
  return `
    <article class="result-item">
      ${icon("check")}
      <div>
        <strong>${escapeHTML(task.title)}</strong>
        <span>${escapeHTML(task.priority)} · ${task.completed ? "Tamamlandı" : "Bekliyor"}</span>
      </div>
      <button class="icon-button" type="button" data-edit="task" data-id="${task.id}" aria-label="Görevi aç">
        ${icon("edit")}
      </button>
    </article>
  `;
}

function renderProjectResult(project) {
  return `
    <article class="result-item">
      ${icon("project")}
      <div>
        <strong>${escapeHTML(project.name)}</strong>
        <span>${escapeHTML(project.status)} · ${project.progress}%</span>
      </div>
      <button class="icon-button" type="button" data-edit="project" data-id="${project.id}" aria-label="Projeyi aç">
        ${icon("edit")}
      </button>
    </article>
  `;
}

function renderLinkResult(link) {
  return `
    <a class="result-item" href="${escapeHTML(smartUrl(link.url))}" target="_blank" rel="noreferrer">
      ${icon("link")}
      <div>
        <strong>${escapeHTML(link.title)}</strong>
        <span>${escapeHTML(link.url)}</span>
      </div>
      ${icon("external")}
    </a>
  `;
}
