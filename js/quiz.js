/**
 * RUANG LOGIKA — Mesin Evaluasi Kuis Interaktif Berpikir Komputasional (js/quiz.js)
 * Otomatisasi Perhitungan Skor, Validasi Jawaban (Opsi A-E), dan Sinkronisasi Firestore / LocalStorage
 * Pengembang: Yusuf Nurul Huda
 * Warna Utama: #17324D, #22A699, #F4B942, #F5F7FA
 */

import { saveQuizScoreToFirestore } from "./db.js";
import { KKM } from "./store.js";
import { recordQuizXp, QUIZ_SETS, quizStats, computeState } from "./progress.js";
import { QUIZ_BANK } from "./quiz-bank.js";

// Jawaban sementara disimpan di sessionStorage agar tidak hilang saat halaman dimuat ulang
const SESSION_KEY = "rl_quiz_session_v1";

function persistQuizSession() {
  try {
    if (quizState.isFinished) {
      sessionStorage.removeItem(SESSION_KEY);
      return;
    }
    if (!quizState.quizId) return;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      quizId: quizState.quizId,
      answers: quizState.userAnswers,
      currentIndex: quizState.currentIndex,
      timeSpentSeconds: quizState.timeSpentSeconds,
      total: quizState.questions.length
    }));
  } catch (e) { /* abaikan */ }
}

function readSavedSession() {
  try {
    const data = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    return data && data.quizId && QUIZ_BANK[data.quizId] ? data : null;
  } catch (e) {
    return null;
  }
}

function restoreQuizSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || data.quizId !== quizState.quizId || data.total !== quizState.questions.length) return false;
    quizState.userAnswers = data.answers || {};
    quizState.currentIndex = Math.min(Number(data.currentIndex) || 0, quizState.questions.length - 1);
    quizState.timeSpentSeconds = Number(data.timeSpentSeconds) || 0;
    return Object.keys(quizState.userAnswers).length > 0 || quizState.timeSpentSeconds > 0;
  } catch (e) {
    return false;
  }
}

function clearQuizSession() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* abaikan */ }
}

// Helper Sanitasi HTML agar bebas ReferenceError dan XSS
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

// Bank soal per materi ada di js/quiz-bank.js (5 soal per uji kompetensi)
export const QUIZ_QUESTIONS = QUIZ_BANK;

// State Global Kuis dengan Fallback Bank Soal
export const quizState = {
  quizId: null,
  set: null,
  questions: [],
  currentIndex: 0,
  userAnswers: {}, // index soal (0..7) -> index opsi (0..4 untuk A..E)
  timeSpentSeconds: 0,
  timerInterval: null,
  isFinished: false,
  currentUser: null
};

// Inisialisasi Kuis secara Sinkron saat DOM siap (Mencegah tersangkut di status loading)
function runQuizBootstrapper() {
  initQuizEngine();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", runQuizBootstrapper);
} else {
  runQuizBootstrapper();
}

/**
 * 1. INISIALISASI MESIN KUIS
 * Render soal ke DOM secara instan dan sinkron
 */
export function initQuizEngine() {
  if (!document.getElementById("quiz-active-panel")) return;
  setupNavigationButtons();
  const restartBtn = document.getElementById("btn-restart-quiz");
  if (restartBtn) restartBtn.onclick = () => restartQuiz();
  const chooseBtn = document.getElementById("btn-quiz-choose");
  if (chooseBtn) chooseBtn.onclick = () => showSelectScreen();
  const backBtn = document.getElementById("btn-quiz-back");
  if (backBtn) backBtn.onclick = () => {
    const answered = Object.keys(quizState.userAnswers).length;
    if (answered > 0 && !window.confirm(`Jawabanmu (${answered} soal) belum dikirim dan akan dihapus. Kembali ke daftar materi?`)) return;
    clearQuizSession();
    showSelectScreen();
  };
  window.addEventListener("rl:quiz", () => {
    const panel = document.getElementById("quiz-select-panel");
    if (panel && !panel.classList.contains("hidden")) renderSelectScreen();
  });

  // Melanjutkan uji yang belum dikirim (misalnya setelah halaman dimuat ulang)
  const saved = readSavedSession();
  if (saved) {
    startTest(saved.quizId, { resume: true });
    return;
  }
  showSelectScreen();
}

function setHeader(label, title, subtitle) {
  const l = document.getElementById("quiz-header-label");
  const t = document.getElementById("quiz-header-title");
  const g = document.getElementById("quiz-user-greeting");
  if (l) l.textContent = label;
  if (t) t.textContent = title;
  if (g) g.textContent = subtitle;
}

function showPanel(name) {
  const panels = { select: "quiz-select-panel", active: "quiz-active-panel", result: "quiz-result-panel" };
  Object.entries(panels).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", key !== name);
  });
  const metrics = document.getElementById("quiz-metrics");
  if (metrics) {
    metrics.classList.toggle("hidden", name !== "active");
    metrics.classList.toggle("flex", name === "active");
  }
}

/** Layar 1: daftar materi yang dapat diuji */
export function showSelectScreen() {
  clearInterval(quizState.timerInterval);
  quizState.quizId = null;
  quizState.set = null;
  quizState.userAnswers = {};
  quizState.isFinished = false;
  showPanel("select");
  setHeader("Kuis & Evaluasi", "Pilih Materi Uji Kompetensi",
    `Setiap materi diuji dengan 5 soal. Capai skor minimal ${KKM} pada setiap uji inti untuk membuka sertifikat kompetensi.`);
  renderSelectScreen();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSelectScreen() {
  const list = document.getElementById("quiz-select-list");
  const summary = document.getElementById("quiz-select-summary");
  if (!list) return;
  const stats = quizStats();
  const state = computeState();
  const enrichmentLocked = state.modules[3].locked;

  if (summary) {
    const box = (icon, label, value, note) => `
      <div class="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 shadow-sm flex items-center gap-4">
        <span class="w-11 h-11 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined">${icon}</span>
        </span>
        <div class="flex flex-col min-w-0">
          <span class="font-label-md text-[11px] uppercase tracking-wider text-on-surface-variant">${label}</span>
          <span class="font-headline-lg text-xl font-bold text-primary leading-tight">${value}</span>
          <span class="font-body-sm text-[11px] text-on-surface-variant">${note}</span>
        </div>
      </div>`;
    summary.innerHTML =
      box("task_alt", "Uji Inti Tuntas", `${stats.corePassed} / ${stats.coreTotal}`, stats.passed ? "Sertifikat sudah terbuka" : `Semua uji inti ≥ ${KKM} untuk sertifikat`) +
      box("grade", "Nilai Akhir", stats.finalScore === null ? "–" : `${stats.finalScore}`, "Rata-rata skor terbaik uji inti") +
      box("history", "Percobaan", `${stats.count}`, "Total uji yang sudah dikirim");
  }

  list.innerHTML = QUIZ_SETS.map(set => {
    const t = stats.perTest[set.id];
    const locked = !set.core && enrichmentLocked;
    const status = locked
      ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold"><span class="material-symbols-outlined text-xs">lock</span>Terkunci</span>`
      : t.passed
        ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold"><span class="material-symbols-outlined text-xs">verified</span>Tuntas • ${t.best}</span>`
        : t.attempts
          ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">Belum tuntas • ${t.best}</span>`
          : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold">Belum dikerjakan</span>`;
    const action = locked
      ? `<a href="materi.html#pengayaan" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-high text-on-surface-variant font-headline-md text-xs font-bold">Terbuka setelah Modul 2 &amp; 3 tuntas</a>`
      : `<button type="button" data-start-quiz="${set.id}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl ${t.passed ? "bg-surface-container-high text-primary" : "bg-primary text-on-primary"} font-headline-md text-xs font-bold hover:opacity-90 transition cursor-pointer">
          <span class="material-symbols-outlined text-base">${t.attempts ? "replay" : "play_arrow"}</span>${t.attempts ? "Ulangi Uji" : "Mulai Uji"}</button>`;
    return `
      <article id="${set.id}" class="bg-surface-container-lowest rounded-2xl p-6 border ${t.passed ? "border-secondary/40" : "border-outline-variant/30"} shadow-sm flex flex-col gap-4 scroll-mt-24 ${locked ? "opacity-70" : ""}">
        <div class="flex items-start justify-between gap-3">
          <span class="w-11 h-11 rounded-xl ${set.core ? "bg-primary text-tertiary-fixed-dim" : "bg-tertiary-fixed-dim text-on-tertiary-fixed"} flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined">${set.icon}</span>
          </span>
          <div class="flex flex-wrap justify-end gap-1.5 font-label-md text-[11px]">
            ${set.core ? "" : `<span class="px-2 py-0.5 rounded-full bg-tertiary-fixed-dim/30 text-on-tertiary-fixed font-bold">Pengayaan</span>`}
            ${status}
          </div>
        </div>
        <div class="flex flex-col gap-1">
          <span class="font-label-md text-xs text-secondary font-bold uppercase tracking-wider">Uji Kompetensi ${set.no}</span>
          <h2 class="font-headline-lg text-lg font-bold text-primary leading-snug">${escapeHtml(set.title)}</h2>
          <p class="font-body-sm text-xs text-on-surface-variant">${escapeHtml(set.scope)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-label-md text-[11px] text-on-surface-variant">
          <span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-sm">quiz</span>5 soal pilihan ganda</span>
          <span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-sm">flag</span>KKM ${KKM}</span>
          ${t.attempts ? `<span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-sm">history</span>${t.attempts}× dikerjakan</span>` : ""}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1 mt-auto">
          ${action}
          <a href="${set.link}" class="inline-flex items-center gap-1 font-headline-md text-xs font-bold text-secondary hover:underline">
            <span class="material-symbols-outlined text-base">menu_book</span>Pelajari materinya
          </a>
        </div>
      </article>`;
  }).join("");
  list.querySelectorAll("[data-start-quiz]").forEach(btn => btn.addEventListener("click", () => startTest(btn.dataset.startQuiz)));

  // Tautan langsung ke kartu tertentu (misalnya kuis.html#uk-2)
  const hash = window.location.hash.slice(1);
  if (hash && QUIZ_BANK[hash]) {
    const card = document.getElementById(hash);
    if (card) {
      card.classList.add("ring-2", "ring-secondary");
      setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "center" }), 200);
    }
  }
}

/** Layar 2: mulai mengerjakan uji untuk satu materi */
export function startTest(quizId, { resume = false } = {}) {
  const set = QUIZ_SETS.find(q => q.id === quizId);
  if (!set || !QUIZ_BANK[quizId]) return;
  if (!set.core && computeState().modules[3].locked) return;
  quizState.quizId = quizId;
  quizState.set = set;
  quizState.questions = QUIZ_BANK[quizId];
  quizState.currentIndex = 0;
  quizState.userAnswers = {};
  quizState.timeSpentSeconds = 0;
  quizState.isFinished = false;
  const restored = resume ? restoreQuizSession() : (clearQuizSession(), false);

  showPanel("active");
  setHeader(`Uji Kompetensi ${set.no}`, set.title, `${set.scope} • ${quizState.questions.length} soal • KKM ${KKM}`);
  renderCurrentQuestion();
  startQuizTimer(restored);
  if (restored && window.showAppToast) {
    window.showAppToast(`Melanjutkan Uji Kompetensi ${set.no}: ${Object.keys(quizState.userAnswers).length} jawaban sebelumnya dipulihkan.`, "info", "history");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Timer pengerjaan kuis
 */
function startQuizTimer(keepTime = false) {
  const timerDisplay = document.getElementById("quiz-timer-display");
  if (!timerDisplay) return;

  clearInterval(quizState.timerInterval);
  if (!keepTime) quizState.timeSpentSeconds = 0;
  const show = () => {
    const m = Math.floor(quizState.timeSpentSeconds / 60);
    const sec = quizState.timeSpentSeconds % 60;
    timerDisplay.textContent = `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };
  show();

  quizState.timerInterval = setInterval(() => {
    if (quizState.isFinished) {
      clearInterval(quizState.timerInterval);
      return;
    }
    quizState.timeSpentSeconds++;
    const minutes = Math.floor(quizState.timeSpentSeconds / 60);
    const seconds = quizState.timeSpentSeconds % 60;
    timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    if (quizState.timeSpentSeconds % 5 === 0) persistQuizSession();
  }, 1000);
}

/**
 * 2. RENDER PERTANYAAN AKTIF KE DOM
 */
export function renderCurrentQuestion() {
  const q = quizState.questions[quizState.currentIndex];
  const total = quizState.questions.length;

  const progressBar = document.getElementById("quiz-progress-bar");
  const progressText = document.getElementById("quiz-progress-text");
  const questionNumberEl = document.getElementById("quiz-question-number");
  const questionTopicEl = document.getElementById("quiz-question-topic");
  const questionTextEl = document.getElementById("quiz-question-text");
  const optionsContainer = document.getElementById("quiz-options-container");

  // Progress Bar & Soal Info
  const progressPercent = ((quizState.currentIndex + 1) / total) * 100;
  if (progressBar) progressBar.style.width = `${progressPercent}%`;
  if (progressText) progressText.textContent = `Soal ${quizState.currentIndex + 1} dari ${total}`;
  if (questionNumberEl) questionNumberEl.textContent = `${String(quizState.currentIndex + 1).padStart(2, "0")}`;
  if (questionTopicEl) questionTopicEl.textContent = q.topic;
  if (questionTextEl) questionTextEl.textContent = q.question;

  // Render Pilihan Jawaban A, B, C, D, E
  if (optionsContainer) {
    optionsContainer.innerHTML = "";
    const selectedAnswer = quizState.userAnswers[quizState.currentIndex];

    q.options.forEach((optText, optIndex) => {
      const optionLetter = String.fromCharCode(65 + optIndex); // A, B, C, D, E
      const isSelected = selectedAnswer === optIndex;

      const optButton = document.createElement("button");
      optButton.type = "button";
      optButton.className = `w-full p-4 rounded-xl border text-left transition-all duration-200 flex items-start gap-3.5 group cursor-pointer ${
        isSelected 
          ? "border-secondary bg-secondary-container/20 shadow-sm ring-2 ring-secondary" 
          : "border-outline-variant/40 bg-surface-container-low hover:border-secondary/60 hover:bg-surface-container"
      }`;

      optButton.innerHTML = `
        <div class="w-8 h-8 rounded-lg flex items-center justify-center font-code-block font-bold text-xs shrink-0 transition-colors ${
          isSelected 
            ? "bg-secondary text-on-secondary shadow-xs" 
            : "bg-surface-container-high text-primary group-hover:bg-secondary group-hover:text-on-secondary"
        }">
          ${optionLetter}
        </div>
        <div class="flex-1 pt-1 text-xs sm:text-sm font-medium leading-relaxed ${isSelected ? "text-primary font-bold" : "text-on-surface"}">
          ${escapeHtml(optText)}
        </div>
        <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 transition-colors ${
          isSelected ? "border-secondary bg-secondary text-on-secondary" : "border-outline-variant/60 group-hover:border-secondary"
        }">
          ${isSelected ? '<span class="material-symbols-outlined text-sm font-bold">check</span>' : ''}
        </div>
      `;

      optButton.addEventListener("click", () => {
        selectOption(optIndex);
      });

      optionsContainer.appendChild(optButton);
    });
  }

  // Update State Tombol & Palet Soal
  updateNavigationState();
  renderQuestionPillNavigator();
  persistQuizSession();
}

/**
 * Handle Pemilihan Opsi
 */
function selectOption(optionIndex) {
  quizState.userAnswers[quizState.currentIndex] = optionIndex;
  renderCurrentQuestion();
}

/**
 * Render Palet Nomor Soal (1 .. 8)
 */
function renderQuestionPillNavigator() {
  const container = document.getElementById("quiz-number-pills");
  if (!container) return;

  container.innerHTML = "";
  quizState.questions.forEach((_, idx) => {
    const isAnswered = quizState.userAnswers[idx] !== undefined;
    const isCurrent = quizState.currentIndex === idx;

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = `w-8 h-8 sm:w-9 sm:h-9 rounded-xl font-code-block text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
      isCurrent 
        ? "bg-primary-container text-tertiary-fixed-dim ring-2 ring-secondary shadow-sm scale-105" 
        : isAnswered 
          ? "bg-secondary text-on-secondary shadow-xs" 
          : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
    }`;
    pill.textContent = idx + 1;
    pill.title = isAnswered ? `Soal ${idx + 1} (Sudah Dijawab)` : `Soal ${idx + 1} (Belum Dijawab)`;

    pill.addEventListener("click", () => {
      quizState.currentIndex = idx;
      renderCurrentQuestion();
    });

    container.appendChild(pill);
  });
}

/**
 * Pasang Listener Tombol Navigasi Sebelumnya, Selanjutnya, Selesai
 */
function setupNavigationButtons() {
  const prevBtn = document.getElementById("btn-prev-question");
  const nextBtn = document.getElementById("btn-next-question");
  const finishBtn = document.getElementById("btn-finish-quiz");

  if (prevBtn) {
    prevBtn.onclick = () => {
      if (quizState.currentIndex > 0) {
        quizState.currentIndex--;
        renderCurrentQuestion();
      }
    };
  }

  if (nextBtn) {
    nextBtn.onclick = () => {
      if (quizState.currentIndex < quizState.questions.length - 1) {
        quizState.currentIndex++;
        renderCurrentQuestion();
      }
    };
  }

  if (finishBtn) {
    finishBtn.onclick = () => {
      confirmAndSubmitQuiz();
    };
  }
}

/**
 * Update State Tombol Navigasi
 */
function updateNavigationState() {
  const prevBtn = document.getElementById("btn-prev-question");
  const nextBtn = document.getElementById("btn-next-question");
  const finishBtn = document.getElementById("btn-finish-quiz");

  const isFirst = quizState.currentIndex === 0;
  const isLast = quizState.currentIndex === quizState.questions.length - 1;

  if (prevBtn) {
    prevBtn.disabled = isFirst;
    prevBtn.classList.toggle("opacity-40", isFirst);
    prevBtn.classList.toggle("cursor-not-allowed", isFirst);
  }

  if (nextBtn) {
    nextBtn.classList.toggle("hidden", isLast);
  }

  if (finishBtn) {
    finishBtn.classList.toggle("hidden", !isLast);
  }
}

/**
 * 3. OTOMATISASI PERHITUNGAN SKOR & SINKRONISASI FIRESTORE
 */
async function confirmAndSubmitQuiz() {
  const total = quizState.questions.length;
  const answeredCount = Object.keys(quizState.userAnswers).length;

  if (answeredCount < total) {
    const confirmIncomplete = window.confirm(
      `Perhatian: Kamu baru menjawab ${answeredCount} dari total ${total} soal. Yakin ingin mengakhiri dan mengirimkan jawaban sekarang?`
    );
    if (!confirmIncomplete) return;
  }

  // Tandai selesai dan hentikan timer
  quizState.isFinished = true;
  clearInterval(quizState.timerInterval);

  // 1. Hitung Skor Otomatis: (Jawaban Benar / Total Soal) * 100
  let correctCount = 0;
  quizState.questions.forEach((q, idx) => {
    if (quizState.userAnswers[idx] === q.correctAnswer) {
      correctCount++;
    }
  });

  const wrongCount = total - correctCount;
  const finalScore = Math.round((correctCount / total) * 100);
  const isCompetent = finalScore >= KKM; // KKM Kriteria Ketuntasan
  const set = quizState.set || QUIZ_SETS[0];

  // 2. Simpan Riwayat ke Firestore & LocalStorage (progress collection)
  const saveStatusEl = document.getElementById("quiz-save-status");
  if (saveStatusEl) {
    saveStatusEl.innerHTML = `
      <div class="inline-flex items-center gap-2 text-on-surface-variant font-code-block text-xs">
        <span class="w-3.5 h-3.5 rounded-full border-2 border-secondary border-t-transparent animate-spin"></span>
        <span>Menyimpan nilai...</span>
      </div>
    `;
  }

  const payload = {
    quizId: set.id,
    quizTitle: `Uji Kompetensi ${set.no}: ${set.title}`,
    score: finalScore,
    totalQuestions: total,
    correctCount: correctCount,
    wrongCount: wrongCount,
    answers: quizState.userAnswers,
    timeSpentSeconds: quizState.timeSpentSeconds,
    passed: isCompetent
  };

  let saveResult = { success: false, mode: "local-demo" };
  try {
    saveResult = await saveQuizScoreToFirestore(payload);
  } catch (err) {
    console.warn("Gagal sinkronisasi skor ke Firestore:", err);
  }

  // Catat XP uji ke progres belajar (header & Peta Belajar ikut diperbarui)
  clearQuizSession();
  const xpEarned = recordQuizXp(set.id, finalScore, isCompetent);

  // 3. Tampilkan Result View
  renderQuizResultView(finalScore, correctCount, wrongCount, isCompetent, xpEarned, saveResult);
}

/**
 * 4. TAMPILAN RINGKASAN HASIL (RESULT VIEW BERDESAIN RUANG LOGIKA)
 */
function renderQuizResultView(score, correctCount, wrongCount, isCompetent, xpEarned, saveResult) {
  showPanel("result");
  const doneSet = quizState.set || QUIZ_SETS[0];
  setHeader(`Hasil Uji Kompetensi ${doneSet.no}`, doneSet.title, `${doneSet.scope} • KKM ${KKM}`);

  // Isi Komponen Hasil
  const scoreNumberEl = document.getElementById("result-score-number");
  const scoreBadgeEl = document.getElementById("result-score-badge");
  const scoreMsgEl = document.getElementById("result-score-message");
  const correctCountEl = document.getElementById("result-correct-count");
  const wrongCountEl = document.getElementById("result-wrong-count");
  const timeSpentEl = document.getElementById("result-time-spent");
  const saveStatusEl = document.getElementById("quiz-save-status");
  const xpBadgeContainer = document.getElementById("result-xp-reward-badge");

  if (scoreNumberEl) scoreNumberEl.textContent = score;
  if (correctCountEl) correctCountEl.textContent = `${correctCount} Soal`;
  if (wrongCountEl) wrongCountEl.textContent = `${wrongCount} Soal`;
  
  const minutes = Math.floor(quizState.timeSpentSeconds / 60);
  const seconds = quizState.timeSpentSeconds % 60;
  if (timeSpentEl) timeSpentEl.textContent = `${minutes}m ${seconds}s`;

  // Kategori Ketuntasan (KKM >= 75)
  if (scoreBadgeEl && scoreMsgEl) {
    if (isCompetent) {
      scoreBadgeEl.className = "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-secondary text-on-secondary font-headline-md text-xs font-bold uppercase tracking-wider shadow-sm";
      scoreBadgeEl.innerHTML = '<span class="material-symbols-outlined text-base">verified</span> Kategori: Kompeten (Tuntas)';
      const st = quizStats();
      const set = quizState.set || QUIZ_SETS[0];
      scoreMsgEl.textContent = `Hebat! Kamu tuntas pada Uji Kompetensi ${set.no}: ${set.title} (KKM ≥ ${KKM}). ` + (st.passed
        ? "Semua uji inti sudah tuntas, sertifikat digitalmu terbuka di Dashboard Siswa."
        : `Uji inti tuntas: ${st.corePassed} dari ${st.coreTotal}. Lanjutkan ke materi berikutnya untuk membuka sertifikat.`);
    } else {
      scoreBadgeEl.className = "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-600 text-white font-headline-md text-xs font-bold uppercase tracking-wider shadow-sm";
      scoreBadgeEl.innerHTML = '<span class="material-symbols-outlined text-base">replay</span> Kategori: Perlu Remediasi';
      scoreMsgEl.textContent = `Skormu belum mencapai KKM (≥ ${KKM}). Pelajari pembahasan setiap soal di bawah, baca lagi materinya, lalu ulangi uji ini.`;
    }
  }

  // Tampilkan Perolehan XP Reward
  if (xpBadgeContainer) {
    xpBadgeContainer.innerHTML = `
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-surface-container-lowest/15 border border-white/20 text-tertiary-fixed-dim font-code-block text-xs font-bold">
        <span class="material-symbols-outlined text-base">military_tech</span>
        <span>${xpEarned > 0 ? `+${xpEarned} XP ditambahkan ke profilmu` : "XP uji ini sudah pernah kamu peroleh"}</span>
      </div>
    `;
  }

  // Status penyimpanan nilai
  if (saveStatusEl) {
    const saved = saveResult && saveResult.success !== false;
    saveStatusEl.innerHTML = `
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-white/90 text-xs font-medium">
        <span class="material-symbols-outlined text-sm">${saved ? "cloud_done" : "save"}</span>
        <span>${saved ? "Nilai tersimpan di akunmu dan tercatat di Buku Nilai Guru." : "Nilai tersimpan di perangkat ini dan akan dikirim saat koneksi kembali."}</span>
      </div>
    `;
  }

  // Render Rincian Pembahasan Setiap Soal
  renderQuizReviewBreakdown();

  // Scroll ke atas dengan mulus
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * 5. REVIEW & PEMBAHASAN SINGKAT SETIAP NOMOR
 */
function renderQuizReviewBreakdown() {
  const container = document.getElementById("quiz-review-container");
  if (!container) return;

  container.innerHTML = "";
  const pointsPerQuestion = Number((100 / quizState.questions.length).toFixed(1));

  quizState.questions.forEach((q, idx) => {
    const userAnswer = quizState.userAnswers[idx];
    const isCorrect = userAnswer === q.correctAnswer;
    const isUnanswered = userAnswer === undefined;

    const reviewCard = document.createElement("div");
    reviewCard.className = `p-5 rounded-2xl border text-xs sm:text-sm flex flex-col gap-3 ${
      isCorrect 
        ? "bg-secondary-container/15 border-secondary/30" 
        : "bg-rose-50 border-rose-200"
    }`;

    reviewCard.innerHTML = `
      <div class="flex items-center justify-between gap-3 pb-2 border-b ${isCorrect ? "border-secondary/20" : "border-rose-200"}">
        <div class="flex items-center gap-2">
          <span class="font-code-block font-bold text-xs px-2.5 py-0.5 rounded-lg ${
            isCorrect ? "bg-secondary text-on-secondary" : "bg-rose-600 text-white"
          }">
            Soal ${idx + 1}
          </span>
          <span class="text-xs font-semibold text-on-surface-variant font-headline-md">${escapeHtml(q.topic)}</span>
        </div>
        <span class="inline-flex items-center gap-1 font-bold text-xs ${isCorrect ? "text-secondary" : "text-rose-700"}">
          <span class="material-symbols-outlined text-base">${isCorrect ? "check_circle" : "cancel"}</span>
          <span>${isCorrect ? `Jawaban Tepat (+${pointsPerQuestion} Poin)` : isUnanswered ? "Tidak Dijawab (0 Poin)" : "Kurang Tepat (0 Poin)"}</span>
        </span>
      </div>

      <div class="font-headline-md font-bold text-primary leading-relaxed text-xs sm:text-sm">
        ${escapeHtml(q.question)}
      </div>

      <div class="flex flex-col gap-1 text-xs">
        <div class="flex items-start gap-1 text-on-surface">
          <strong class="shrink-0 text-slate-500">Jawaban Anda:</strong>
          <span class="${isCorrect ? "text-secondary font-bold" : "text-rose-700 font-bold"}">
            ${isUnanswered ? "Tidak dijawab" : `${String.fromCharCode(65 + userAnswer)}. ${escapeHtml(q.options[userAnswer])}`}
          </span>
        </div>
        ${!isCorrect ? `
          <div class="flex items-start gap-1 text-secondary">
            <strong class="shrink-0 text-primary">Kunci Jawaban Benar:</strong>
            <span class="font-bold">${String.fromCharCode(65 + q.correctAnswer)}. ${escapeHtml(q.options[q.correctAnswer])}</span>
          </div>
        ` : ''}
      </div>

      <div class="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface leading-relaxed">
        <div class="font-headline-md font-bold text-primary flex items-center gap-1.5 mb-1">
          <span class="material-symbols-outlined text-secondary text-sm">tips_and_updates</span>
          <span>Pembahasan Analisis Konseptual:</span>
        </div>
        <p class="font-body-sm text-on-surface-variant">${escapeHtml(q.explanation)}</p>
      </div>
    `;

    container.appendChild(reviewCard);
  });
}

/**
 * 6. RESET & ULANGI KUIS
 */
export function restartQuiz() {
  clearQuizSession();
  if (quizState.quizId) startTest(quizState.quizId);
  else showSelectScreen();
}
