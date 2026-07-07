export function escapeHTML(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function formatDate(value) {
  if (!value) return "Tarih yok";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return "Tarih yok";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatRelativeDate(value) {
  if (!value) return "Tarih yok";
  const date = new Date(value);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (sameDay(date, today)) return "Bugün";
  if (sameDay(date, tomorrow)) return "Yarın";
  return formatDate(value);
}

export function sameDay(first, second) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

export function isToday(value) {
  if (!value) return false;
  return sameDay(new Date(value), new Date());
}

export function parseTags(value = "") {
  return String(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function tagsToInput(tags = []) {
  return tags.join(", ");
}

export function smartUrl(value = "") {
  const url = String(value).trim();
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

export function sortByDate(collection, key, direction = "desc") {
  return [...collection].sort((a, b) => {
    const left = new Date(a[key] || 0).getTime();
    const right = new Date(b[key] || 0).getTime();
    return direction === "asc" ? left - right : right - left;
  });
}

export function matchesQuery(item, query, keys) {
  const needle = query.trim().toLocaleLowerCase("tr-TR");
  if (!needle) return true;
  return keys.some((key) => String(item[key] || "").toLocaleLowerCase("tr-TR").includes(needle));
}

export function projectOptions(projects, selected = "") {
  return [
    { value: "", label: "Proje yok" },
    ...projects.map((project) => ({ value: project.id, label: project.name }))
  ].map((option) => ({ ...option, selected: option.value === selected }));
}

export function getProjectName(projects, projectId) {
  return projects.find((project) => project.id === projectId)?.name || "Bağımsız";
}

export function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

export function fromDateTimeLocal(value) {
  if (!value) return "";
  return new Date(value).toISOString();
}

export function renderMarkdown(value = "") {
  const lines = escapeHTML(value).split(/\r?\n/);

  return lines
    .map((line) => {
      const withInline = line
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");

      if (withInline.startsWith("# ")) return `<h4>${withInline.slice(2)}</h4>`;
      if (withInline.startsWith("- ")) return `<p class="markdown-list">${withInline.slice(2)}</p>`;
      if (!withInline.trim()) return "<br />";
      return `<p>${withInline}</p>`;
    })
    .join("");
}

export function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}
