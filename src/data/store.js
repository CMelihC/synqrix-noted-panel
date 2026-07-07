import { createDemoState } from "./demoData.js";

const STORAGE_KEY = "synqrix-noted-panel-state-v1";
const listeners = new Set();

let state = loadState();

export function getState() {
  return clone(state);
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const actions = {
  createNote(payload) {
    upsert("notes", {
      id: createId("note"),
      title: payload.title,
      content: payload.content,
      category: payload.category,
      tags: payload.tags,
      projectId: payload.projectId || "",
      createdAt: now(),
      updatedAt: now()
    });
  },

  updateNote(id, payload) {
    patchItem("notes", id, {
      title: payload.title,
      content: payload.content,
      category: payload.category,
      tags: payload.tags,
      projectId: payload.projectId || "",
      updatedAt: now()
    });
  },

  deleteNote(id) {
    deleteItem("notes", id);
  },

  createTask(payload) {
    upsert("tasks", {
      id: createId("task"),
      title: payload.title,
      description: payload.description,
      priority: payload.priority,
      completed: false,
      dueDate: payload.dueDate,
      projectId: payload.projectId || "",
      createdAt: now()
    });
  },

  updateTask(id, payload) {
    patchItem("tasks", id, {
      title: payload.title,
      description: payload.description,
      priority: payload.priority,
      completed: Boolean(payload.completed),
      dueDate: payload.dueDate,
      projectId: payload.projectId || ""
    });
  },

  toggleTask(id) {
    transformItem("tasks", id, (task) => ({ ...task, completed: !task.completed }));
  },

  deleteTask(id) {
    deleteItem("tasks", id);
  },

  createProject(payload) {
    upsert("projects", {
      id: createId("project"),
      name: payload.name,
      description: payload.description,
      status: payload.status,
      progress: Number(payload.progress) || 0,
      createdAt: now()
    });
  },

  updateProject(id, payload) {
    patchItem("projects", id, {
      name: payload.name,
      description: payload.description,
      status: payload.status,
      progress: Number(payload.progress) || 0
    });
  },

  deleteProject(id) {
    update((draft) => ({
      ...draft,
      projects: draft.projects.filter((project) => project.id !== id),
      notes: draft.notes.map((note) => (note.projectId === id ? { ...note, projectId: "" } : note)),
      tasks: draft.tasks.map((task) => (task.projectId === id ? { ...task, projectId: "" } : task))
    }));
  },

  createQuickLink(payload) {
    upsert("quickLinks", {
      id: createId("link"),
      title: payload.title,
      url: payload.url,
      icon: payload.icon,
      color: payload.color
    });
  },

  updateQuickLink(id, payload) {
    patchItem("quickLinks", id, {
      title: payload.title,
      url: payload.url,
      icon: payload.icon,
      color: payload.color
    });
  },

  deleteQuickLink(id) {
    deleteItem("quickLinks", id);
  },

  createReminder(payload) {
    upsert("reminders", {
      id: createId("reminder"),
      title: payload.title,
      description: payload.description,
      date: payload.date,
      completed: false
    });
  },

  updateReminder(id, payload) {
    patchItem("reminders", id, {
      title: payload.title,
      description: payload.description,
      date: payload.date,
      completed: Boolean(payload.completed)
    });
  },

  toggleReminder(id) {
    transformItem("reminders", id, (reminder) => ({ ...reminder, completed: !reminder.completed }));
  },

  deleteReminder(id) {
    deleteItem("reminders", id);
  },

  updateSettings(payload) {
    update((draft) => ({
      ...draft,
      settings: {
        ...draft.settings,
        username: payload.username,
        workspaceName: payload.workspaceName,
        theme: payload.theme,
        mobileBottomNav: Boolean(payload.mobileBottomNav),
        compactMode: Boolean(payload.compactMode)
      }
    }));
  },

  toggleTheme() {
    update((draft) => ({
      ...draft,
      settings: {
        ...draft.settings,
        theme: draft.settings.theme === "dark" ? "light" : "dark"
      }
    }));
  },

  resetDemoData() {
    update(() => createDemoState());
  },

  clearWorkspace() {
    update((draft) => ({
      notes: [],
      tasks: [],
      projects: [],
      quickLinks: [],
      reminders: [],
      settings: draft.settings
    }));
  }
};

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createDemoState();
    return normalize(JSON.parse(stored));
  } catch (error) {
    console.warn("State okunamadı, demo veri yüklendi.", error);
    return createDemoState();
  }
}

function normalize(value) {
  const fallback = createDemoState();
  return {
    notes: Array.isArray(value.notes) ? value.notes : fallback.notes,
    tasks: Array.isArray(value.tasks) ? value.tasks : fallback.tasks,
    projects: Array.isArray(value.projects) ? value.projects : fallback.projects,
    quickLinks: Array.isArray(value.quickLinks) ? value.quickLinks : fallback.quickLinks,
    reminders: Array.isArray(value.reminders) ? value.reminders : fallback.reminders,
    settings: {
      ...fallback.settings,
      ...(value.settings || {})
    }
  };
}

function upsert(collection, item) {
  update((draft) => ({
    ...draft,
    [collection]: [item, ...draft[collection]]
  }));
}

function patchItem(collection, id, payload) {
  transformItem(collection, id, (item) => ({ ...item, ...payload }));
}

function transformItem(collection, id, transform) {
  update((draft) => ({
    ...draft,
    [collection]: draft[collection].map((item) => (item.id === id ? transform(item) : item))
  }));
}

function deleteItem(collection, id) {
  update((draft) => ({
    ...draft,
    [collection]: draft[collection].filter((item) => item.id !== id)
  }));
}

function update(transform) {
  state = transform(state);
  persist();
  listeners.forEach((listener) => listener(getState()));
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function now() {
  return new Date().toISOString();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
