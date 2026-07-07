import { renderMobileNav, renderSidebar, renderTopbar } from "./components/layout.js";
import { actions, getState, subscribe } from "./data/store.js";
import { renderDashboard } from "./views/dashboard.js";
import { linkModal, renderLinks } from "./views/links.js";
import { noteModal, renderNotes } from "./views/notes.js";
import { projectModal, renderProjects } from "./views/projects.js";
import { getReminderPayload, reminderModal, renderReminders } from "./views/reminders.js";
import { renderSearch } from "./views/search.js";
import { renderSettings } from "./views/settings.js";
import { renderTasks, taskModal } from "./views/tasks.js";
import { parseTags, smartUrl } from "./utils/format.js";

const app = document.querySelector("#app");
const routes = new Set(["dashboard", "notes", "tasks", "projects", "links", "reminders", "search", "settings"]);

let currentRoute = getRoute();
let sidebarOpen = false;
let modalState = null;

const ui = {
  globalQuery: "",
  noteSearch: "",
  noteCategory: "all",
  taskSearch: "",
  taskStatus: "all",
  taskPriority: "all",
  projectSearch: "",
  projectStatus: "all",
  linkSearch: "",
  reminderSearch: "",
  reminderStatus: "all"
};

subscribe(render);
window.addEventListener("hashchange", () => {
  currentRoute = getRoute();
  sidebarOpen = false;
  render();
});

document.addEventListener("click", handleClick);
document.addEventListener("input", handleInput);
document.addEventListener("change", handleChange);
document.addEventListener("submit", handleSubmit);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalState) {
    modalState = null;
    render();
  }
});

render();
registerServiceWorker();

function render() {
  const state = getState();
  document.body.dataset.theme = state.settings.theme;
  document.body.dataset.compact = state.settings.compactMode ? "true" : "false";

  app.innerHTML = `
    <div class="app-shell ${sidebarOpen ? "sidebar-open" : ""}">
      ${renderSidebar(currentRoute, state)}
      <div class="sidebar-overlay" data-toggle-sidebar></div>
      <div class="main-shell">
        ${renderTopbar(currentRoute, state, ui.globalQuery)}
        <main class="content-shell">
          ${renderRoute(currentRoute, state)}
        </main>
      </div>
      ${renderMobileNav(currentRoute, state)}
      ${renderActiveModal(state)}
    </div>
  `;
}

function renderRoute(route, state) {
  switch (route) {
    case "notes":
      return renderNotes(state, ui);
    case "tasks":
      return renderTasks(state, ui);
    case "projects":
      return renderProjects(state, ui);
    case "links":
      return renderLinks(state, ui);
    case "reminders":
      return renderReminders(state, ui);
    case "search":
      return renderSearch(state, ui);
    case "settings":
      return renderSettings(state);
    default:
      return renderDashboard(state);
  }
}

function renderActiveModal(state) {
  if (!modalState) return "";
  const { type, id } = modalState;

  if (type === "note") return noteModal(state, state.notes.find((note) => note.id === id));
  if (type === "task") return taskModal(state, state.tasks.find((task) => task.id === id));
  if (type === "project") return projectModal(state.projects.find((project) => project.id === id));
  if (type === "link") return linkModal(state.quickLinks.find((link) => link.id === id));
  if (type === "reminder") return reminderModal(state.reminders.find((reminder) => reminder.id === id));
  return "";
}

function handleClick(event) {
  const toggleSidebar = event.target.closest("[data-toggle-sidebar]");
  if (toggleSidebar) {
    sidebarOpen = !sidebarOpen;
    render();
    return;
  }

  const themeButton = event.target.closest("[data-toggle-theme]");
  if (themeButton) {
    actions.toggleTheme();
    return;
  }

  const openModal = event.target.closest("[data-open-modal]");
  if (openModal) {
    modalState = { type: openModal.dataset.openModal };
    render();
    return;
  }

  const closeModal = event.target.closest("[data-close-modal]");
  if (closeModal && !event.target.closest("[data-modal-panel]")) {
    modalState = null;
    render();
    return;
  }

  const editButton = event.target.closest("[data-edit]");
  if (editButton) {
    modalState = { type: editButton.dataset.edit, id: editButton.dataset.id };
    render();
    return;
  }

  const deleteButton = event.target.closest("[data-delete]");
  if (deleteButton) {
    deleteRecord(deleteButton.dataset.delete, deleteButton.dataset.id);
    return;
  }

  const taskToggle = event.target.closest("[data-toggle-task]");
  if (taskToggle) {
    actions.toggleTask(taskToggle.dataset.toggleTask);
    return;
  }

  const reminderToggle = event.target.closest("[data-toggle-reminder]");
  if (reminderToggle) {
    actions.toggleReminder(reminderToggle.dataset.toggleReminder);
    return;
  }

  const resetDemo = event.target.closest("[data-reset-demo]");
  if (resetDemo && window.confirm("Demo veriler tekrar yüklensin mi? Mevcut local veriler değişir.")) {
    actions.resetDemoData();
    return;
  }

  const clearWorkspace = event.target.closest("[data-clear-workspace]");
  if (clearWorkspace && window.confirm("Tüm not, görev, proje, link ve hatırlatmalar silinsin mi?")) {
    actions.clearWorkspace();
  }
}

function handleInput(event) {
  const target = event.target;

  if (target.matches("[data-global-search]")) {
    ui.globalQuery = target.value;
    if (ui.globalQuery.trim() && currentRoute !== "search") {
      location.hash = "search";
      return;
    }
    render();
    restoreSearchFocus("[data-global-search]");
    return;
  }

  const searchKey = target.dataset.search;
  if (searchKey && searchKey in ui) {
    ui[searchKey] = target.value;
    render();
    restoreSearchFocus(`[data-search="${searchKey}"]`);
  }
}

function handleChange(event) {
  const target = event.target;
  const filterKey = target.dataset.filter;

  if (filterKey && filterKey in ui) {
    ui[filterKey] = target.value;
    render();
  }
}

function handleSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;

  event.preventDefault();
  const formData = new FormData(form);
  const type = form.dataset.form;
  const id = formData.get("id");

  if (type === "note") {
    const payload = {
      title: formData.get("title").trim(),
      content: formData.get("content").trim(),
      category: formData.get("category").trim(),
      tags: parseTags(formData.get("tags")),
      projectId: formData.get("projectId")
    };
    id ? actions.updateNote(id, payload) : actions.createNote(payload);
  }

  if (type === "task") {
    const payload = {
      title: formData.get("title").trim(),
      description: formData.get("description").trim(),
      priority: formData.get("priority"),
      completed: formData.get("completed") === "on",
      dueDate: formData.get("dueDate"),
      projectId: formData.get("projectId")
    };
    id ? actions.updateTask(id, payload) : actions.createTask(payload);
  }

  if (type === "project") {
    const payload = {
      name: formData.get("name").trim(),
      description: formData.get("description").trim(),
      status: formData.get("status"),
      progress: formData.get("progress")
    };
    id ? actions.updateProject(id, payload) : actions.createProject(payload);
  }

  if (type === "link") {
    const payload = {
      title: formData.get("title").trim(),
      url: smartUrl(formData.get("url")),
      icon: formData.get("icon").trim().slice(0, 2).toUpperCase(),
      color: formData.get("color")
    };
    id ? actions.updateQuickLink(id, payload) : actions.createQuickLink(payload);
  }

  if (type === "reminder") {
    const payload = getReminderPayload(formData);
    id ? actions.updateReminder(id, payload) : actions.createReminder(payload);
  }

  if (type === "settings") {
    actions.updateSettings({
      username: formData.get("username").trim(),
      workspaceName: formData.get("workspaceName").trim(),
      theme: formData.get("theme"),
      mobileBottomNav: formData.get("mobileBottomNav") === "on",
      compactMode: formData.get("compactMode") === "on"
    });
  }

  modalState = null;
  render();
}

function deleteRecord(type, id) {
  const labels = {
    note: "not",
    task: "görev",
    project: "proje",
    link: "link",
    reminder: "hatırlatma"
  };

  if (!window.confirm(`Bu ${labels[type]} silinsin mi?`)) return;

  if (type === "note") actions.deleteNote(id);
  if (type === "task") actions.deleteTask(id);
  if (type === "project") actions.deleteProject(id);
  if (type === "link") actions.deleteQuickLink(id);
  if (type === "reminder") actions.deleteReminder(id);
}

function getRoute() {
  const route = location.hash.replace("#", "") || "dashboard";
  return routes.has(route) ? route : "dashboard";
}

function restoreSearchFocus(selector) {
  requestAnimationFrame(() => {
    const input = document.querySelector(selector);
    if (!input) return;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Service worker kaydı başarısız.", error);
    });
  });
}
