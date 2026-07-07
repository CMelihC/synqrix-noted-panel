import { icon } from "../components/icons.js";
import { emptyState, pageHeader, primaryButton, priorityPill, progressBar, statusPill } from "../components/ui.js";
import {
  escapeHTML,
  formatDateTime,
  formatRelativeDate,
  isToday,
  sortByDate,
  smartUrl
} from "../utils/format.js";

export function renderDashboard(state) {
  const openTasks = state.tasks.filter((task) => !task.completed);
  const todayTasks = sortByDate(openTasks.filter((task) => isToday(task.dueDate)), "createdAt", "asc");
  const recentNotes = sortByDate(state.notes, "updatedAt").slice(0, 3);
  const activeProjects = state.projects.filter((project) => project.status !== "Tamamlandı").slice(0, 3);
  const upcomingReminders = state.reminders
    .filter((reminder) => !reminder.completed && new Date(reminder.date).getTime() >= Date.now() - 60 * 60 * 1000)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  return `
    ${pageHeader({
      eyebrow: "Bugünün merkezi",
      title: `Merhaba, ${state.settings.username}`,
      description: "Notların, görevlerin, projelerin ve yaklaşan hatırlatmaların tek akışta hazır.",
      actions: `
        ${primaryButton("Not ekle", "note")}
        <button class="ghost-button" type="button" data-open-modal="task">
          ${icon("check")}
          <span>Görev ekle</span>
        </button>
      `
    })}

    <section class="metric-grid" aria-label="Günlük özet">
      ${metricCard("Bugünün görevleri", todayTasks.length, "check")}
      ${metricCard("Açık görev", openTasks.length, "filter")}
      ${metricCard("Aktif proje", activeProjects.length, "project")}
      ${metricCard("Yaklaşan hatırlatma", upcomingReminders.length, "bell")}
    </section>

    <section class="dashboard-grid">
      <div class="panel span-7">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Görevler</p>
            <h2>Bugün</h2>
          </div>
          <a class="text-link" href="#tasks">Tümünü gör</a>
        </div>
        <div class="stack-list">
          ${
            todayTasks.length
              ? todayTasks.map(renderTodayTask).join("")
              : emptyState("Bugün için görev yok", "Yeni bir görev ekleyerek gün akışını netleştirebilirsin.")
          }
        </div>
      </div>

      <div class="panel span-5">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Hızlı erişim</p>
            <h2>Linkler</h2>
          </div>
          <button class="icon-button" type="button" data-open-modal="link" aria-label="Link ekle">
            ${icon("plus")}
          </button>
        </div>
        <div class="quick-grid">
          ${
            state.quickLinks.length
              ? state.quickLinks.slice(0, 6).map(renderQuickLink).join("")
              : emptyState("Henüz link yok", "Sık kullandığın araçları buraya ekleyebilirsin.")
          }
        </div>
      </div>

      <div class="panel span-6">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Notlar</p>
            <h2>Son düzenlenenler</h2>
          </div>
          <a class="text-link" href="#notes">Notlara git</a>
        </div>
        <div class="note-mini-list">
          ${
            recentNotes.length
              ? recentNotes.map(renderRecentNote).join("")
              : emptyState("Not bulunamadı", "İlk notunu ekleyerek başlayabilirsin.")
          }
        </div>
      </div>

      <div class="panel span-6">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Projeler</p>
            <h2>Aktif işler</h2>
          </div>
          <a class="text-link" href="#projects">Projeler</a>
        </div>
        <div class="project-mini-list">
          ${
            activeProjects.length
              ? activeProjects.map(renderActiveProject).join("")
              : emptyState("Aktif proje yok", "Yeni bir proje oluşturarak bağlı not ve görevleri gruplayabilirsin.")
          }
        </div>
      </div>

      <div class="panel span-12">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Takvim</p>
            <h2>Yaklaşan hatırlatmalar</h2>
          </div>
          <button class="ghost-button" type="button" data-open-modal="reminder">
            ${icon("plus")}
            <span>Hatırlatma</span>
          </button>
        </div>
        <div class="reminder-strip">
          ${
            upcomingReminders.length
              ? upcomingReminders.map(renderReminder).join("")
              : emptyState("Yaklaşan hatırlatma yok", "Tarih ve saat seçerek yeni bir hatırlatma oluşturabilirsin.")
          }
        </div>
      </div>
    </section>
  `;
}

function metricCard(label, value, iconName) {
  return `
    <article class="metric-card">
      <div class="metric-icon">${icon(iconName)}</div>
      <strong>${value}</strong>
      <span>${escapeHTML(label)}</span>
    </article>
  `;
}

function renderTodayTask(task) {
  return `
    <article class="task-row ${task.completed ? "completed" : ""}">
      <button class="check-button" type="button" data-toggle-task="${task.id}" aria-label="Görevi tamamla">
        ${task.completed ? icon("check") : ""}
      </button>
      <div>
        <strong>${escapeHTML(task.title)}</strong>
        <span>${escapeHTML(task.description || "Açıklama yok")}</span>
      </div>
      ${priorityPill(task.priority)}
    </article>
  `;
}

function renderQuickLink(link) {
  return `
    <a class="quick-link-card" href="${escapeHTML(smartUrl(link.url))}" target="_blank" rel="noreferrer">
      <span class="quick-link-icon" style="--link-color: ${escapeHTML(link.color)}">${escapeHTML(link.icon || "L")}</span>
      <span>${escapeHTML(link.title)}</span>
      ${icon("external", 14)}
    </a>
  `;
}

function renderRecentNote(note) {
  return `
    <article class="note-mini">
      <div>
        <strong>${escapeHTML(note.title)}</strong>
        <span>${escapeHTML(note.category || "Kategori yok")} · ${formatRelativeDate(note.updatedAt)}</span>
      </div>
      <div class="markdown-preview"><p>${escapeHTML(createExcerpt(note.content))}</p></div>
    </article>
  `;
}

function createExcerpt(value = "") {
  return String(value)
    .replace(/[#*_`-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

function renderActiveProject(project) {
  return `
    <article class="project-mini">
      <div>
        <strong>${escapeHTML(project.name)}</strong>
        ${statusPill(project.status)}
      </div>
      ${progressBar(project.progress)}
    </article>
  `;
}

function renderReminder(reminder) {
  return `
    <article class="reminder-chip">
      <span>${formatDateTime(reminder.date)}</span>
      <strong>${escapeHTML(reminder.title)}</strong>
      <p>${escapeHTML(reminder.description || "Açıklama yok")}</p>
    </article>
  `;
}
