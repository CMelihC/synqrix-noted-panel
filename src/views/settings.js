import { icon } from "../components/icons.js";
import { pageHeader, textInput } from "../components/ui.js";
import { escapeHTML } from "../utils/format.js";

export function renderSettings(state) {
  const settings = state.settings;

  return `
    ${pageHeader({
      eyebrow: "Ayarlar",
      title: "Panel tercihlerim",
      description: "Tema, profil ve mobil davranışları kişiselleştir."
    })}

    <section class="settings-layout">
      <form class="panel settings-form" data-form="settings">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Profil</p>
            <h2>Çalışma alanı</h2>
          </div>
        </div>
        <div class="form-grid inline-form">
          ${textInput({ label: "Kullanıcı adı", name: "username", value: settings.username, required: true })}
          ${textInput({ label: "Profil alanı", name: "workspaceName", value: settings.workspaceName, required: true })}
          <label class="field">
            <span>Tema</span>
            <select name="theme">
              <option value="dark" ${settings.theme === "dark" ? "selected" : ""}>Dark</option>
              <option value="light" ${settings.theme === "light" ? "selected" : ""}>Light</option>
            </select>
          </label>
          <label class="field inline-check">
            <input type="checkbox" name="mobileBottomNav" ${settings.mobileBottomNav ? "checked" : ""} />
            <span>Mobil alt navigasyon</span>
          </label>
          <label class="field inline-check">
            <input type="checkbox" name="compactMode" ${settings.compactMode ? "checked" : ""} />
            <span>Kompakt görünüm</span>
          </label>
        </div>
        <footer class="settings-actions">
          <button class="primary-button" type="submit">
            ${icon("check")}
            <span>Ayarları kaydet</span>
          </button>
        </footer>
      </form>

      <aside class="panel">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Veri</p>
            <h2>Local çalışma</h2>
          </div>
        </div>
        <p class="settings-copy">
          Veriler tarayıcı localStorage alanında saklanır. Veri katmanı ayrı tutulduğu için aynı modeller daha sonra Supabase, Firebase veya özel API'ye bağlanabilir.
        </p>
        <div class="settings-actions vertical">
          <button class="ghost-button" type="button" data-reset-demo>
            ${icon("note")}
            <span>Demo veriyi yükle</span>
          </button>
          <button class="ghost-button danger" type="button" data-clear-workspace>
            ${icon("trash")}
            <span>Çalışma alanını temizle</span>
          </button>
        </div>
      </aside>
    </section>

    <section class="panel pwa-panel">
      <div>
        <p class="eyebrow">PWA</p>
        <h2>Ana ekrana eklenebilir</h2>
        <p>Manifest, tema rengi, ikonlar ve service worker hazır. Local server üzerinden açıldığında offline önbellek etkinleşir.</p>
      </div>
      <span class="pwa-badge">${escapeHTML(settings.theme)} tema</span>
    </section>
  `;
}
