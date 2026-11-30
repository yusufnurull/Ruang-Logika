/**
 * RUANG LOGIKA — Pilihan Tantangan (js/tantangan-menu.js)
 * Siswa memilih kelompok tantangan lewat kartu; kasus baru tampil setelah kartu diklik.
 * Pengembang: Yusuf Nurul Huda
 */

import { computeState, CASE_META } from "./progress.js";
import { escapeHtml } from "./store.js";

const GROUPS = {
  stack: {
    icon: "layers", label: "Bab Stack", title: "Kasus Stack (LIFO)",
    desc: "Pecahkan kasus fitur Undo pada teks editor dan pemeriksaan tanda kurung seimbang.",
    sections: ["section-case2", "section-case3"], cases: ["case2", "case3"],
    headerDesc: "Kerjakan Kasus 2 lalu Kasus 3. Pilih jawaban, lalu klik Periksa untuk melihat umpan balik."
  },
  queue: {
    icon: "view_week", label: "Bab Queue", title: "Kasus Queue (FIFO)",
    desc: "Pecahkan kasus antrean loket kantin dan susun algoritma loket tiket bioskop.",
    sections: ["section-case1", "section-case4"], cases: ["case1", "case4"],
    headerDesc: "Kerjakan Kasus 1 lalu Kasus 4. Pilih jawaban, lalu klik Periksa untuk melihat umpan balik."
  },
  unjuk: {
    icon: "fact_check", label: "Rekap", title: "Tes Unjuk Kerja Mandiri",
    desc: "Lihat rekap percobaan dan persentase keberhasilanmu di setiap kasus.",
    sections: ["section-attempt-log"], cases: [],
    headerDesc: "Rekap otomatis dari semua percobaanmu di Kasus Stack dan Kasus Queue."
  },
  eksplorasi: {
    icon: "experiment", label: "Latihan Bebas", title: "Eksplorasi Praktikum",
    desc: "Bermain bebas dengan simulator pembalik kata (Stack) dan antrean loket (Queue).",
    sections: ["section-eksplorasi"], cases: [],
    headerDesc: "Latihan bebas tanpa nilai. Coba berbagai masukan dan amati hasilnya."
  }
};
const SECTION_DISPLAY = { "section-eksplorasi": "grid" };

function chip(text, tone) {
  const tones = {
    done: "bg-emerald-100 text-emerald-800",
    progress: "bg-tertiary-fixed/60 text-on-tertiary-fixed",
    idle: "bg-surface-container-high text-on-surface-variant"
  };
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${tones[tone]}">${text}</span>`;
}

function groupInfo(key, state) {
  const g = GROUPS[key];
  if (g.cases.length) {
    const solved = g.cases.filter(id => state.progress.challenges[id] && state.progress.challenges[id].solvedAt).length;
    const total = g.cases.length;
    return {
      chip: solved === total ? chip("✓ Semua selesai", "done") : chip(`${solved}/${total} kasus`, solved ? "progress" : "idle"),
      list: g.cases.map(id => CASE_META[id].title),
      cta: solved === total ? "Ulas lagi" : (solved ? "Lanjutkan" : "Mulai")
    };
  }
  if (key === "unjuk") {
    const attempts = state.progress.attemptsLog.length;
    return {
      chip: attempts ? chip(`Keberhasilan ${state.challengeSuccessRate}%`, "progress") : chip("Belum ada percobaan", "idle"),
      list: [], cta: "Lihat rekap"
    };
  }
  return { chip: chip("Tanpa nilai", "idle"), list: [], cta: "Buka" };
}

function renderMenu() {
  const menu = document.getElementById("tantangan-menu");
  if (!menu) return;
  const state = computeState();
  menu.innerHTML = Object.entries(GROUPS).map(([key, g]) => {
    const info = groupInfo(key, state);
    return `
      <button type="button" data-open-group="${key}" class="group text-left bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col gap-4 cursor-pointer">
        <div class="flex items-start justify-between gap-3">
          <span class="w-12 h-12 rounded-xl ${g.cases.length ? "bg-primary text-tertiary-fixed-dim" : "bg-tertiary-fixed-dim text-on-tertiary-fixed"} flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined">${g.icon}</span>
          </span>
          <span class="font-label-md text-[11px]">${info.chip}</span>
        </div>
        <div class="flex flex-col gap-1.5">
          <span class="font-label-md text-xs text-secondary font-bold uppercase tracking-wider">${escapeHtml(g.label)}</span>
          <h2 class="font-headline-lg text-lg font-bold text-primary leading-snug">${escapeHtml(g.title)}</h2>
          <p class="font-body-sm text-sm text-on-surface-variant leading-relaxed">${escapeHtml(g.desc)}</p>
          ${info.list.length ? `<ul class="mt-1 flex flex-col gap-1 font-body-sm text-xs text-on-surface-variant">${info.list.map(t => `<li class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}
        </div>
        <span class="mt-auto inline-flex items-center gap-1 font-headline-md text-sm font-bold text-secondary group-hover:gap-2 transition-all">
          ${info.cta}<span class="material-symbols-outlined text-base">arrow_forward</span>
        </span>
      </button>`;
  }).join("");
  menu.querySelectorAll("[data-open-group]").forEach(btn => btn.addEventListener("click", () => openGroup(btn.dataset.openGroup)));
}

function setHeader(title, desc) {
  const t = document.getElementById("tantangan-header-title");
  const d = document.getElementById("tantangan-header-desc");
  if (t) t.textContent = title;
  if (d) d.textContent = desc;
}

function setVisible(id, show) {
  const el = document.getElementById(id);
  if (!el) return;
  const display = SECTION_DISPLAY[id] || "flex";
  el.classList.toggle("hidden", !show);
  el.classList.toggle(display, show);
}

const allSections = () => [...new Set(Object.values(GROUPS).flatMap(g => g.sections))];

export function openGroup(key, scrollTo = null) {
  const g = GROUPS[key];
  if (!g) return showMenu();
  setVisible("tantangan-menu", false);
  allSections().forEach(id => setVisible(id, g.sections.includes(id)));
  const back = document.getElementById("btn-tantangan-back");
  if (back) { back.classList.remove("hidden"); back.classList.add("inline-flex"); }
  setHeader(g.title, g.headerDesc);
  history.replaceState(null, "", `${window.location.pathname}#${scrollTo || key}`);
  const target = scrollTo ? document.getElementById(scrollTo) : null;
  if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

export function showMenu() {
  allSections().forEach(id => setVisible(id, false));
  setVisible("tantangan-menu", true);
  const menu = document.getElementById("tantangan-menu");
  if (menu) { menu.classList.remove("flex"); menu.classList.add("grid"); }
  const back = document.getElementById("btn-tantangan-back");
  if (back) { back.classList.add("hidden"); back.classList.remove("inline-flex"); }
  setHeader("Pilih Tantangan", "Klik salah satu kartu di bawah untuk mulai.");
  history.replaceState(null, "", window.location.pathname);
  renderMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function groupOfSection(id) {
  return Object.keys(GROUPS).find(key => GROUPS[key].sections.includes(id)) || null;
}

function openFromHash() {
  const hash = window.location.hash.slice(1);
  if (GROUPS[hash]) return openGroup(hash);
  const group = groupOfSection(hash);
  if (group) return openGroup(group, hash);
  showMenu();
}

function init() {
  const back = document.getElementById("btn-tantangan-back");
  if (back) back.addEventListener("click", showMenu);
  window.addEventListener("rl:tantangan-goto", e => {
    const target = e.detail && e.detail.target;
    const group = target ? groupOfSection(target) : null;
    if (group) openGroup(group, target);
    else showMenu();
  });
  window.addEventListener("rl:progress", () => {
    const menu = document.getElementById("tantangan-menu");
    if (menu && !menu.classList.contains("hidden")) renderMenu();
  });
  window.addEventListener("hashchange", openFromHash);
  openFromHash();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
