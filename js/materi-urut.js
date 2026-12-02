/**
 * RUANG LOGIKA — Urutan Bab Materi (js/materi-urut.js)
 * Bab berikutnya baru terbuka setelah bab sebelumnya ditandai "Selesai Dibaca".
 * Bab yang terkunci hanya menampilkan kartu kecil berisi petunjuk langkah berikutnya.
 * Pengembang: Yusuf Nurul Huda
 */

import { BAB_LIST, isBabComplete } from "./progress.js";
import { getProgress } from "./store.js";

const NAMES = {
  bab1: "Pengantar Struktur Data",
  bab2: "Konsep Stack (LIFO)",
  bab3: "Konsep Queue (FIFO)",
  bab4: "Tabel Perbandingan",
  bab5: "Kesimpulan & Praktik"
};

let lockedBefore = null;

function lockState() {
  const p = getProgress();
  return BAB_LIST.map((bab, i) => {
    const pending = BAB_LIST.slice(0, i).find(b => !isBabComplete(p, b.id));
    return { bab, index: i, locked: Boolean(pending), waitFor: pending || null };
  });
}

function noteHtml(item, dark) {
  const no = item.index + 1;
  const prevNo = BAB_LIST.indexOf(item.waitFor) + 1;
  const title = dark ? "text-white" : "text-primary";
  const muted = dark ? "text-white/70" : "text-on-surface-variant";
  const iconBox = dark ? "bg-white/10 text-white/80" : "bg-surface-container-high text-on-surface-variant";
  return `
    <div class="rl-lock-note flex flex-col sm:flex-row sm:items-center gap-4">
      <span class="w-12 h-12 rounded-xl ${iconBox} flex items-center justify-center shrink-0">
        <span class="material-symbols-outlined">lock</span>
      </span>
      <div class="flex flex-col gap-1 flex-1">
        <span class="font-label-md text-[11px] uppercase tracking-wider font-bold ${muted}">Bab ${no} • Terkunci</span>
        <h2 class="font-headline-lg text-lg font-bold ${title}">${NAMES[item.bab.id] || item.bab.label}</h2>
        <p class="font-body-sm text-sm ${muted}">Selesaikan <b>Bab ${prevNo}</b> dulu${item.waitFor.id === "bab1" ? " dengan menjawab semua cek pemahaman" : ""}, lalu klik <b>Tandai Bab Selesai</b>.</p>
      </div>
      <a href="#${item.waitFor.anchor}" class="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg ${dark ? "bg-tertiary-fixed-dim text-on-tertiary-fixed" : "bg-primary text-on-primary"} font-headline-md text-xs font-bold shrink-0">
        <span class="material-symbols-outlined text-base">arrow_upward</span>Ke Bab ${prevNo}
      </a>
    </div>`;
}

function apply() {
  const states = lockState();
  const chip = document.getElementById("materi-read-chip");
  if (chip) {
    const p = getProgress();
    chip.textContent = `${BAB_LIST.filter(b => isBabComplete(p, b.id)).length}/${BAB_LIST.length} Bab selesai`;
  }
  const tocText = document.getElementById("materi-toc-progress-text");
  const tocRoot = (tocText && tocText.closest(".bg-surface-container-lowest")) || document;
  states.forEach(item => {
    const section = document.getElementById(item.bab.anchor);
    if (!section) return;
    const dark = section.classList.contains("bg-primary-container");
    section.classList.toggle("rl-bab-locked", item.locked);
    let note = section.querySelector(":scope > .rl-lock-note");
    if (item.locked) {
      if (note) note.remove();
      section.insertAdjacentHTML("afterbegin", noteHtml(item, dark));
    } else if (note) {
      note.remove();
    }
    // Ikon gembok di daftar isi
    const link = tocRoot.querySelector(`a[href="#${item.bab.anchor}"]`);
    if (link) {
      let icon = link.querySelector("[data-toc-bablock]");
      if (item.locked && !icon) {
        link.insertAdjacentHTML("beforeend", `<span data-toc-bablock class="material-symbols-outlined text-sm text-outline ml-auto">lock</span>`);
      } else if (!item.locked && icon) {
        icon.remove();
      }
      link.classList.toggle("opacity-60", item.locked);
    }
  });

  // Bab yang baru saja terbuka: beri tahu dan arahkan ke sana
  if (lockedBefore) {
    const opened = states.find(item => !item.locked && lockedBefore[item.bab.id]);
    if (opened) {
      if (window.showAppToast) window.showAppToast(`Bab ${opened.index + 1} terbuka! Lanjutkan membaca.`, "success", "lock_open");
      const target = document.getElementById(opened.bab.anchor);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 700);
    }
  }
  lockedBefore = Object.fromEntries(states.map(item => [item.bab.id, item.locked]));
}

function init() {
  apply();
  window.addEventListener("rl:progress", apply);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
