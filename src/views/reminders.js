import { icon } from "../components/icons.js";
import { emptyState, modal, pageHeader, primaryButton, textInput, textareaInput, toolbar } from "../components/ui.js";
import {
  escapeHTML,
  formatDateTime,
  fromDateTimeLocal,
  matchesQuery,
  sortByDate,
  toDateTimeLocal
} from "../utils/format.js";

export function renderReminders(state, ui) {
  const filtered = sortByDate(state.reminders, "date", "asc").filter((reminder) => {
    const statusMatch =
      ui.reminderStatus === "all" ||
      (ui.reminderStatus === "open" && !reminder.completed) ||
      (ui.reminderStatus === "done" && reminder.completed);
    return statusMatch && matchesQuery(reminder, ui.reminderSearch, ["title", "description", "date"]);
  });

  return `
    ${pageHeader({
      eyebrow: "Takvim",
      title: "Hatırlatmalar",
      description: "Basit liste görünümüyle yaklaşan tarih ve saatleri takip et.",
      actions: primaryButton("Hatırlatma ekle", "reminder", "calendar")
    })}

    ${toolbar({
      searchValue: ui.reminderSearch,
      searchKey: "reminderSearch",
      placeholder: "Hatırlatmalarda ara",
      filters: `
        <label class="select-control">
          ${icon("filter")}
          <select data-filter="reminderStatus">
            <option value="all" ${ui.reminderStatus === "all" ? "selected" : ""}>Tüm durumlar</option>
            <option value="open" ${ui.reminderStatus === "open" ? "selected" : ""}>Yaklaşan</option>
            <option value="done" ${ui.reminderStatus === "done" ? "selected" : ""}>Tamamlandı</option>
          </select>
        </label>
      `
    })}

    <section class="reminder-list">
      ${
        filtered.length
          ? filtered.map(renderReminderItem).join("")
          : emptyState("Hatırlatma bulunamadı", "Yeni bir tarih ve saat seçerek hatırlatma oluşturabilirsin.")
      }
    </section>
  `;
}

export function reminderModal(reminder) {
  const isEdit = Boolean(reminder);

  return modal(
    isEdit ? "Hatırlatmayı düzenle" : "Hatırlatma ekle",
    `
      <input type="hidden" name="id" value="${escapeHTML(reminder?.id || "")}" />
      ${textInput({ label: "Başlık", name: "title", value: reminder?.title || "", required: true })}
      ${textInput({
        label: "Tarih ve saat",
        name: "date",
        type: "datetime-local",
        value: toDateTimeLocal(reminder?.date),
        required: true
      })}
      ${textareaInput({
        label: "Açıklama",
        name: "description",
        value: reminder?.description || "",
        placeholder: "Kısa hatırlatma notu",
        rows: 5
      })}
      ${
        isEdit
          ? `<label class="field inline-check full"><input type="checkbox" name="completed" ${
              reminder.completed ? "checked" : ""
            } /> <span>Tamamlandı olarak işaretle</span></label>`
          : ""
      }
    `,
    isEdit ? "Kaydet" : "Ekle",
    "reminder",
    isEdit ? "edit" : "create"
  );
}

export function getReminderPayload(formData) {
  return {
    title: formData.get("title").trim(),
    description: formData.get("description").trim(),
    date: fromDateTimeLocal(formData.get("date")),
    completed: formData.get("completed") === "on"
  };
}

function renderReminderItem(reminder) {
  return `
    <article class="reminder-item ${reminder.completed ? "completed" : ""}">
      <button class="check-button" type="button" data-toggle-reminder="${reminder.id}" aria-label="Hatırlatma durumu">
        ${reminder.completed ? icon("check") : ""}
      </button>
      <div>
        <span class="soft-label">${formatDateTime(reminder.date)}</span>
        <strong>${escapeHTML(reminder.title)}</strong>
        <p>${escapeHTML(reminder.description || "Açıklama yok")}</p>
      </div>
      <div class="card-actions">
        <button class="icon-button" type="button" data-edit="reminder" data-id="${reminder.id}" aria-label="Hatırlatmayı düzenle">
          ${icon("edit")}
        </button>
        <button class="icon-button danger" type="button" data-delete="reminder" data-id="${reminder.id}" aria-label="Hatırlatmayı sil">
          ${icon("trash")}
        </button>
      </div>
    </article>
  `;
}
