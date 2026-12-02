/**
 * RUANG LOGIKA — Misi Praktikum & LKPD Virtual Laboratorium (js/lkpd.js)
 * Misi tercentang otomatis dari operasi simulator; LKPD berisi skenario observasi
 * yang disimpan sebagai draf, lalu dikirim ke Dashboard Guru.
 * Pengembang: Yusuf Nurul Huda
 */

import { computeState, saveLkpd } from "./progress.js";
import { getProgress, getSession, escapeHtml } from "./store.js";
import { formatDateTime } from "./ui.js";
import { syncLearningProgress } from "./db.js";
import { LabEngine } from "./lab.js";

const MIN_CHARS = 15;

// Syarat observasi setiap butir LKPD (harus dilakukan di simulator)
const REQUIREMENTS = {
  q1: { label: "Picu Stack Overflow di mode Stack", met: p => p.lab.stack.overflow > 0 },
  q2: { label: "Lakukan PUSH dan POP di mode Stack", met: p => p.lab.stack.push > 0 && p.lab.stack.pop > 0 },
  q3: { label: "Lakukan ENQUEUE dan DEQUEUE di mode Queue", met: p => p.lab.queue.enqueue > 0 && p.lab.queue.dequeue > 0 },
  q4: { label: "Gunakan mode Stack dan mode Queue", met: p => p.lab.stack.push > 0 && p.lab.queue.enqueue > 0 }
};

let draftTimer = null;

function missionItem(m) {
  return `
    <li class="flex items-start gap-2 ${m.done ? "text-primary font-semibold" : "text-on-surface-variant"}">
      <span class="material-symbols-outlined text-base ${m.done ? "text-secondary" : "text-outline"}" ${m.done ? "style=\"font-variation-settings: 'FILL' 1;\"" : ""}>${m.done ? "task_alt" : "radio_button_unchecked"}</span>
      <span>${escapeHtml(m.label)}</span>
    </li>`;
}

function renderMissions() {
  const state = computeState();
  const stackList = document.getElementById("lab-missions-stack");
  const queueList = document.getElementById("lab-missions-queue");
  if (stackList) stackList.innerHTML = state.stackMissions.map(missionItem).join("");
  if (queueList) queueList.innerHTML = state.queueMissions.map(missionItem).join("");

  const activeMissions = LabEngine.currentMode === "queue" ? state.queueMissions : state.stackMissions;
  const heading = document.getElementById("lab-sim-mission-heading");
  const description = document.getElementById("lab-sim-mission-description");
  const simCount = document.getElementById("lab-sim-mission-count");
  const simBar = document.getElementById("lab-sim-mission-bar");
  const simList = document.getElementById("lab-sim-missions");
  const done = activeMissions.filter(m => m.done).length;
  if (heading) heading.textContent = LabEngine.currentMode === "queue" ? "4 Misi Queue (FIFO)" : "4 Misi Stack (LIFO)";
  if (description) description.textContent = "Selesaikan misi dengan mencoba operasi pada simulator. Progres tersimpan otomatis.";
  if (simCount) {
    simCount.textContent = `${done}/${activeMissions.length} Misi`;
    simCount.className = `font-label-md text-[10px] px-2.5 py-1 rounded-full font-bold w-fit ${done === activeMissions.length ? "bg-secondary text-on-secondary" : "bg-secondary-container text-on-secondary-container"}`;
  }
  if (simBar) simBar.style.width = `${Math.round((done / activeMissions.length) * 100)}%`;
  if (simList) simList.innerHTML = activeMissions.map(missionItem).join("");

  const count = document.getElementById("lab-mission-count");
  if (count) {
    count.textContent = `${state.labDone}/${state.labTotal} Misi`;
    count.className = `font-label-md text-[10px] px-2.5 py-1 rounded-full font-bold ${state.labDone === state.labTotal ? "bg-secondary text-on-secondary" : "bg-secondary-container text-on-secondary-container"}`;
  }
  const bar = document.getElementById("lab-mission-bar");
  if (bar) bar.style.width = `${Math.round((state.labDone / state.labTotal) * 100)}%`;
}

function readAnswers() {
  const answers = {};
  document.querySelectorAll("[data-lkpd-answer]").forEach(t => {
    answers[t.dataset.lkpdAnswer] = t.value.trim();
  });
  return answers;
}

function renderLkpdStatus() {
  const p = getProgress();
  document.querySelectorAll("[data-lkpd-item]").forEach(item => {
    const id = item.dataset.lkpdItem;
    const req = REQUIREMENTS[id];
    const chip = item.querySelector("[data-lkpd-obs]");
    if (!chip || !req) return;
    const met = req.met(p);
    chip.className = `font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold ${met ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-fixed text-on-tertiary-fixed"}`;
    chip.textContent = met ? "✓ Observasi tercatat" : `Belum: ${req.label}`;
  });

  const chip = document.getElementById("lkpd-status-chip");
  const submitText = document.getElementById("btn-lkpd-submit-text");
  const info = document.getElementById("lkpd-save-info");
  if (p.lkpd.submittedAt) {
    if (chip) {
      chip.className = "font-label-md text-[10px] px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-bold w-fit";
      chip.textContent = `TERKIRIM • ${formatDateTime(p.lkpd.submittedAt)}`;
    }
    if (submitText) submitText.textContent = "Kirim Ulang Perbaikan LKPD";
  } else {
    if (chip) {
      chip.className = "font-label-md text-[10px] px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-bold w-fit";
      chip.textContent = p.lkpd.savedAt ? "DRAF TERSIMPAN" : "BELUM DIKIRIM";
    }
    if (submitText) submitText.textContent = "Kirim LKPD ke Guru";
  }
  if (info && p.lkpd.savedAt) info.textContent = `Draf terakhir tersimpan: ${formatDateTime(p.lkpd.savedAt)}`;

  const guestNote = document.getElementById("lkpd-guest-note");
  if (guestNote) guestNote.classList.toggle("hidden", Boolean(getSession()));
}

function fillAnswers() {
  const answers = getProgress().lkpd.answers || {};
  document.querySelectorAll("[data-lkpd-answer]").forEach(t => {
    t.value = answers[t.dataset.lkpdAnswer] || "";
  });
}

function saveDraft(showToast = false) {
  saveLkpd(readAnswers(), false);
  if (showToast && window.showAppToast) window.showAppToast("Draf LKPD tersimpan.", "success", "save");
}

async function submitLkpd() {
  const p = getProgress();
  const answers = readAnswers();
  const missingObs = Object.entries(REQUIREMENTS).filter(([, r]) => !r.met(p));
  if (missingObs.length) {
    if (window.showAppToast) window.showAppToast(`Lakukan dulu percobaan: ${missingObs[0][1].label}.`, "warning", "science");
    const target = document.querySelector(`[data-lkpd-item="${missingObs[0][0]}"]`);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const short = Object.keys(REQUIREMENTS).find(id => (answers[id] || "").length < MIN_CHARS);
  if (short) {
    if (window.showAppToast) window.showAppToast(`Jawaban nomor ${short.slice(1)} masih terlalu singkat (minimal ${MIN_CHARS} karakter).`, "warning", "edit_note");
    const t = document.querySelector(`[data-lkpd-answer="${short}"]`);
    if (t) t.focus();
    return;
  }
  const firstTime = !p.lkpd.submittedAt;
  const xp = saveLkpd(answers, true);
  syncLearningProgress();
  if (window.showAppToast) {
    window.showAppToast(
      firstTime ? `LKPD terkirim ke Dashboard Guru${xp ? ` • +${xp} XP` : ""}` : "Perbaikan LKPD berhasil dikirim ulang.",
      "success",
      "send"
    );
  }
}

function init() {
  if (!document.getElementById("lab-lkpd")) return;
  fillAnswers();
  renderMissions();
  renderLkpdStatus();

  document.querySelectorAll("[data-lkpd-answer]").forEach(t => {
    t.addEventListener("input", () => {
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => saveDraft(false), 800);
    });
  });
  const saveBtn = document.getElementById("btn-lkpd-save");
  if (saveBtn) saveBtn.addEventListener("click", () => saveDraft(true));
  const submitBtn = document.getElementById("btn-lkpd-submit");
  if (submitBtn) submitBtn.addEventListener("click", submitLkpd);

  window.addEventListener("rl:progress", () => {
    renderMissions();
    renderLkpdStatus();
  });
  window.addEventListener("rl:lab-mode", renderMissions);
}

init();
