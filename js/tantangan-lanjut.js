/**
 * RUANG LOGIKA — Tantangan Lanjutan (js/tantangan-lanjut.js)
 * Kasus 3: Penelusuran Kurung Seimbang (Stack) • Kasus 4: Susun Langkah Algoritma Loket Bioskop (Queue)
 * Log Percobaan & Persentase Keberhasilan (Tes Unjuk Kerja Mandiri)
 * Pengembang: Yusuf Nurul Huda
 */

import { showFeedbackModal, switchChallengeTab } from "./challenge.js";
import { recordChallengeAttempt, computeState, CASE_META } from "./progress.js";
import { getProgress, escapeHtml } from "./store.js";
import { formatDateTime } from "./ui.js";
import { syncLearningProgress } from "./db.js";

// ==========================================================================
// KASUS 3: KURUNG SEIMBANG
// ==========================================================================
const EXPRESSIONS = [
  "{ ( a + b ) * [ c - d ] }",
  "( [ a + b ) ]",
  "[ ( x * y ) + { z } ]",
  "{ a + ( b * c }",
  "( ( a + b ) * c",
  "[ { ( n - 1 ) } ]"
];
const OPEN = { "(": ")", "[": "]", "{": "}" };
const CLOSE = { ")": "(", "]": "[", "}": "{" };

const c3 = {
  exprIndex: -1,
  tokens: [],
  idx: 0,
  stack: [],
  correctSteps: 0,
  wrongSteps: 0,
  mismatch: null,      // { at, found, expected }
  finished: false,
  verdictGiven: false,
  log: []
};

function expectedAction(token) {
  if (OPEN[token]) return "push";
  if (CLOSE[token]) return "pop";
  return "skip";
}

function newExpression() {
  let next = Math.floor(Math.random() * EXPRESSIONS.length);
  if (EXPRESSIONS.length > 1 && next === c3.exprIndex) next = (next + 1) % EXPRESSIONS.length;
  c3.exprIndex = next;
  c3.tokens = EXPRESSIONS[next].replace(/\s+/g, "").split("");
  c3.idx = 0;
  c3.stack = [];
  c3.correctSteps = 0;
  c3.wrongSteps = 0;
  c3.mismatch = null;
  c3.finished = false;
  c3.verdictGiven = false;
  c3.log = [];
  stepFeedback(null);
  renderCase3();
}

function stepFeedback(kind, text = "") {
  const el = document.getElementById("case3-step-feedback");
  if (!el) return;
  if (!kind) {
    el.className = "hidden";
    return;
  }
  const cls = kind === "ok"
    ? "bg-secondary-container/40 text-on-secondary-container"
    : kind === "warn" ? "bg-tertiary-fixed/50 text-on-tertiary-fixed" : "bg-error-container/50 text-error";
  el.className = `font-label-md text-[11px] px-3 py-2 rounded-lg leading-snug ${cls}`;
  el.textContent = text;
}

function renderCase3() {
  const tokensEl = document.getElementById("case3-tokens");
  if (tokensEl) {
    tokensEl.innerHTML = c3.tokens.map((t, i) => {
      let cls = "bg-white/10 text-on-primary-container";
      if (i < c3.idx) cls = "bg-secondary/40 text-white";
      if (c3.mismatch && i === c3.mismatch.at) cls = "bg-error text-on-error ring-2 ring-error-container";
      else if (i === c3.idx && !c3.finished) cls = "bg-tertiary-fixed-dim text-on-tertiary-fixed ring-2 ring-tertiary-fixed scale-110";
      const isBracket = OPEN[t] || CLOSE[t];
      return `<span class="min-w-[30px] h-9 px-2 rounded-lg font-code-block ${isBracket ? "text-base font-black" : "text-sm font-semibold"} flex items-center justify-center transition-all ${cls}">${escapeHtml(t)}</span>`;
    }).join("");
  }

  const current = document.getElementById("case3-current");
  if (current) current.textContent = c3.finished ? "selesai" : (c3.tokens[c3.idx] || "-");

  const stackEl = document.getElementById("case3-stack");
  if (stackEl) {
    if (c3.stack.length === 0) {
      stackEl.innerHTML = `<span class="m-auto font-label-md text-[11px] text-on-surface-variant/70">Stack kosong</span>`;
    } else {
      stackEl.innerHTML = c3.stack.map((t, i) => {
        const top = i === c3.stack.length - 1;
        return `<div class="w-full py-1.5 px-3 rounded-lg flex items-center justify-between font-code-block text-xs ${top ? "bg-secondary text-on-secondary font-bold ring-2 ring-secondary-container" : "bg-surface-container text-primary"}">
          <span>[${i}]</span><span class="text-base font-black">${escapeHtml(t)}</span><span class="text-[10px]">${top ? "TOP" : ""}</span>
        </div>`;
      }).join("");
    }
  }
  const sizeEl = document.getElementById("case3-stack-size");
  if (sizeEl) sizeEl.textContent = `${c3.stack.length} elemen`;

  const logEl = document.getElementById("case3-log");
  if (logEl) {
    logEl.innerHTML = c3.log.length
      ? c3.log.map((l, i) => `<li><span class="text-tertiary-fixed-dim">${String(i + 1).padStart(2, "0")}</span> ${escapeHtml(l)}</li>`).join("")
      : `<li class="opacity-70">Belum ada langkah. Mulai dari karakter pertama.</li>`;
    logEl.scrollTop = logEl.scrollHeight;
  }

  const actions = document.getElementById("case3-actions");
  if (actions) {
    actions.querySelectorAll("button").forEach(b => {
      b.disabled = c3.finished;
      b.classList.toggle("opacity-40", c3.finished);
      b.classList.toggle("cursor-not-allowed", c3.finished);
    });
  }

  const verdict = document.getElementById("case3-verdict");
  if (verdict) {
    verdict.classList.toggle("hidden", !c3.finished);
    verdict.classList.toggle("flex", c3.finished);
    verdict.querySelectorAll("button").forEach(b => {
      b.disabled = c3.verdictGiven;
      b.classList.toggle("opacity-50", c3.verdictGiven);
    });
  }

  const preview = document.getElementById("case3-selection-preview");
  if (preview) {
    preview.innerHTML = `Langkah benar: <strong class="text-secondary">${c3.correctSteps}</strong> &bull; Langkah keliru: <strong class="text-error">${c3.wrongSteps}</strong> &bull; Karakter: ${Math.min(c3.idx, c3.tokens.length)}/${c3.tokens.length}`;
  }
}

function onCase3Action(action) {
  if (c3.finished) return;
  const token = c3.tokens[c3.idx];
  const expected = expectedAction(token);

  if (action !== expected) {
    c3.wrongSteps++;
    const hints = {
      push: `'${token}' adalah kurung BUKA, jadi harus disimpan dulu dengan PUSH ke Stack.`,
      pop: `'${token}' adalah kurung TUTUP, jadi harus POP elemen TOP lalu dicocokkan pasangannya.`,
      skip: `'${token}' bukan tanda kurung (operand/operator), jadi cukup dilewati tanpa mengubah Stack.`
    };
    stepFeedback("err", `Belum tepat. ${hints[expected]}`);
    renderCase3();
    return;
  }

  c3.correctSteps++;
  if (expected === "push") {
    c3.stack.push(token);
    c3.log.push(`'${token}' → PUSH, TOP = '${token}'`);
    stepFeedback("ok", `Tepat! '${token}' disimpan di TOP sambil menunggu pasangan penutupnya.`);
  } else if (expected === "skip") {
    c3.log.push(`'${token}' → dilewati`);
    stepFeedback("ok", `Tepat! '${token}' bukan tanda kurung, Stack tidak berubah.`);
  } else {
    const top = c3.stack.length ? c3.stack[c3.stack.length - 1] : null;
    if (top === CLOSE[token]) {
      c3.stack.pop();
      c3.log.push(`'${token}' → POP '${top}' (cocok ✓)`);
      stepFeedback("ok", `Tepat! '${top}' di TOP berpasangan dengan '${token}', lalu dikeluarkan.`);
    } else {
      c3.mismatch = { at: c3.idx, found: token, expected: top ? OPEN[top] : null };
      c3.log.push(top
        ? `'${token}' → POP '${top}' TIDAK cocok ✗ (seharusnya '${OPEN[top]}')`
        : `'${token}' → POP gagal, Stack kosong ✗`);
      stepFeedback("warn", top
        ? `Ditemukan masalah: TOP berisi '${top}', tetapi kurung tutupnya '${token}'. Penelusuran berhenti di sini.`
        : `Ditemukan masalah: ada kurung tutup '${token}' padahal Stack kosong. Penelusuran berhenti di sini.`);
      c3.idx++;
      c3.finished = true;
      renderCase3();
      return;
    }
  }
  c3.idx++;
  if (c3.idx >= c3.tokens.length) {
    c3.finished = true;
    c3.log.push(c3.stack.length ? `Akhir ekspresi: Stack masih berisi ${c3.stack.length} elemen` : "Akhir ekspresi: Stack kosong");
    stepFeedback("warn", "Semua karakter sudah ditelusuri. Perhatikan isi Stack, lalu tentukan kesimpulanmu.");
  }
  renderCase3();
}

function onCase3Verdict(verdict) {
  if (!c3.finished || c3.verdictGiven) return;
  c3.verdictGiven = true;
  const balanced = !c3.mismatch && c3.stack.length === 0;
  const userSaysBalanced = verdict === "seimbang";
  const correct = balanced === userSaysBalanced;
  const expr = EXPRESSIONS[c3.exprIndex];
  const result = recordChallengeAttempt("case3", correct, `Ekspresi ${expr} • langkah keliru: ${c3.wrongSteps}`);
  syncLearningProgress();
  renderCase3();

  let reason;
  if (c3.mismatch) {
    reason = c3.mismatch.expected
      ? `Ekspresi "${expr}" TIDAK seimbang: kurung tutup '${c3.mismatch.found}' bertemu TOP yang membutuhkan '${c3.mismatch.expected}'.`
      : `Ekspresi "${expr}" TIDAK seimbang: muncul kurung tutup '${c3.mismatch.found}' saat Stack kosong.`;
  } else if (c3.stack.length) {
    reason = `Ekspresi "${expr}" TIDAK seimbang: masih ada ${c3.stack.length} kurung buka tersisa di Stack tanpa pasangan.`;
  } else {
    reason = `Ekspresi "${expr}" SEIMBANG: setiap kurung tutup cocok dengan TOP dan Stack kosong di akhir penelusuran.`;
  }

  if (correct) {
    updateBadge("case3");
    showFeedbackModal({
      status: "success",
      title: "Tepat! Kesimpulanmu Benar",
      message: `${reason} Kamu menelusuri dengan ${c3.correctSteps} langkah benar dan ${c3.wrongSteps} langkah keliru.`,
      xpEarned: result.xp,
      caseId: "case3"
    });
  } else {
    showFeedbackModal({
      status: "error",
      title: "Coba Analisis Lagi",
      message: reason,
      hint: "Ekspresi seimbang hanya jika SETIAP kurung tutup cocok dengan TOP dan Stack benar-benar kosong di akhir. Klik \"Ganti Ekspresi Baru\" untuk mencoba lagi."
    });
  }
}

// ==========================================================================
// KASUS 4: SUSUN LANGKAH ALGORITMA LOKET BIOSKOP
// ==========================================================================
const STEPS = [
  { id: "s1", text: "Siapkan antrean kosong: penunjuk FRONT dan REAR belum menunjuk siapa pun." },
  { id: "s2", text: "Setiap penonton yang datang di-ENQUEUE ke posisi REAR (belakang antrean)." },
  { id: "s3", text: "Periksa apakah antrean kosong (isEmpty) sebelum petugas melayani." },
  { id: "s4", text: "Jika tidak kosong, ambil penonton terdepan dari posisi FRONT dengan DEQUEUE." },
  { id: "s5", text: "Serahkan tiket kepada penonton yang baru saja di-DEQUEUE." },
  { id: "s6", text: "Ulangi pemeriksaan dan pelayanan sampai antrean kosong atau loket ditutup." },
  { id: "d1", text: "Layani penonton yang paling akhir datang (REAR) lebih dulu agar antrean cepat berkurang.", decoy: true },
  { id: "d2", text: "PUSH penonton ke puncak tumpukan, lalu POP penonton teratas untuk dilayani.", decoy: true }
];
const CORRECT_ORDER = ["s1", "s2", "s3", "s4", "s5", "s6"];
const SLOT_COUNT = 6;

const c4 = {
  bankOrder: [],
  slots: new Array(SLOT_COUNT).fill(null),
  checked: false
};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function stepText(id) {
  return (STEPS.find(s => s.id === id) || {}).text || "";
}

function placeStep(id, slotIndex = null) {
  if (c4.slots.includes(id)) return;
  const target = slotIndex !== null && c4.slots[slotIndex] === null ? slotIndex : c4.slots.indexOf(null);
  if (target === -1) {
    if (window.showAppToast) window.showAppToast("Keenam slot sudah terisi. Klik langkah di slot untuk mengembalikannya.", "warning");
    return;
  }
  c4.slots[target] = id;
  c4.checked = false;
  renderCase4();
}

function removeStep(slotIndex) {
  c4.slots[slotIndex] = null;
  c4.checked = false;
  renderCase4();
}

function renderCase4() {
  const bank = document.getElementById("case4-bank");
  if (bank) {
    const available = c4.bankOrder.filter(id => !c4.slots.includes(id));
    bank.innerHTML = available.length
      ? available.map(id => `
        <button type="button" draggable="true" data-step-id="${id}" class="w-full text-left px-3 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 hover:border-secondary hover:bg-secondary-container/10 text-xs text-on-surface shadow-xs transition flex items-start gap-2 cursor-grab active:cursor-grabbing">
          <span class="material-symbols-outlined text-base text-on-surface-variant shrink-0">drag_indicator</span>
          <span class="leading-snug">${escapeHtml(stepText(id))}</span>
        </button>`).join("")
      : `<span class="m-auto py-6 font-label-md text-[11px] text-on-surface-variant">Semua kartu sudah ditempatkan.</span>`;
    bank.querySelectorAll("[data-step-id]").forEach(btn => {
      btn.addEventListener("click", () => placeStep(btn.dataset.stepId));
      btn.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/plain", btn.dataset.stepId);
        e.dataTransfer.effectAllowed = "move";
      });
    });
  }

  const slotsEl = document.getElementById("case4-slots");
  if (slotsEl) {
    slotsEl.innerHTML = c4.slots.map((id, i) => {
      let ring = "border-dashed border-outline-variant/70 bg-surface-container-low";
      let icon = "";
      if (id) ring = "border-solid border-secondary/50 bg-surface-container-lowest";
      if (c4.checked && id) {
        const ok = CORRECT_ORDER[i] === id;
        ring = ok ? "border-solid border-secondary bg-secondary-container/30 ring-1 ring-secondary" : "border-solid border-error bg-error-container/40 ring-1 ring-error";
        icon = `<span class="material-symbols-outlined text-base ${ok ? "text-secondary" : "text-error"} shrink-0">${ok ? "check_circle" : "cancel"}</span>`;
      }
      return `
        <li data-slot="${i}" class="min-h-[48px] rounded-lg border-2 ${ring} flex items-center gap-2 px-2.5 py-2 transition">
          <span class="w-6 h-6 rounded-md bg-primary text-on-primary font-code-block text-[11px] font-bold flex items-center justify-center shrink-0">${i + 1}</span>
          ${id
            ? `<button type="button" data-remove-slot="${i}" title="Kembalikan ke bank" class="flex-1 text-left text-xs text-on-surface leading-snug cursor-pointer">${escapeHtml(stepText(id))}</button>${icon}`
            : `<span class="flex-1 font-label-md text-[11px] text-on-surface-variant/70">Taruh langkah ke-${i + 1} di sini</span>`}
        </li>`;
    }).join("");
    slotsEl.querySelectorAll("[data-remove-slot]").forEach(b => {
      b.addEventListener("click", () => removeStep(Number(b.dataset.removeSlot)));
    });
    slotsEl.querySelectorAll("[data-slot]").forEach(li => {
      li.addEventListener("dragover", e => {
        e.preventDefault();
        li.classList.add("ring-2", "ring-tertiary-fixed-dim");
      });
      li.addEventListener("dragleave", () => li.classList.remove("ring-2", "ring-tertiary-fixed-dim"));
      li.addEventListener("drop", e => {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain");
        const idx = Number(li.dataset.slot);
        if (id && !c4.slots.includes(id)) {
          if (c4.slots[idx] !== null) c4.slots[idx] = null;
          placeStep(id, idx);
        }
      });
    });
  }

  const filled = c4.slots.filter(Boolean).length;
  const preview = document.getElementById("case4-selection-preview");
  if (preview) preview.innerHTML = `Slot terisi: <strong class="text-primary">${filled}/${SLOT_COUNT}</strong> langkah`;
}

function checkCase4() {
  const filled = c4.slots.filter(Boolean).length;
  if (filled < SLOT_COUNT) {
    showFeedbackModal({
      status: "incomplete",
      title: "Urutan Belum Lengkap",
      message: `Baru ${filled} dari ${SLOT_COUNT} slot yang terisi. Lengkapi semua slot sebelum memeriksa urutan algoritma.`
    });
    return;
  }
  c4.checked = true;
  const correctPositions = c4.slots.filter((id, i) => CORRECT_ORDER[i] === id).length;
  const usedDecoy = c4.slots.some(id => (STEPS.find(s => s.id === id) || {}).decoy);
  const allCorrect = correctPositions === SLOT_COUNT;
  const result = recordChallengeAttempt("case4", allCorrect, `${correctPositions}/${SLOT_COUNT} posisi tepat${usedDecoy ? " • memakai langkah pengecoh" : ""}`);
  syncLearningProgress();
  renderCase4();

  if (allCorrect) {
    updateBadge("case4");
    showFeedbackModal({
      status: "success",
      title: "Tepat! Algoritma Antreanmu Runtut",
      message: "Algoritma loket bioskop bekerja dengan prinsip FIFO: antrean disiapkan, penonton masuk lewat REAR (ENQUEUE), loket memeriksa isEmpty, melayani penonton di FRONT (DEQUEUE), menyerahkan tiket, lalu mengulang sampai antrean habis.",
      xpEarned: result.xp,
      caseId: "case4"
    });
  } else {
    showFeedbackModal({
      status: "error",
      title: "Coba Analisis Lagi",
      message: `${correctPositions} dari ${SLOT_COUNT} langkah sudah berada di posisi yang tepat (ditandai hijau).${usedDecoy ? " Kamu juga masih memakai langkah pengecoh." : ""}`,
      hint: "Mulailah dari menyiapkan antrean, lalu penonton masuk (ENQUEUE di REAR), periksa isEmpty, layani dari FRONT (DEQUEUE), serahkan tiket, dan ulangi. Langkah yang melayani dari REAR atau memakai PUSH/POP adalah pengecoh."
    });
  }
}

// ==========================================================================
// STATUS BADGE & LOG PERCOBAAN
// ==========================================================================
function updateBadge(caseId) {
  const badge = document.getElementById(`${caseId}-status-badge`);
  if (!badge) return;
  badge.className = "font-label-md text-xs font-bold text-secondary bg-secondary-container/40 border border-secondary/40 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1";
  badge.innerHTML = `<span class="material-symbols-outlined text-xs">verified</span> TERSELESAIKAN`;
}

function renderLog() {
  const state = computeState();
  const p = getProgress();
  const overall = document.getElementById("log-overall-rate");
  if (overall) overall.textContent = `${state.challengeSuccessRate}% (${state.challengeCorrect}/${state.challengeAttempts})`;

  const cards = document.getElementById("log-case-cards");
  if (cards) {
    cards.innerHTML = Object.entries(CASE_META).map(([id, meta]) => {
      const c = p.challenges[id] || { attempts: 0, correct: 0, solvedAt: null };
      const rate = c.attempts ? Math.round((c.correct / c.attempts) * 100) : 0;
      return `
        <div class="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full ${meta.type === "Stack" ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-fixed text-on-tertiary-fixed"} font-bold">${meta.type}</span>
            <span class="font-label-md text-[10px] font-bold ${c.solvedAt ? "text-secondary" : "text-on-surface-variant"}">${c.solvedAt ? "✓ TUNTAS" : (c.attempts ? "BELUM TUNTAS" : "BELUM DICOBA")}</span>
          </div>
          <a href="#section-${id}" data-jump-case="${id}" class="font-headline-md text-xs font-bold text-primary leading-snug hover:text-secondary">${escapeHtml(meta.title)}</a>
          <div class="flex items-end justify-between">
            <span class="font-display-lg text-2xl font-extrabold ${c.solvedAt ? "text-secondary" : "text-primary"} leading-none">${rate}%</span>
            <span class="font-label-md text-[10px] text-on-surface-variant">${c.correct} benar / ${c.attempts} percobaan</span>
          </div>
          <div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div class="h-full bg-secondary rounded-full" style="width: ${rate}%;"></div>
          </div>
        </div>`;
    }).join("");
    cards.querySelectorAll("[data-jump-case]").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const id = link.dataset.jumpCase;
        const cat = (CASE_META[id] && CASE_META[id].type === "Queue") ? "queue" : "stack";
        switchChallengeTab(cat, { scrollTargetId: `section-${id}` });
      });
    });
  }

  const tbody = document.getElementById("log-recent-tbody");
  if (tbody) {
    const recent = (p.attemptsLog || []).slice(-12).reverse();
    tbody.innerHTML = recent.length
      ? recent.map(a => `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="py-2.5 px-4 font-code-block text-on-surface-variant whitespace-nowrap">${escapeHtml(formatDateTime(a.ts))}</td>
          <td class="py-2.5 px-4 font-semibold text-primary">${escapeHtml((CASE_META[a.caseId] || {}).title || a.caseId)}</td>
          <td class="py-2.5 px-4">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${a.correct ? "bg-secondary-container text-on-secondary-container" : "bg-error-container text-error"}">
              <span class="material-symbols-outlined text-xs">${a.correct ? "check_circle" : "cancel"}</span>${a.correct ? "Benar" : "Keliru"}
            </span>
          </td>
          <td class="py-2.5 px-4 text-on-surface-variant">${escapeHtml(a.detail || "-")}</td>
        </tr>`).join("")
      : `<tr><td colspan="4" class="py-6 text-center font-label-md text-[11px] text-on-surface-variant">Belum ada percobaan. Kerjakan salah satu kasus di atas untuk mulai mencatat log.</td></tr>`;
  }
}

// ==========================================================================
// INISIALISASI
// ==========================================================================
function init() {
  if (document.getElementById("section-case3")) {
    document.querySelectorAll("[data-case3-action]").forEach(b => b.addEventListener("click", () => onCase3Action(b.dataset.case3Action)));
    document.querySelectorAll("[data-case3-verdict]").forEach(b => b.addEventListener("click", () => onCase3Verdict(b.dataset.case3Verdict)));
    const btnNew = document.getElementById("btn-case3-new");
    if (btnNew) btnNew.addEventListener("click", newExpression);
    newExpression();
  }
  if (document.getElementById("section-case4")) {
    c4.bankOrder = shuffle(STEPS.map(s => s.id));
    const reset = document.getElementById("btn-case4-reset");
    if (reset) reset.addEventListener("click", () => {
      c4.slots = new Array(SLOT_COUNT).fill(null);
      c4.checked = false;
      c4.bankOrder = shuffle(STEPS.map(s => s.id));
      renderCase4();
    });
    const submit = document.getElementById("btn-submit-case4");
    if (submit) submit.addEventListener("click", checkCase4);
    renderCase4();
  }
  const p = getProgress();
  ["case3", "case4"].forEach(id => { if (p.challenges[id] && p.challenges[id].solvedAt) updateBadge(id); });
  renderLog();
  window.addEventListener("rl:progress", renderLog);
}

init();
