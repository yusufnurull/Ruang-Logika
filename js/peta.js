/**
 * RUANG LOGIKA — Peta Belajar Interaktif (js/peta.js)
 * Status 7 pos dihitung dari progres nyata, filter kategori, detail pos,
 * dan Buku Catatan (bookmark) yang tersimpan.
 * Pengembang: Yusuf Nurul Huda
 */

import { computeState, toggleBookmark, isBookmarked } from "./progress.js";
import { escapeHtml } from "./store.js";

let currentFilter = "all";
let selectedId = null;

const CATEGORY_BADGE = {
  fondasi: { icon: "psychology", text: "Materi Fondasi" },
  stack: { icon: "layers", text: "Laboratorium Terbuka" },
  queue: { icon: "queue", text: "Simulasi Antrean" },
  evaluasi: { icon: "flag", text: "Evaluasi Akhir" }
};

function shortBadge(pos) {
  return pos.badge.split("•")[0].trim();
}

function lockHint(pos, state) {
  const names = pos.prereq.map(id => shortBadge(state.pos[id - 1]).replace("POS ", "Pos ")).join(" & ");
  return `Buka setelah ${names} tuntas`;
}

/** Ajakan singkat di kartu pos: kartu diklik langsung membuka halaman belajarnya. */
function ctaRow(pos) {
  const label = pos.status === "selesai" ? "Ulas lagi" : (pos.status === "aktif" && pos.done ? "Lanjutkan" : "Mulai belajar");
  return `<span class="mt-3 inline-flex items-center gap-1 self-start font-headline-md text-xs font-bold text-secondary group-hover:gap-2 transition-all">${label}<span class="material-symbols-outlined text-base">arrow_forward</span></span>`;
}

function cardHtml(pos, state) {
  const click = `data-pos-id="${pos.id}" data-category="${pos.category}"`;
  const title = escapeHtml(pos.title);
  const desc = escapeHtml(pos.desc);
  const badgeText = escapeHtml(pos.badge).toUpperCase();
  const selectedRing = selectedId === pos.id ? " outline outline-2 outline-offset-2 outline-secondary/50" : "";

  if (pos.status === "selesai") {
    const score = pos.id === 7 && state.quiz.finalScore !== null ? `Nilai ${state.quiz.finalScore}` : `${pos.done}/${pos.total}`;
    return `
      <div ${click} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-secondary transition-all cursor-pointer group${selectedRing}">
        <div class="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0 shadow-sm font-bold mt-1 group-hover:scale-105 transition-transform">
          <span class="material-symbols-outlined text-xl">check</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">${badgeText}</span>
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold">SELESAI • ${score}</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors">${title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${desc}</p>
          <div class="flex items-center gap-4 mt-2.5 text-xs font-label-md text-on-surface-variant flex-wrap">
            <span class="flex items-center gap-1 text-secondary font-semibold">
              <span class="material-symbols-outlined text-sm">military_tech</span> Lencana: ${escapeHtml(pos.lencana)}
            </span>
            <span class="text-secondary font-semibold">✨ ${pos.xpReward} XP Diperoleh</span>
          </div>
          ${ctaRow(pos)}
        </div>
      </div>`;
  }

  if (pos.status === "aktif") {
    return `
      <div ${click} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-lowest border-2 border-secondary shadow-md hover:shadow-lg transition-all cursor-pointer group ring-4 ring-secondary/15${selectedRing}">
        <div class="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0 shadow-md font-bold mt-1 group-hover:scale-105 transition-transform">
          <span class="material-symbols-outlined text-xl" style="font-variation-settings: 'FILL' 1;">play_arrow</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-secondary uppercase font-bold tracking-wider">${badgeText}</span>
            <span class="font-label-md text-[10px] px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold">SEDANG DIPELAJARI • ${pos.percent}%</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors flex items-center gap-1.5">
            ${title}
            <span class="material-symbols-outlined text-secondary text-base">play_circle</span>
          </h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${desc}</p>
          <div class="w-full bg-surface-container h-1.5 rounded-full overflow-hidden mt-3">
            <div class="h-full bg-secondary rounded-full transition-all duration-500" style="width: ${pos.percent}%;"></div>
          </div>
          <div class="flex items-center justify-between text-xs font-label-md text-on-surface-variant mt-1">
            <span>Progres Pos</span>
            <span class="font-bold text-secondary">${pos.done} dari ${pos.total} Langkah</span>
          </div>
          ${ctaRow(pos)}
        </div>
      </div>`;
  }

  if (pos.status === "tersedia") {
    return `
      <div ${click} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-secondary transition-all cursor-pointer group${selectedRing}">
        <div class="w-10 h-10 rounded-full bg-surface-container text-secondary flex items-center justify-center shrink-0 shadow-sm font-bold mt-1 border border-secondary/30">
          <span class="material-symbols-outlined text-xl">${pos.icon}</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-secondary uppercase font-bold tracking-wider">${badgeText}</span>
            <span class="font-label-md text-[10px] px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold">SIAP DIAKSES${pos.done ? ` • ${pos.done}/${pos.total}` : ""}</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors">${title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${desc}</p>
          <div class="flex items-center gap-4 mt-2.5 text-xs font-label-md text-on-surface-variant">
            <span class="text-tertiary-container font-semibold">🎁 Hadiah: ${pos.xpReward} XP</span>
            <span>${escapeHtml(pos.time)}</span>
          </div>
          ${ctaRow(pos)}
        </div>
      </div>`;
  }

  // terkunci
  return `
    <div ${click} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/30 opacity-80 cursor-pointer group${selectedRing}">
      <div class="w-10 h-10 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0 font-bold mt-1">
        <span class="material-symbols-outlined text-xl">${pos.id === 7 ? "flag" : "lock"}</span>
      </div>
      <div class="flex flex-col flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="font-label-md text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">${badgeText}</span>
          <span class="font-label-md text-[10px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">${pos.done ? `TERKUNCI • ${pos.done}/${pos.total}` : "TERKUNCI"}</span>
        </div>
        <h3 class="font-headline-md text-base font-bold text-on-surface mt-0.5">${title}</h3>
        <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${desc}</p>
        <span class="font-label-md text-[11px] text-outline mt-2 flex items-center gap-1">
          <span class="material-symbols-outlined text-xs">lock</span> ${escapeHtml(lockHint(pos, state))}
        </span>
      </div>
    </div>`;
}

function renderSummary(state) {
  const pct = state.overall;
  const path = document.getElementById("peta-donut-path");
  if (path) path.setAttribute("stroke-dasharray", `${pct}, 100`);
  const text = document.getElementById("peta-donut-text");
  if (text) text.textContent = `${pct}%`;
  const lvl = document.getElementById("peta-level-title");
  if (lvl) {
    lvl.innerHTML = `Level ${state.level.level}: ${escapeHtml(state.level.title)} <span class="material-symbols-outlined text-xs text-tertiary-fixed-dim" style="font-variation-settings: 'FILL' 1;">stars</span>`;
  }
  const count = document.getElementById("peta-pos-count");
  if (count) count.textContent = `${state.posDone} dari 7 Pos Telah Dikuasai`;
  const xp = document.getElementById("peta-xp");
  if (xp) xp.textContent = `${state.xp} XP`;
  const badges = document.getElementById("peta-badges");
  if (badges) badges.textContent = `${state.badges.length} Lencana`;
}

function renderRoadmap(state) {
  const container = document.getElementById("nodes-journey-container");
  if (!container) return;
  const guide = `<div class="absolute left-7 sm:left-10 top-6 bottom-6 w-0.5 bg-gradient-to-b from-secondary via-secondary to-outline-variant/40 -z-0"></div>`;
  container.innerHTML = guide + state.pos.map(pos => cardHtml(pos, state)).join("");
  container.querySelectorAll("[data-pos-id]").forEach(card => {
    card.setAttribute("role", "link");
    card.setAttribute("tabindex", "0");
    card.addEventListener("click", () => openPos(Number(card.dataset.posId)));
    card.addEventListener("keydown", e => { if (e.key === "Enter") openPos(Number(card.dataset.posId)); });
  });
  applyFilter();
}

function applyFilter() {
  const categories = {
    all: null,
    stack: ["stack"],
    queue: ["queue"],
    evaluasi: ["evaluasi"]
  };
  const allowed = categories[currentFilter] || null;
  let shown = 0;
  document.querySelectorAll("#nodes-journey-container [data-pos-id]").forEach(card => {
    const visible = !allowed || allowed.includes(card.dataset.category);
    card.classList.toggle("hidden", !visible);
    if (visible) shown++;
  });
  return shown;
}

function renderBookmarkButton(id) {
  const saved = isBookmarked(id);
  const icon = document.getElementById("station-bookmark-icon");
  const text = document.getElementById("station-bookmark-text");
  const btn = document.getElementById("station-bookmark-btn");
  if (icon) icon.textContent = saved ? "bookmark_added" : "bookmark_add";
  if (text) text.textContent = saved ? "Tersimpan di Buku Catatan (klik untuk hapus)" : "Simpan ke Buku Catatan";
  if (btn) {
    btn.classList.toggle("text-secondary", saved);
    btn.classList.toggle("border-secondary/50", saved);
    btn.classList.toggle("text-on-surface-variant", !saved);
  }
}

export function selectNode(id, fromClick = false) {
  const state = computeState();
  const pos = state.pos.find(p => p.id === Number(id));
  if (!pos) return;
  selectedId = pos.id;

  const statusText = {
    selesai: "SELESAI",
    aktif: "SEDANG BERJALAN",
    tersedia: "SIAP DIAKSES",
    terkunci: "TERKUNCI"
  }[pos.status];

  document.getElementById("station-badge").textContent = `${shortBadge(pos)} • ${statusText}`;
  document.getElementById("station-code").textContent = pos.code;
  document.getElementById("station-title").textContent = pos.title;
  document.getElementById("station-desc").textContent = pos.detail;
  document.getElementById("station-time").textContent = pos.time;
  document.getElementById("station-xp").textContent = pos.status === "selesai" ? `✅ +${pos.xpReward} XP Diraih` : `⚡ +${pos.xpReward} XP`;

  const imgBadge = document.getElementById("station-img-badge");
  if (imgBadge) {
    const cb = CATEGORY_BADGE[pos.category] || CATEGORY_BADGE.stack;
    imgBadge.innerHTML = `<span class="material-symbols-outlined text-sm text-secondary">${cb.icon}</span> ${escapeHtml(pos.status === "terkunci" ? "Pos Terkunci" : cb.text)}`;
  }

  const ctaLink = document.getElementById("station-cta-link");
  const ctaText = document.getElementById("station-cta-text");
  if (pos.status === "terkunci") {
    const firstPending = pos.prereq.map(pid => state.pos[pid - 1]).find(p => !p.complete) || state.pos[pos.prereq[0] - 1];
    ctaLink.href = firstPending.link;
    ctaText.textContent = `Selesaikan ${shortBadge(firstPending).replace("POS ", "Pos ")} Dulu`;
  } else if (pos.status === "selesai") {
    ctaLink.href = pos.link;
    ctaText.textContent = pos.id === 7 ? "Ulangi Kuis Komprehensif" : `Tinjau Ulang: ${pos.linkText}`;
  } else {
    const next = pos.items.find(item => !item.done);
    ctaLink.href = pos.link;
    ctaText.textContent = next && pos.done > 0 ? `${pos.linkText} (lanjut)` : pos.linkText;
  }

  const outcomesList = document.getElementById("station-outcomes");
  outcomesList.innerHTML = pos.outcomes.map(item => `
    <li class="flex items-start gap-2">
      <span class="material-symbols-outlined text-secondary text-sm mt-0.5">check_circle</span>
      <span>${escapeHtml(item)}</span>
    </li>
  `).join("");

  const steps = document.getElementById("station-steps");
  if (steps) {
    steps.innerHTML = pos.items.map(item => `
      <li class="flex items-start gap-2 ${item.done ? "text-primary font-semibold" : ""}">
        <span class="material-symbols-outlined text-sm mt-0.5 ${item.done ? "text-secondary" : "text-outline"}" ${item.done ? "style=\"font-variation-settings: 'FILL' 1;\"" : ""}>${item.done ? "task_alt" : "radio_button_unchecked"}</span>
        <span>${escapeHtml(item.label)}</span>
      </li>
    `).join("");
  }
  const stepsCount = document.getElementById("station-steps-count");
  if (stepsCount) stepsCount.textContent = `${pos.done}/${pos.total}`;

  renderBookmarkButton(pos.id);

  document.querySelectorAll("#nodes-journey-container [data-pos-id]").forEach(card => {
    const isSel = Number(card.dataset.posId) === pos.id;
    card.classList.toggle("outline", isSel);
    card.classList.toggle("outline-2", isSel);
    card.classList.toggle("outline-offset-2", isSel);
    card.classList.toggle("outline-secondary/50", isSel);
  });

  if (fromClick) {
    if (window.innerWidth < 1024) {
      const dock = document.getElementById("station-detail-dock");
      if (dock) dock.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (history.replaceState) history.replaceState(null, "", `#pos-${pos.id}`);
  }
}

export function handleBookmarkStation() {
  if (!selectedId) return;
  const saved = toggleBookmark(selectedId);
  renderBookmarkButton(selectedId);
  const pos = computeState().pos.find(p => p.id === selectedId);
  if (window.showAppToast) {
    window.showAppToast(
      saved ? `"${pos.title}" disimpan ke Buku Catatan (lihat di Dashboard Siswa).` : `"${pos.title}" dihapus dari Buku Catatan.`,
      saved ? "success" : "info",
      saved ? "bookmark_added" : "bookmark_remove"
    );
  }
}

function initFilters() {
  document.querySelectorAll(".filter-map-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-map-btn").forEach(b => {
        b.className = "filter-map-btn px-4 py-2 rounded-lg font-headline-md text-xs font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high transition";
      });
      btn.className = "filter-map-btn px-4 py-2 rounded-lg font-headline-md text-xs font-bold bg-primary text-on-primary shadow-xs transition";
      currentFilter = btn.dataset.filter || "all";
      const shown = applyFilter();
      if (window.showAppToast) {
        window.showAppToast(`Filter diterapkan: ${btn.textContent.trim()} • ${shown} pos ditampilkan`, "info");
      }
    });
  });
}

function render() {
  const state = computeState();
  renderSummary(state);
  renderRoadmap(state);
  return state;
}

/** Buka halaman pos; pos terkunci hanya menampilkan syaratnya. */
function openPos(id) {
  const state = computeState();
  const pos = state.pos.find(item => item.id === id);
  if (!pos) return;
  if (pos.status === "terkunci") {
    if (window.showAppToast) window.showAppToast(`Pos ${String(pos.id).padStart(2, "0")} masih terkunci. ${lockHint(pos, state)}`, "warning", "lock");
    return;
  }
  window.location.href = pos.link;
}

/** Sorot kartu pos tertentu (misalnya dari tautan peta-belajar.html#pos-3). */
function highlightPos(id) {
  const card = document.querySelector(`[data-pos-id="${id}"]`);
  if (!card) return;
  card.classList.add("ring-2", "ring-secondary", "ring-offset-2");
  setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
}

function init() {
  render();
  initFilters();
  const hashMatch = (window.location.hash || "").match(/^#pos-(\d)$/);
  if (hashMatch) highlightPos(Number(hashMatch[1]));
  window.addEventListener("rl:progress", () => render());
}

window.selectNode = (id) => highlightPos(id);
window.openPos = openPos;
window.handleBookmarkStation = handleBookmarkStation;

init();
