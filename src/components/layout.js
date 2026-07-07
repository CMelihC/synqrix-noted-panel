import { icon } from "./icons.js";
import { escapeHTML } from "../utils/format.js";

export const navItems = [
  { id: "dashboard", label: "Ana Sayfa", icon: "home" },
  { id: "notes", label: "Notlar", icon: "note" },
  { id: "tasks", label: "Görevler", icon: "check" },
  { id: "projects", label: "Projeler", icon: "project" },
  { id: "links", label: "Hızlı Linkler", icon: "link" },
  { id: "reminders", label: "Takvim", icon: "calendar" },
  { id: "search", label: "Arama", icon: "search" },
  { id: "settings", label: "Ayarlar", icon: "settings" }
];

export const mobileNavItems = ["dashboard", "notes", "tasks", "projects", "settings"];

export function renderSidebar(route, state) {
  const initials = getInitials(state.settings.username);

  return `
    <aside class="sidebar" data-sidebar>
      <div class="brand">
        <div class="brand-mark">S</div>
        <div>
          <strong>Synqrix</strong>
          <span>Noted Panel</span>
        </div>
      </div>

      <nav class="side-nav" aria-label="Ana navigasyon">
        ${navItems
          .map(
            (item) => `
              <a class="side-link ${route === item.id ? "active" : ""}" href="#${item.id}" data-nav-link>
                ${icon(item.icon)}
                <span>${item.label}</span>
              </a>
            `
          )
          .join("")}
      </nav>

      <div class="sidebar-profile">
        <div class="avatar">${initials}</div>
        <div>
          <strong>${escapeHTML(state.settings.username)}</strong>
          <span>${escapeHTML(state.settings.workspaceName)}</span>
        </div>
      </div>
    </aside>
  `;
}

export function renderTopbar(route, state, globalQuery) {
  const current = navItems.find((item) => item.id === route) || navItems[0];

  return `
    <header class="topbar">
      <button class="icon-button menu-button" type="button" data-toggle-sidebar aria-label="Menüyü aç">
        ${icon("menu", 20)}
      </button>

      <div class="topbar-title">
        ${icon(current.icon)}
        <span>${current.label}</span>
      </div>

      <label class="global-search" aria-label="Global arama">
        ${icon("search")}
        <input
          type="search"
          placeholder="Not, görev, proje veya link ara"
          value="${escapeHTML(globalQuery)}"
          data-global-search
        />
      </label>

      <button class="ghost-button topbar-theme" type="button" data-toggle-theme>
        ${icon(state.settings.theme === "dark" ? "moon" : "sun")}
        <span>${state.settings.theme === "dark" ? "Dark" : "Light"}</span>
      </button>
    </header>
  `;
}

export function renderMobileNav(route, state) {
  if (!state.settings.mobileBottomNav) return "";
  const items = navItems.filter((item) => mobileNavItems.includes(item.id));

  return `
    <nav class="mobile-nav" aria-label="Mobil navigasyon">
      ${items
        .map(
          (item) => `
            <a class="mobile-nav-link ${route === item.id ? "active" : ""}" href="#${item.id}">
              ${icon(item.icon, 20)}
              <span>${item.label}</span>
            </a>
          `
        )
        .join("")}
    </nav>
  `;
}

function getInitials(name) {
  return String(name || "S")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
