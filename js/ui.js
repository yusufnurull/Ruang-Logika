/**
 * RUANG LOGIKA — Komponen UI Bersama (js/ui.js)
 * Modal formulir, unduh berkas, dan format tanggal berbahasa Indonesia.
 * Pengembang: Yusuf Nurul Huda
 */

import { escapeHtml } from "./store.js";

export function formatDateTime(iso, withYear = true) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), hour: "2-digit", minute: "2-digit"
  });
}

export function formatDuration(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export function downloadFile(filename, content, mime = "application/json") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 500);
}

export function pickJsonFile() {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(JSON.parse(String(reader.result)));
        } catch (e) {
          reject(new Error("Berkas JSON tidak dapat dibaca."));
        }
      };
      reader.onerror = () => reject(new Error("Berkas tidak dapat dibuka."));
      reader.readAsText(file);
    };
    input.click();
  });
}

export function toCsv(rows) {
  return rows.map(row => row.map(cell => {
    const v = cell === null || cell === undefined ? "" : String(cell);
    return /[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(";")).join("\r\n");
}

/**
 * Modal serbaguna bergaya Ruang Logika.
 * @param {{title:string, icon?:string, message?:string, bodyHtml?:string, fields?:Array, confirmText?:string,
 *          cancelText?:string|null, danger?:boolean, wide?:boolean, validate?:(values)=>string|null}} opts
 * @returns {Promise<object|null>} nilai field (atau {} jika tanpa field) saat dikonfirmasi; null saat dibatalkan
 */
export function openModal(opts) {
  const {
    title, icon = "info", message = "", bodyHtml = "", fields = [], confirmText = "Simpan",
    cancelText = "Batal", danger = false, wide = false, validate = null
  } = opts;

  return new Promise(resolve => {
    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 z-[60] bg-primary/70 backdrop-blur-sm flex items-center justify-center p-4";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    const fieldHtml = fields.map(f => {
      const id = `rl-modal-${f.name}`;
      const req = f.required ? "required" : "";
      let control;
      if (f.type === "select") {
        control = `<select id="${id}" name="${f.name}" class="w-full px-3 py-2 bg-surface-container-low rounded-lg text-on-surface text-sm border border-outline-variant/50">
          ${(f.options || []).map(o => `<option value="${escapeHtml(o.value)}" ${String(o.value) === String(f.value) ? "selected" : ""}>${escapeHtml(o.label)}</option>`).join("")}
        </select>`;
      } else if (f.type === "textarea") {
        control = `<textarea id="${id}" name="${f.name}" rows="${f.rows || 3}" ${req} placeholder="${escapeHtml(f.placeholder || "")}" class="w-full px-3 py-2 bg-surface-container-low rounded-lg text-on-surface text-sm border border-outline-variant/50">${escapeHtml(f.value || "")}</textarea>`;
      } else {
        control = `<input id="${id}" name="${f.name}" type="${f.type || "text"}" ${req} value="${escapeHtml(f.value || "")}" placeholder="${escapeHtml(f.placeholder || "")}" class="w-full px-3 py-2 bg-surface-container-low rounded-lg text-on-surface text-sm border border-outline-variant/50"/>`;
      }
      return `<label class="flex flex-col gap-1 text-left">
        <span class="font-body-sm text-xs font-bold text-on-surface">${escapeHtml(f.label)}</span>
        ${control}
        ${f.hint ? `<span class="font-label-md text-[10px] text-on-surface-variant">${escapeHtml(f.hint)}</span>` : ""}
      </label>`;
    }).join("");

    overlay.innerHTML = `
      <form class="w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[90vh] overflow-y-auto bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/40 p-6 flex flex-col gap-4 toast-animate-in" novalidate>
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl ${danger ? "bg-error text-on-error" : "bg-secondary text-on-secondary"} flex items-center justify-center shrink-0 shadow-sm">
            <span class="material-symbols-outlined text-2xl">${escapeHtml(icon)}</span>
          </div>
          <h3 class="font-headline-md text-base sm:text-lg font-bold text-primary leading-snug">${escapeHtml(title)}</h3>
        </div>
        ${message ? `<p class="font-body-sm text-xs sm:text-sm text-on-surface-variant leading-relaxed">${escapeHtml(message)}</p>` : ""}
        ${bodyHtml}
        ${fields.length ? `<div class="flex flex-col gap-3">${fieldHtml}</div>` : ""}
        <p data-modal-error class="hidden font-label-md text-[11px] text-error bg-error-container/50 px-3 py-2 rounded-lg"></p>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          ${cancelText ? `<button type="button" data-modal-cancel class="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-headline-md text-xs sm:text-sm font-semibold hover:bg-surface-container-highest transition cursor-pointer">${escapeHtml(cancelText)}</button>` : ""}
          <button type="submit" class="px-5 py-2.5 rounded-xl ${danger ? "bg-error text-on-error hover:bg-error/90" : "bg-secondary text-on-secondary hover:bg-secondary/90"} font-headline-md text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer">${escapeHtml(confirmText)}</button>
        </div>
      </form>
    `;

    const form = overlay.querySelector("form");
    const errorEl = overlay.querySelector("[data-modal-error]");

    function close(value) {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      resolve(value);
    }
    function onKey(e) {
      if (e.key === "Escape") close(null);
    }

    form.addEventListener("submit", e => {
      e.preventDefault();
      const values = {};
      fields.forEach(f => {
        const el = form.querySelector(`[name="${f.name}"]`);
        values[f.name] = el ? el.value : "";
      });
      const missing = fields.find(f => f.required && !String(values[f.name] || "").trim());
      const problem = missing ? `Kolom "${missing.label}" wajib diisi.` : (validate ? validate(values) : null);
      if (problem) {
        errorEl.textContent = problem;
        errorEl.classList.remove("hidden");
        return;
      }
      close(values);
    });
    const cancelBtn = overlay.querySelector("[data-modal-cancel]");
    if (cancelBtn) cancelBtn.addEventListener("click", () => close(null));
    overlay.addEventListener("click", e => {
      if (e.target === overlay) close(null);
    });
    document.addEventListener("keydown", onKey);

    document.body.appendChild(overlay);
    const first = form.querySelector("input, select, textarea, button[type=submit]");
    if (first) setTimeout(() => first.focus(), 30);
  });
}
