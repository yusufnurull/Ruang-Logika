/**
 * RUANG LOGIKA — Beranda Dinamis (js/beranda.js)
 * Target XP pekan ini, streak belajar, dan 4 kartu modul dari progres nyata.
 * Pengembang: Yusuf Nurul Huda
 */

import { computeState, nextStep } from "./progress.js";
import { escapeHtml, learningHref } from "./store.js";

const WEEKLY_TARGET = 1000;

const MODULE_META = {
  1: {
    code: "Modul 01", icon: "psychology", iconBox: "bg-secondary/10 text-secondary",
    title: "Konsep Algoritma &amp; Berpikir Komputasional",
    desc: "Pondasi dekomposisi masalah, pengenalan pola berulang, abstraksi fakta, serta perancangan diagram alir terstruktur.",
    reviewLink: "materi.html#bk-pilar"
  },
  2: {
    code: "Modul 02", icon: "layers", iconBox: "bg-tertiary-fixed/20 text-on-tertiary-container",
    title: "Struktur Data Linear: Stack (LIFO) &amp; Aplikasi",
    desc: "Prinsip tumpukan Last In First Out, mekanisme Push &amp; Pop memory, fungsi Peek, serta simulasi fitur Undo-Redo aplikasi.",
    reviewLink: "materi.html#stack-konsep"
  },
  3: {
    code: "Modul 03", icon: "queue", iconBox: "bg-primary-container/10 text-primary",
    title: "Struktur Data Linear: Queue (FIFO) &amp; Antrean",
    desc: "Konsep First In First Out, operasi Enqueue &amp; Dequeue, buffering pemutar media video, hingga antrean printer sekolah.",
    reviewLink: "materi.html#queue-konsep"
  },
  4: {
    code: "Modul 04", icon: "account_tree", iconBox: "bg-surface-container text-on-surface-variant",
    title: "Tree &amp; Graph: Struktur Hierarki &amp; Jejaring",
    desc: "Hierarki folder komputer (Root, Node, Leaf) dan simulasi graf rute tercepat pengiriman paket pada peta digital.",
    reviewLink: "materi.html#pengayaan"
  }
};

function footer(m, ctaHtml, barHtml, leftText, rightText, rightClass = "text-secondary font-bold") {
  return `
    <div class="pt-3 mt-3 border-t border-outline-variant/30 flex flex-col gap-2">
      <div class="flex items-center justify-between font-label-md text-xs">
        <span class="text-on-surface-variant font-medium">${leftText}</span>
        <span class="${rightClass}">${rightText}</span>
      </div>
      ${barHtml}
      ${ctaHtml}
    </div>`;
}

function header(meta, badgeHtml) {
  return `
    <div class="flex items-center justify-between">
      ${badgeHtml}
      <span class="font-label-md text-xs text-on-surface-variant font-mono">${meta.code}</span>
    </div>
    <div class="w-10 h-10 rounded-xl ${meta.iconBox} flex items-center justify-center mb-1">
      <span class="material-symbols-outlined text-xl">${meta.icon}</span>
    </div>`;
}

function renderModuleCard(mod, isFocus) {
  const meta = MODULE_META[mod.id];
  const nextTopic = mod.topics.find(t => !t.done);
  const nextIndex = nextTopic ? mod.topics.indexOf(nextTopic) + 1 : mod.total;
  const nextLink = nextTopic ? nextTopic.link : meta.reviewLink;

  // 1. TERKUNCI
  if (mod.locked) {
    return `
      <div class="bg-surface-container-lowest/70 rounded-xl p-4 shadow-sm flex flex-col justify-between opacity-85 border border-outline-variant/30">
        <div class="flex flex-col gap-2.5">
          ${header({ ...meta, iconBox: "bg-surface-container text-on-surface-variant" }, `
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">lock</span>
              <span>Terkunci</span>
            </span>`)}
          <h3 class="font-headline-md text-base font-bold text-on-surface leading-snug">${meta.title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${meta.desc}</p>
        </div>
        <div class="pt-3 mt-3 border-t border-outline-variant/30 flex flex-col gap-2">
          <div class="flex items-center justify-between font-label-md text-xs text-on-surface-variant">
            <span>Syarat: Selesaikan Modul 2 &amp; 3</span>
            <span class="material-symbols-outlined text-sm">lock</span>
          </div>
          <button class="mt-1 w-full py-1.5 bg-surface-container text-on-surface-variant/50 rounded-lg font-headline-md text-xs font-semibold text-center cursor-not-allowed" disabled>
            Belum Terbuka
          </button>
        </div>
      </div>`;
  }

  // 2. SELESAI 100%
  if (mod.complete) {
    return `
      <div class="bg-surface-container-lowest rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-outline-variant/30">
        <div class="flex flex-col gap-2.5">
          ${header(meta, `
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">check_circle</span>
              <span>Selesai 100%</span>
            </span>`)}
          <h3 class="font-headline-md text-base font-bold text-primary leading-snug group-hover:text-secondary transition-colors">${meta.title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${meta.desc}</p>
        </div>
        ${footer(meta,
          `<a class="mt-1 w-full py-1.5 bg-surface-container text-primary hover:bg-surface-container-high rounded-lg font-headline-md text-xs font-semibold text-center transition" href="${meta.reviewLink}">Tinjau Ulang Materi</a>`,
          `<div class="w-full h-1.5 bg-secondary/20 rounded-full overflow-hidden"><div class="w-full h-full bg-secondary rounded-full"></div></div>`,
          `Topik ${mod.done} dari ${mod.total} Selesai`, `${mod.done}/${mod.total} Topik`)}
      </div>`;
  }

  // 3. FOKUS UTAMA (modul yang sedang dipelajari)
  if (isFocus) {
    return `
      <div class="bg-surface-container-lowest rounded-xl p-4 shadow-md ring-2 ring-secondary/30 flex flex-col justify-between group relative overflow-hidden">
        <div class="absolute top-0 right-0 bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-bl-lg shadow-xs">
          Fokus Utama
        </div>
        <div class="flex flex-col gap-2.5">
          ${header(meta, mod.done > 0 ? `
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-container font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs animate-spin">sync</span>
              <span>Sedang Belajar ${mod.percent}%</span>
            </span>` : `
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-container font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">play_circle</span>
              <span>Siap Dimulai (0%)</span>
            </span>`)}
          <h3 class="font-headline-md text-base font-bold text-primary leading-snug group-hover:text-secondary transition-colors">${meta.title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${meta.desc}</p>
        </div>
        ${footer(meta,
          `<a class="mt-1 w-full py-1.5 bg-secondary text-on-secondary hover:bg-secondary/90 rounded-lg font-headline-md text-xs font-bold text-center shadow-sm transition" href="${nextLink}" title="Berikutnya: ${escapeHtml(nextTopic ? nextTopic.label : "")}">${mod.done > 0 ? `Lanjutkan Belajar (Topik ${nextIndex})` : `Mulai Modul ${mod.id}`}</a>`,
          `<div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden"><div class="h-full bg-secondary rounded-full transition-all duration-700" style="width: ${mod.percent}%;"></div></div>`,
          `${mod.done} dari ${mod.total} Topik Selesai`, `${mod.percent}% Selesai`)}
      </div>`;
  }

  // 4. SIAP DIMULAI / BERJALAN (bukan fokus)
  const started = mod.done > 0;
  return `
    <div class="bg-surface-container-lowest rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-outline-variant/30">
      <div class="flex flex-col gap-2.5">
        ${header(meta, `
          <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full ${started ? "bg-tertiary-fixed/30 text-on-tertiary-container" : "bg-surface-container text-on-surface-variant"} font-bold flex items-center gap-1">
            <span class="material-symbols-outlined text-xs">${started ? "sync" : "schedule"}</span>
            <span>${started ? `Sedang Belajar ${mod.percent}%` : "Siap Dimulai (0%)"}</span>
          </span>`)}
        <h3 class="font-headline-md text-base font-bold text-primary leading-snug group-hover:text-secondary transition-colors">${meta.title}</h3>
        <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${meta.desc}</p>
      </div>
      ${footer(meta,
        `<a class="mt-1 w-full py-1.5 bg-surface-container-high text-on-surface-variant hover:text-primary rounded-lg font-headline-md text-xs font-semibold text-center transition" href="${nextLink}">${started ? `Lanjutkan Modul ${mod.id}` : `Mulai Modul ${mod.id}`}</a>`,
        `<div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden"><div class="h-full bg-secondary rounded-full" style="width: ${mod.percent}%;"></div></div>`,
        `${mod.done} dari ${mod.total} Topik Selesai`, `${mod.percent}%`, started ? "text-secondary font-bold" : "text-on-surface-variant font-bold")}
    </div>`;
}

function renderHome() {
  const state = computeState();

  // Banner target pekan ini
  const streakChip = document.getElementById("home-streak-chip");
  if (streakChip) {
    streakChip.textContent = state.streak > 0 ? `Streak ${state.streak} Hari 🔥` : "Mulai Streak Hari Ini 🔥";
  }
  const nextEl = document.getElementById("home-next-step");
  if (nextEl) nextEl.textContent = nextStep(state).text;

  const weekly = Math.min(state.weeklyXp, WEEKLY_TARGET);
  const pct = Math.round((weekly / WEEKLY_TARGET) * 100);
  const weeklyText = document.getElementById("home-weekly-text");
  if (weeklyText) weeklyText.textContent = `${state.weeklyXp.toLocaleString("id-ID")} / 1.000 XP (${pct}%)`;
  const weeklyBar = document.getElementById("home-weekly-bar");
  if (weeklyBar) weeklyBar.style.width = `${pct}%`;

  // 4 kartu modul
  const grid = document.getElementById("home-modules-grid");
  if (grid) {
    const focus = state.modules.find(m => !m.locked && !m.complete);
    grid.innerHTML = state.modules.map(m => renderModuleCard(m, focus && focus.id === m.id)).join("");
  }
}

function initPreviewLinks() {
  document.querySelectorAll("[data-href]").forEach(el => {
    el.classList.add("cursor-pointer", "hover:bg-primary-container/80", "transition");
    el.setAttribute("role", "link");
    el.setAttribute("tabindex", "0");
    const go = () => { window.location.href = learningHref(el.getAttribute("data-href")); };
    el.addEventListener("click", go);
    el.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  });
}

renderHome();
initPreviewLinks();
window.addEventListener("rl:progress", renderHome);
