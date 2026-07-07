import { icon } from "../components/icons.js";
import {
  emptyState,
  modal,
  pageHeader,
  primaryButton,
  progressBar,
  selectFilter,
  selectInput,
  statusPill,
  textInput,
  textareaInput,
  toolbar
} from "../components/ui.js";
import { clamp, escapeHTML, formatDate, matchesQuery, sortByDate } from "../utils/format.js";

const statuses = ["Planlandı", "Devam Ediyor", "Tamamlandı", "Beklemede"];

export function renderProjects(state, ui) {
  const filtered = sortByDate(state.projects, "createdAt").filter((project) => {
    const statusMatch = ui.projectStatus === "all" || project.status === ui.projectStatus;
    const queryMatch = matchesQuery(project, ui.projectSearch, ["name", "description", "status"]);
    return statusMatch && queryMatch;
  });

  return `
    ${pageHeader({
      eyebrow: "Projeler",
      title: "Çalışma alanları",
      description: "Proje kartları bağlı not ve görevleri aynı bağlamda gösterir.",
      actions: primaryButton("Proje oluştur", "project", "project")
    })}

    ${toolbar({
      searchValue: ui.projectSearch,
      searchKey: "projectSearch",
      placeholder: "Projelerde ara",
      filters: selectFilter("projectStatus", ui.projectStatus, [
        { value: "all", label: "Tüm durumlar" },
        ...statuses.map((status) => ({ value: status, label: status }))
      ])
    })}

    <section class="card-grid project-grid">
      ${
        filtered.length
          ? filtered.map((project) => renderProjectCard(project, state)).join("")
          : emptyState("Proje bulunamadı", "Yeni bir proje oluşturarak not ve görevleri gruplayabilirsin.")
      }
    </section>
  `;
}

export function projectModal(project) {
  const isEdit = Boolean(project);

  return modal(
    isEdit ? "Projeyi düzenle" : "Proje oluştur",
    `
      <input type="hidden" name="id" value="${escapeHTML(project?.id || "")}" />
      ${textInput({ label: "Proje adı", name: "name", value: project?.name || "", required: true })}
      ${selectInput({
        label: "Durum",
        name: "status",
        value: project?.status || "Planlandı",
        options: statuses.map((status) => ({ value: status, label: status })),
        required: true
      })}
      ${textInput({
        label: "İlerleme (%)",
        name: "progress",
        type: "number",
        value: String(project?.progress ?? 0),
        required: true
      })}
      ${textareaInput({
        label: "Açıklama",
        name: "description",
        value: project?.description || "",
        placeholder: "Projenin kısa amacı ve kapsamı",
        rows: 5
      })}
    `,
    isEdit ? "Kaydet" : "Oluştur",
    "project",
    isEdit ? "edit" : "create"
  );
}

function renderProjectCard(project, state) {
  const notes = state.notes.filter((note) => note.projectId === project.id).slice(0, 3);
  const tasks = state.tasks.filter((task) => task.projectId === project.id).slice(0, 3);
  const openTasks = state.tasks.filter((task) => task.projectId === project.id && !task.completed).length;

  return `
    <article class="project-card">
      <header class="card-header">
        <div>
          <span class="soft-label">${formatDate(project.createdAt)}</span>
          <h2>${escapeHTML(project.name)}</h2>
        </div>
        <div class="card-actions">
          <button class="icon-button" type="button" data-edit="project" data-id="${project.id}" aria-label="Projeyi düzenle">
            ${icon("edit")}
          </button>
          <button class="icon-button danger" type="button" data-delete="project" data-id="${project.id}" aria-label="Projeyi sil">
            ${icon("trash")}
          </button>
        </div>
      </header>
      <p>${escapeHTML(project.description || "Açıklama yok")}</p>
      <div class="project-status-row">
        ${statusPill(project.status)}
        <span>${clamp(project.progress)}%</span>
      </div>
      ${progressBar(project.progress)}
      <div class="project-linked">
        <div>
          <strong>${notes.length}</strong>
          <span>not</span>
        </div>
        <div>
          <strong>${tasks.length}</strong>
          <span>görev</span>
        </div>
        <div>
          <strong>${openTasks}</strong>
          <span>açık</span>
        </div>
      </div>
      <div class="linked-list">
        <h3>Bağlı notlar</h3>
        ${
          notes.length
            ? notes.map((note) => `<span>${icon("note", 14)} ${escapeHTML(note.title)}</span>`).join("")
            : `<span class="muted">Bağlı not yok</span>`
        }
      </div>
      <div class="linked-list">
        <h3>Bağlı görevler</h3>
        ${
          tasks.length
            ? tasks.map((task) => `<span>${icon("check", 14)} ${escapeHTML(task.title)}</span>`).join("")
            : `<span class="muted">Bağlı görev yok</span>`
        }
      </div>
    </article>
  `;
}
