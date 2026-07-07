import { icon } from "../components/icons.js";
import { emptyState, modal, pageHeader, primaryButton, textInput, toolbar } from "../components/ui.js";
import { escapeHTML, matchesQuery, smartUrl } from "../utils/format.js";

export function renderLinks(state, ui) {
  const filtered = state.quickLinks.filter((link) => matchesQuery(link, ui.linkSearch, ["title", "url", "icon", "color"]));

  return `
    ${pageHeader({
      eyebrow: "Hızlı bağlantılar",
      title: "Kısa yollar",
      description: "Sık kullandığın araçlara tek dokunuşla ulaş.",
      actions: primaryButton("Link ekle", "link", "link")
    })}

    ${toolbar({
      searchValue: ui.linkSearch,
      searchKey: "linkSearch",
      placeholder: "Linklerde ara"
    })}

    <section class="card-grid link-grid">
      ${
        filtered.length
          ? filtered.map(renderLinkCard).join("")
          : emptyState("Link bulunamadı", "Yeni bir hızlı bağlantı ekleyebilirsin.")
      }
    </section>
  `;
}

export function linkModal(link) {
  const isEdit = Boolean(link);

  return modal(
    isEdit ? "Linki düzenle" : "Link ekle",
    `
      <input type="hidden" name="id" value="${escapeHTML(link?.id || "")}" />
      ${textInput({ label: "Link adı", name: "title", value: link?.title || "", required: true })}
      ${textInput({ label: "URL", name: "url", type: "url", value: link?.url || "", placeholder: "https://", required: true })}
      ${textInput({ label: "İkon", name: "icon", value: link?.icon || "", placeholder: "N, G, A", required: true })}
      ${textInput({ label: "Renk", name: "color", type: "color", value: link?.color || "#82d4bb", required: true })}
    `,
    isEdit ? "Kaydet" : "Ekle",
    "link",
    isEdit ? "edit" : "create"
  );
}

function renderLinkCard(link) {
  return `
    <article class="link-card">
      <a href="${escapeHTML(smartUrl(link.url))}" target="_blank" rel="noreferrer">
        <span class="quick-link-icon large" style="--link-color: ${escapeHTML(link.color)}">${escapeHTML(link.icon || "L")}</span>
        <div>
          <strong>${escapeHTML(link.title)}</strong>
          <span>${escapeHTML(link.url)}</span>
        </div>
        ${icon("external")}
      </a>
      <footer class="card-footer">
        <span>${escapeHTML(link.color)}</span>
        <div class="card-actions">
          <button class="icon-button" type="button" data-edit="link" data-id="${link.id}" aria-label="Linki düzenle">
            ${icon("edit")}
          </button>
          <button class="icon-button danger" type="button" data-delete="link" data-id="${link.id}" aria-label="Linki sil">
            ${icon("trash")}
          </button>
        </div>
      </footer>
    </article>
  `;
}
