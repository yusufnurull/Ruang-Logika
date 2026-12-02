/**
 * RUANG LOGIKA — Pilihan Laboratorium (js/lab-menu.js)
 * Siswa memilih lab lewat kartu terlebih dahulu; simulator baru tampil setelah kartu diklik.
 * Pengembang: Yusuf Nurul Huda
 */

import { switchLabMode } from "./lab.js";
import { computeState } from "./progress.js";
import { getProgress, escapeHtml } from "./store.js";

const LABS = {
  stack: {
    no: 1, icon: "layers", title: "Simulasi Stack (LIFO)",
    desc: "Tumpuk data dengan PUSH, ambil dengan POP, intip puncaknya dengan PEEK, lalu amati saat tumpukan penuh atau kosong.",
    header: "Simulasi Stack (LIFO)", headerDesc: "Masukkan nilai, lalu coba PUSH, POP, dan PEEK. Selesaikan 4 misi Stack di bawah simulator."
  },
  queue: {
    no: 2, icon: "view_week", title: "Simulasi Queue (FIFO)",
    desc: "Masukkan data ke belakang antrean dengan ENQUEUE, layani dari depan dengan DEQUEUE, dan periksa posisi FRONT serta REAR.",
    header: "Simulasi Queue (FIFO)", headerDesc: "Masukkan nilai, lalu coba ENQUEUE, DEQUEUE, dan cek FRONT/REAR. Selesaikan 4 misi Queue di bawah simulator."
  },
  lkpd: {
    no: 3, icon: "edit_note", title: "Misi & LKPD Virtual",
    desc: "Lihat misi praktikummu dan isi lembar observasi (LKPD) dari hasil percobaan di simulator Stack dan Queue.",
    header: "Misi & LKPD Virtual", headerDesc: "Jawab 4 pertanyaan observasi berdasarkan percobaanmu di simulator, lalu kirim LKPD."
  }
};

function statusChip(text, tone) {
  const tones = {
    done: "bg-emerald-100 text-emerald-800",
    progress: "bg-tertiary-fixed/60 text-on-tertiary-fixed",
    idle: "bg-surface-container-high text-on-surface-variant"
  };
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${tones[tone]}">${text}</span>`;
}

function renderMenu() {
  const menu = document.getElementById("lab-menu");
  if (!menu) return;
  const state = computeState();
  const p = getProgress();
  const stackDone = state.stackMissions.filter(m => m.done).length;
  const queueDone = state.queueMissions.filter(m => m.done).length;
  const lkpd = p.lkpd || {};
  const info = {
    stack: { chip: stackDone === 4 ? statusChip("✓ Misi tuntas", "done") : statusChip(`Misi ${stackDone}/4`, stackDone ? "progress" : "idle"), cta: stackDone ? "Lanjutkan" : "Masuk Lab" },
    queue: { chip: queueDone === 4 ? statusChip("✓ Misi tuntas", "done") : statusChip(`Misi ${queueDone}/4`, queueDone ? "progress" : "idle"), cta: queueDone ? "Lanjutkan" : "Masuk Lab" },
    lkpd: {
      chip: lkpd.submittedAt ? statusChip("✓ Terkirim", "done") : (lkpd.savedAt ? statusChip("Draf tersimpan", "progress") : statusChip("Belum diisi", "idle")),
      cta: lkpd.submittedAt ? "Lihat LKPD" : "Isi LKPD"
    }
  };
  menu.innerHTML = Object.entries(LABS).map(([key, lab]) => `
    <button type="button" data-open-lab="${key}" class="group text-left bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/30 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col gap-4 cursor-pointer">
      <div class="flex items-start justify-between gap-3">
        <span class="w-12 h-12 rounded-xl ${key === "lkpd" ? "bg-tertiary-fixed-dim text-on-tertiary-fixed" : "bg-primary text-tertiary-fixed-dim"} flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined">${lab.icon}</span>
        </span>
        <span class="font-label-md text-[11px]">${info[key].chip}</span>
      </div>
      <div class="flex flex-col gap-1.5">
        <span class="font-label-md text-xs text-secondary font-bold uppercase tracking-wider">Lab ${lab.no}</span>
        <h2 class="font-headline-lg text-lg font-bold text-primary leading-snug">${escapeHtml(lab.title)}</h2>
        <p class="font-body-sm text-sm text-on-surface-variant leading-relaxed">${escapeHtml(lab.desc)}</p>
      </div>
      <span class="mt-auto inline-flex items-center gap-1 font-headline-md text-sm font-bold text-secondary group-hover:gap-2 transition-all">
        ${info[key].cta}<span class="material-symbols-outlined text-base">arrow_forward</span>
      </span>
    </button>`).join("");
  menu.querySelectorAll("[data-open-lab]").forEach(btn => btn.addEventListener("click", () => openLab(btn.dataset.openLab)));
}

function setHeader(title, desc) {
  const t = document.getElementById("lab-header-title");
  const d = document.getElementById("lab-header-desc");
  if (t) t.textContent = title;
  if (d) d.textContent = desc;
}

function toggle(id, show, display = "grid") {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle("hidden", !show);
  el.classList.toggle(display, show);
}

export function openLab(key) {
  const lab = LABS[key];
  if (!lab) return showMenu();
  toggle("lab-menu", false);
  toggle("lab-view-sim", key !== "lkpd");
  toggle("lab-lkpd", key === "lkpd");
  toggle("btn-lab-back", true, "inline-flex");
  if (key !== "lkpd") switchLabMode(key);
  setHeader(lab.header, lab.headerDesc);
  history.replaceState(null, "", `${window.location.pathname}?mode=${key}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function showMenu() {
  toggle("lab-view-sim", false);
  toggle("lab-lkpd", false);
  toggle("btn-lab-back", false, "inline-flex");
  toggle("lab-menu", true);
  setHeader("Pilih Laboratorium", "Klik salah satu kartu di bawah untuk mulai bereksperimen.");
  history.replaceState(null, "", window.location.pathname);
  renderMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function init() {
  const back = document.getElementById("btn-lab-back");
  if (back) back.addEventListener("click", showMenu);
  window.addEventListener("rl:progress", () => {
    const menu = document.getElementById("lab-menu");
    if (menu && !menu.classList.contains("hidden")) renderMenu();
  });
  // Tautan langsung (misalnya dari Peta Belajar): laboratorium.html?mode=queue
  const mode = new URLSearchParams(window.location.search).get("mode");
  if (mode && LABS[mode]) openLab(mode);
  else showMenu();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
