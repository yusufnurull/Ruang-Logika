/**
 * RUANG LOGIKA — Misi Praktikum & LKPD Virtual Dinamis Laboratorium (js/lkpd.js)
 * Misi tercentang otomatis dari operasi simulator; tampilan Misi & LKPD Virtual
 * menyesuaikan Sub-Materi Lab yang sedang dipilih siswa (Stack, Queue, atau Komparasi).
 * Pengembang: Yusuf Nurul Huda
 */

import { computeState, saveLkpd } from "./progress.js";
import { getProgress, getSession, escapeHtml } from "./store.js";
import { formatDateTime } from "./ui.js";
import { syncLearningProgress } from "./db.js";

const MIN_CHARS = 15;

const SUBMATERI_LKPD = {
  stack: {
    badge: "Sub-Materi: Stack (LIFO)",
    desc: "Lembar observasi eksperimen tumpukan (Push, Pop, Peek, dan Stack Overflow).",
    items: [
      {
        id: "q1",
        no: 1,
        title: "Stack Overflow",
        reqLabel: "Picu Stack Overflow di mode Stack",
        met: p => p.lab.stack.overflow > 0,
        prompt: "Isi tumpukan sampai penuh (5 elemen), lalu coba PUSH elemen ke-6. Apa yang terjadi dan mengapa hal itu terjadi?"
      },
      {
        id: "q2",
        no: 2,
        title: "Prinsip LIFO (Push, Pop & Peek)",
        reqLabel: "Lakukan PUSH dan POP di mode Stack",
        met: p => p.lab.stack.push > 0 && p.lab.stack.pop > 0,
        prompt: "Lakukan PUSH beberapa data berbeda, intip dengan PEEK, lalu POP satu kali. Data mana yang keluar dan bagaimana pergerakan pointer TOP?"
      }
    ]
  },
  queue: {
    badge: "Sub-Materi: Queue (FIFO)",
    desc: "Lembar observasi eksperimen antrean dua pintu (Enqueue, Dequeue, FRONT & REAR).",
    items: [
      {
        id: "q3",
        no: 1,
        title: "Prinsip FIFO (Enqueue & Dequeue)",
        reqLabel: "Lakukan ENQUEUE dan DEQUEUE di mode Queue",
        met: p => p.lab.queue.enqueue > 0 && p.lab.queue.dequeue > 0,
        prompt: "Pada mode Queue, ENQUEUE beberapa data lalu DEQUEUE satu kali. Data mana yang keluar dan di mana posisi FRONT sekarang?"
      },
      {
        id: "q5",
        no: 2,
        title: "Inspeksi FRONT / REAR & Batas Antrean",
        reqLabel: "Gunakan FRONT / REAR CHECK di mode Queue",
        met: p => p.lab.queue.check > 0,
        prompt: "Klik tombol FRONT / REAR CHECK lalu amati penunjuk antrean dan batas kapasitas 5 elemen. Mengapa Queue membutuhkan dua penunjuk (FRONT dan REAR)?"
      }
    ]
  },
  komparasi: {
    badge: "Sub-Materi: Perbandingan Stack vs Queue",
    desc: "Lembar observasi komparatif perbedaan struktur LIFO dan FIFO serta contoh nyatanya.",
    items: [
      {
        id: "q4",
        no: 1,
        title: "Perbandingan Pintu Akses & Penerapan",
        reqLabel: "Gunakan mode Stack dan mode Queue",
        met: p => p.lab.stack.push > 0 && p.lab.queue.enqueue > 0,
        prompt: "Berdasarkan pengamatanmu pada kedua mode simulator, apa perbedaan pintu masuk dan keluar data pada Stack dan Queue? Berikan satu contoh penerapan masing-masing dalam kehidupan sehari-hari."
      }
    ]
  }
};

let activeSubmateri = "stack";
let draftCache = {};
let draftTimer = null;

function resolveInitialSubmateri() {
  const select = document.getElementById("lab-submateri-select");
  if (select && SUBMATERI_LKPD[select.value]) return select.value;
  const params = new URLSearchParams(window.location.search);
  const sub = params.get("submateri");
  if (sub && SUBMATERI_LKPD[sub]) return sub;
  if (params.get("mode") === "queue") return "queue";
  return "stack";
}

function missionItem(m) {
  return `
    <li class="flex items-start gap-2 p-2 rounded-lg bg-surface-container-low border border-outline-variant/20 ${m.done ? "text-primary font-semibold" : "text-on-surface-variant"}">
      <span class="material-symbols-outlined text-base shrink-0 ${m.done ? "text-secondary" : "text-outline"}" ${m.done ? "style=\"font-variation-settings: 'FILL' 1;\"" : ""}>${m.done ? "task_alt" : "radio_button_unchecked"}</span>
      <span>${escapeHtml(m.label)}</span>
    </li>`;
}

function renderMissions() {
  const state = computeState();
  const stackWrap = document.getElementById("lab-missions-stack-wrap");
  const queueWrap = document.getElementById("lab-missions-queue-wrap");
  const stackList = document.getElementById("lab-missions-stack");
  const queueList = document.getElementById("lab-missions-queue");

  if (stackList) stackList.innerHTML = state.stackMissions.map(missionItem).join("");
  if (queueList) queueList.innerHTML = state.queueMissions.map(missionItem).join("");

  const showStack = activeSubmateri === "stack" || activeSubmateri === "komparasi";
  const showQueue = activeSubmateri === "queue" || activeSubmateri === "komparasi";

  if (stackWrap) {
    stackWrap.classList.toggle("hidden", !showStack);
    stackWrap.classList.toggle("md:col-span-2", activeSubmateri === "stack");
  }
  if (queueWrap) {
    queueWrap.classList.toggle("hidden", !showQueue);
    queueWrap.classList.toggle("md:col-span-2", activeSubmateri === "queue");
  }

  let done = 0;
  let total = 0;
  if (showStack) {
    done += state.stackMissions.filter(m => m.done).length;
    total += state.stackMissions.length;
  }
  if (showQueue) {
    done += state.queueMissions.filter(m => m.done).length;
    total += state.queueMissions.length;
  }

  const count = document.getElementById("lab-mission-count");
  if (count) {
    count.textContent = `${done}/${total} Misi`;
    count.className = `font-label-md text-[10px] px-2.5 py-1 rounded-full font-bold shrink-0 ${total > 0 && done === total ? "bg-secondary text-on-secondary" : "bg-secondary-container text-on-secondary-container"}`;
  }
  const bar = document.getElementById("lab-mission-bar");
  if (bar) bar.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
}

function syncCacheFromDom() {
  document.querySelectorAll("[data-lkpd-answer]").forEach(t => {
    draftCache[t.dataset.lkpdAnswer] = t.value.trim();
  });
}

function renderDynamicLkpd() {
  const container = document.getElementById("lkpd-dynamic-questions");
  if (!container) return;

  const cfg = SUBMATERI_LKPD[activeSubmateri] || SUBMATERI_LKPD.stack;
  const badge = document.getElementById("lkpd-submateri-badge");
  const desc = document.getElementById("lkpd-submateri-desc");
  if (badge) badge.textContent = cfg.badge;
  if (desc) desc.textContent = cfg.desc;

  container.innerHTML = cfg.items.map(item => `
    <div class="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-2" data-lkpd-item="${item.id}">
      <div class="flex items-start justify-between gap-2 flex-wrap">
        <span class="font-headline-md text-xs sm:text-sm font-bold text-primary flex items-start gap-1.5">
          <span class="font-label-md text-[10px] px-1.5 py-0.5 rounded bg-primary text-on-primary font-bold shrink-0 mt-0.5">${item.no}</span>
          <span>${escapeHtml(item.title)}</span>
        </span>
        <span data-lkpd-obs class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold">${escapeHtml(item.reqLabel)}</span>
      </div>
      <p class="font-body-sm text-[11px] sm:text-xs text-on-surface-variant leading-relaxed">${escapeHtml(item.prompt)}</p>
      <textarea data-lkpd-answer="${item.id}" rows="2" maxlength="600" placeholder="Tuliskan hasil observasimu untuk sub-materi ini..." class="w-full bg-surface-container-lowest text-on-surface font-body-sm text-xs sm:text-sm px-3 py-2 rounded-lg border border-outline-variant/40 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all resize-y"></textarea>
    </div>
  `).join("");

  container.querySelectorAll("[data-lkpd-answer]").forEach(t => {
    t.value = draftCache[t.dataset.lkpdAnswer] || "";
    t.addEventListener("input", () => {
      draftCache[t.dataset.lkpdAnswer] = t.value.trim();
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => saveDraft(false), 800);
    });
  });

  renderLkpdStatus();
}

function renderLkpdStatus() {
  const p = getProgress();
  const cfg = SUBMATERI_LKPD[activeSubmateri] || SUBMATERI_LKPD.stack;
  const itemById = Object.fromEntries(cfg.items.map(it => [it.id, it]));

  document.querySelectorAll("[data-lkpd-item]").forEach(el => {
    const item = itemById[el.dataset.lkpdItem];
    const chip = el.querySelector("[data-lkpd-obs]");
    if (!chip || !item) return;
    const met = item.met(p);
    chip.className = `font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold ${met ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-fixed text-on-tertiary-fixed"}`;
    chip.textContent = met ? "✓ Observasi tercatat" : `Belum: ${item.reqLabel}`;
  });

  const chip = document.getElementById("lkpd-status-chip");
  const submitText = document.getElementById("btn-lkpd-submit-text");
  const info = document.getElementById("lkpd-save-info");
  if (p.lkpd.submittedAt) {
    if (chip) {
      chip.className = "font-label-md text-[10px] px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-bold w-fit shrink-0";
      chip.textContent = `TERKIRIM • ${formatDateTime(p.lkpd.submittedAt)}`;
    }
    if (submitText) submitText.textContent = "Kirim Ulang Perbaikan LKPD";
  } else {
    if (chip) {
      chip.className = "font-label-md text-[10px] px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-bold w-fit shrink-0";
      chip.textContent = p.lkpd.savedAt ? "DRAF TERSIMPAN" : "BELUM DIKIRIM";
    }
    if (submitText) submitText.textContent = "Kirim LKPD ke Guru";
  }
  if (info && p.lkpd.savedAt) info.textContent = `Draf terakhir tersimpan: ${formatDateTime(p.lkpd.savedAt)}`;

  const guestNote = document.getElementById("lkpd-guest-note");
  if (guestNote) guestNote.classList.toggle("hidden", Boolean(getSession()));
}

function saveDraft(showToast = false) {
  syncCacheFromDom();
  saveLkpd(draftCache, false);
  if (showToast && window.showAppToast) window.showAppToast("Draf LKPD tersimpan.", "success", "save");
}

async function submitLkpd() {
  syncCacheFromDom();
  const p = getProgress();
  const cfg = SUBMATERI_LKPD[activeSubmateri] || SUBMATERI_LKPD.stack;

  const missingObs = cfg.items.filter(it => !it.met(p));
  if (missingObs.length) {
    if (window.showAppToast) window.showAppToast(`Lakukan dulu percobaan: ${missingObs[0].reqLabel}.`, "warning", "science");
    const target = document.querySelector(`[data-lkpd-item="${missingObs[0].id}"]`);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const short = cfg.items.find(it => (draftCache[it.id] || "").length < MIN_CHARS);
  if (short) {
    if (window.showAppToast) window.showAppToast(`Jawaban nomor ${short.no} (${short.title}) masih terlalu singkat (minimal ${MIN_CHARS} karakter).`, "warning", "edit_note");
    const t = document.querySelector(`[data-lkpd-answer="${short.id}"]`);
    if (t) t.focus();
    return;
  }

  const firstTime = !p.lkpd.submittedAt;
  const xp = saveLkpd(draftCache, true);
  syncLearningProgress();
  if (window.showAppToast) {
    window.showAppToast(
      firstTime ? `LKPD (${cfg.badge}) terkirim ke Dashboard Guru${xp ? ` • +${xp} XP` : ""}` : `Perbaikan LKPD (${cfg.badge}) berhasil dikirim ulang.`,
      "success",
      "send"
    );
  }
}

function setActiveSubmateri(submateri) {
  if (!SUBMATERI_LKPD[submateri]) return;
  syncCacheFromDom();
  activeSubmateri = submateri;
  renderMissions();
  renderDynamicLkpd();
}

function init() {
  if (!document.getElementById("lab-lkpd")) return;
  draftCache = { ...(getProgress().lkpd.answers || {}) };
  activeSubmateri = resolveInitialSubmateri();

  renderMissions();
  renderDynamicLkpd();

  const saveBtn = document.getElementById("btn-lkpd-save");
  if (saveBtn) saveBtn.addEventListener("click", () => saveDraft(true));
  const submitBtn = document.getElementById("btn-lkpd-submit");
  if (submitBtn) submitBtn.addEventListener("click", submitLkpd);

  window.addEventListener("rl:lab-submateri", (e) => {
    const nextSub = e.detail && e.detail.submateri;
    if (nextSub) setActiveSubmateri(nextSub);
  });

  window.addEventListener("rl:progress", () => {
    renderMissions();
    renderLkpdStatus();
  });
}

init();
