import { icon } from "../components/icons.js";
import {
  emptyState,
  modal,
  pageHeader,
  primaryButton,
  selectFilter,
  selectInput,
  textInput,
  textareaInput,
  toolbar
} from "../components/ui.js";
import {
  escapeHTML,
  formatRelativeDate,
  matchesQuery,
  projectOptions,
  renderMarkdown,
  sortByDate,
  tagsToInput
} from "../utils/format.js";

export function renderNotes(state, ui) {
  const categories = ["all", ...new Set(state.notes.map((note) => note.category).filter(Boolean))];
  const filtered = sortByDate(state.notes, "updatedAt").filter((note) => {
    const matchesCategory = ui.noteCategory === "all" || note.category === ui.noteCategory;
    const matches = matchesQuery(
      { ...note, tags: note.tags.join(", ") },
      ui.noteSearch,
      ["title", "content", "category", "tags"]
    );
    return matchesCategory && matches;
  });

  return `
    ${pageHeader({
      eyebrow: "Notlar",
      title: "Bilgi alanı",
      description: "Kategoriler, etiketler ve proje bağlantılarıyla düzenli bir not sistemi.",
      actions: primaryButton("Not oluştur", "note")
    })}

    ${toolbar({
      searchValue: ui.noteSearch,
      searchKey: "noteSearch",
      placeholder: "Notlarda ara",
      filters: selectFilter(
        "noteCategory",
        ui.noteCategory,
        categories.map((category) => ({ value: category, label: category === "all" ? "Tüm kategoriler" : category }))
      )
    })}

    <section class="card-grid notes-grid">
      ${
        filtered.length
          ? filtered.map((note) => renderNoteCard(note)).join("")
          : emptyState("Not bulunamadı", "Arama veya filtreyi temizleyebilir ya da yeni bir not oluşturabilirsin.")
      }
    </section>
  `;
}

export function noteModal(state, note) {
  const isEdit = Boolean(note);
  const projectSelect = projectOptions(state.projects, note?.projectId || "");

  return modal(
    isEdit ? "Notu düzenle" : "Not oluştur",
    `
      <input type="hidden" name="id" value="${escapeHTML(note?.id || "")}" />
      ${textInput({ label: "Başlık", name: "title", value: note?.title || "", required: true })}
      ${textInput({ label: "Kategori", name: "category", value: note?.category || "", placeholder: "Örn. Ürün" })}
      ${textInput({
        label: "Etiketler",
        name: "tags",
        value: tagsToInput(note?.tags || []),
        placeholder: "dashboard, fikir, toplantı"
      })}
      ${selectInput({ label: "Bağlı proje", name: "projectId", value: note?.projectId || "", options: projectSelect })}
      ${textareaInput({
        label: "İçerik",
        name: "content",
        value: note?.content || "",
        placeholder: "# Başlık, **kalın**, *italik*, `kod` ve - liste desteklenir",
        rows: 9,
        required: true
      })}
    `,
    isEdit ? "Kaydet" : "Oluştur",
    "note",
    isEdit ? "edit" : "create"
  );
}

function renderNoteCard(note) {
  return `
    <article class="note-card">
      <header class="card-header">
        <div>
          <span class="soft-label">${escapeHTML(note.category || "Kategori yok")}</span>
          <h2>${escapeHTML(note.title)}</h2>
        </div>
        <div class="card-actions">
          <button class="icon-button" type="button" data-edit="note" data-id="${note.id}" aria-label="Notu düzenle">
            ${icon("edit")}
          </button>
          <button class="icon-button danger" type="button" data-delete="note" data-id="${note.id}" aria-label="Notu sil">
            ${icon("trash")}
          </button>
        </div>
      </header>
      <div class="markdown-preview note-content">${renderMarkdown(note.content)}</div>
      <footer class="card-footer">
        <div class="tag-list">
          ${note.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}
        </div>
        <span>${formatRelativeDate(note.updatedAt)}</span>
      </footer>
    </article>
  `;
}
