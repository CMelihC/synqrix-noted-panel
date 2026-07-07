import { icon } from "../components/icons.js";
import {
  emptyState,
  modal,
  pageHeader,
  primaryButton,
  priorityPill,
  selectFilter,
  selectInput,
  textInput,
  textareaInput,
  toolbar
} from "../components/ui.js";
import { escapeHTML, formatRelativeDate, getProjectName, matchesQuery, projectOptions, sortByDate } from "../utils/format.js";

const priorityOptions = [
  { value: "düşük", label: "Düşük" },
  { value: "orta", label: "Orta" },
  { value: "yüksek", label: "Yüksek" }
];

export function renderTasks(state, ui) {
  const filtered = sortByDate(state.tasks, "dueDate", "asc").filter((task) => {
    const statusMatch =
      ui.taskStatus === "all" ||
      (ui.taskStatus === "open" && !task.completed) ||
      (ui.taskStatus === "done" && task.completed);
    const priorityMatch = ui.taskPriority === "all" || task.priority === ui.taskPriority;
    const queryMatch = matchesQuery(task, ui.taskSearch, ["title", "description", "priority", "dueDate"]);
    return statusMatch && priorityMatch && queryMatch;
  });

  return `
    ${pageHeader({
      eyebrow: "Görevler",
      title: "Aksiyon listesi",
      description: "Öncelik, deadline ve proje bağlantısıyla günlük işleri kontrol altında tut.",
      actions: primaryButton("Görev ekle", "task", "check")
    })}

    ${toolbar({
      searchValue: ui.taskSearch,
      searchKey: "taskSearch",
      placeholder: "Görevlerde ara",
      filters: `
        ${selectFilter("taskStatus", ui.taskStatus, [
          { value: "all", label: "Tüm durumlar" },
          { value: "open", label: "Bekleyen" },
          { value: "done", label: "Tamamlandı" }
        ])}
        ${selectFilter("taskPriority", ui.taskPriority, [
          { value: "all", label: "Tüm öncelikler" },
          { value: "yüksek", label: "Yüksek" },
          { value: "orta", label: "Orta" },
          { value: "düşük", label: "Düşük" }
        ])}
      `
    })}

    <section class="task-list">
      ${
        filtered.length
          ? filtered.map((task) => renderTaskItem(task, state.projects)).join("")
          : emptyState("Görev bulunamadı", "Filtreleri temizleyebilir veya yeni bir görev ekleyebilirsin.")
      }
    </section>
  `;
}

export function taskModal(state, task) {
  const isEdit = Boolean(task);
  const projectSelect = projectOptions(state.projects, task?.projectId || "");

  return modal(
    isEdit ? "Görevi düzenle" : "Görev ekle",
    `
      <input type="hidden" name="id" value="${escapeHTML(task?.id || "")}" />
      ${textInput({ label: "Başlık", name: "title", value: task?.title || "", required: true })}
      ${selectInput({
        label: "Öncelik",
        name: "priority",
        value: task?.priority || "orta",
        options: priorityOptions,
        required: true
      })}
      ${textInput({ label: "Deadline", name: "dueDate", type: "date", value: task?.dueDate || "", required: true })}
      ${selectInput({ label: "Bağlı proje", name: "projectId", value: task?.projectId || "", options: projectSelect })}
      ${textareaInput({
        label: "Açıklama",
        name: "description",
        value: task?.description || "",
        placeholder: "Kısa bağlam veya yapılacak alt adımlar",
        rows: 5
      })}
      ${
        isEdit
          ? `<label class="field inline-check full"><input type="checkbox" name="completed" ${
              task.completed ? "checked" : ""
            } /> <span>Tamamlandı olarak işaretle</span></label>`
          : ""
      }
    `,
    isEdit ? "Kaydet" : "Ekle",
    "task",
    isEdit ? "edit" : "create"
  );
}

function renderTaskItem(task, projects) {
  return `
    <article class="task-item ${task.completed ? "completed" : ""}">
      <button class="check-button" type="button" data-toggle-task="${task.id}" aria-label="Durumu değiştir">
        ${task.completed ? icon("check") : ""}
      </button>
      <div class="task-main">
        <div class="task-title-row">
          <strong>${escapeHTML(task.title)}</strong>
          ${priorityPill(task.priority)}
        </div>
        <p>${escapeHTML(task.description || "Açıklama yok")}</p>
        <div class="meta-row">
          <span>${icon("calendar", 14)} ${formatRelativeDate(task.dueDate)}</span>
          <span>${icon("project", 14)} ${escapeHTML(getProjectName(projects, task.projectId))}</span>
        </div>
      </div>
      <div class="card-actions">
        <button class="icon-button" type="button" data-edit="task" data-id="${task.id}" aria-label="Görevi düzenle">
          ${icon("edit")}
        </button>
        <button class="icon-button danger" type="button" data-delete="task" data-id="${task.id}" aria-label="Görevi sil">
          ${icon("trash")}
        </button>
      </div>
    </article>
  `;
}
