/**
 * RUANG LOGIKA — Database & Dashboard Engine (js/db.js)
 * Firestore CRUD Operations & Real-time Dashboard UI Binding
 * Menggunakan Firebase Web Modular SDK v9+
 * Pengembang: Yusuf Nurul Huda
 */

import { getFirebase, isConfigured } from "./firebase-config.js";
import {
  getSession, getUsers, getQuizHistory, addQuizRecord, upsertExternalUser, makeId, nowIso, KKM, GUEST_UID,
  getProgress, findUser, getAllProgressMap, escapeHtml, getNotifications, addNotification, markNotificationRead,
  exportStudentReport, importStudentReport, importBackup, exportBackup, createLocalUser, updateUser, setUserPassword,
  deleteUser, getSettings, saveSettings, loadSampleData, removeSampleData, hasSampleData, resetAllData,
  storageUsageBytes, measureStorageLatencyMs, syncFirebaseUsers
} from "./store.js";
import {
  syncNow, pushQuizRecord, pushNotification, markNotificationReadCloud, fetchAllUsers, fetchAllQuizRecords,
  fetchAllLearningProgress, pullAllNotifications, measureCloudLatency, updateUserCloud, deleteUserCloud,
  createUserCloud, sendResetEmail, loadAccessCodes, saveAccessCodes
} from "./cloud.js";
import { initTeacherMateriManager } from "./materi-guru.js";
import { computeState, summarizeQuiz, QUIZ_SETS, CORE_QUIZ_IDS } from "./progress.js";
import { protectPage } from "./auth.js";
import { showAppToast } from "./main.js";
import { openModal, downloadFile, pickJsonFile, toCsv, formatDateTime } from "./ui.js";

// ==========================================================================
// 1. OPERASI DATA (Lokal + Sinkronisasi Firestore opsional)
// ==========================================================================

export function getCurrentUser() {
  const session = getSession();
  if (session) return session;
  return {
    uid: GUEST_UID,
    namaLengkap: "Tamu (Belum Masuk)",
    email: "-",
    role: "siswa",
    kelas: "Mode Latihan"
  };
}

/**
 * Simpan hasil pengerjaan kuis ke riwayat lokal & (bila aktif) koleksi 'progress' Firestore.
 */
export async function saveQuizScoreToFirestore(quizData) {
  const currentUser = getCurrentUser();
  const score = Number(quizData.score) || 0;
  const payload = {
    id: makeId("quiz"),
    userId: currentUser.uid,
    namaLengkap: currentUser.namaLengkap,
    email: currentUser.email,
    kelas: currentUser.kelas || "",
    quizId: quizData.quizId || "kuis-stack-queue",
    quizTitle: quizData.quizTitle || "Evaluasi Konsep Stack & Queue",
    score,
    totalQuestions: Number(quizData.totalQuestions) || 0,
    correctCount: Number(quizData.correctCount) || 0,
    wrongCount: Number(quizData.wrongCount) || 0,
    answers: quizData.answers || {},
    timeSpentSeconds: Number(quizData.timeSpentSeconds) || 0,
    passed: score >= KKM,
    createdAt: nowIso()
  };

  addQuizRecord(payload);

  if (currentUser.uid !== GUEST_UID && isConfigured) {
    try {
      const res = await pushQuizRecord(payload);
      if (res.ok) return { success: true, mode: "firestore", docId: res.docId };
    } catch (error) {
      console.error("Gagal menyimpan ke Firestore:", error);
      return { success: true, mode: "local-fallback", docId: payload.id, error: error.message };
    }
  }
  return { success: true, mode: currentUser.uid === GUEST_UID ? "guest" : "local", docId: payload.id };
}

/**
 * Sinkronkan progres belajar (materi, lab, tantangan, LKPD) ke Firestore bila aktif.
 */
export async function syncLearningProgress() {
  return syncNow();
}

/**
 * Mengambil riwayat progres kuis untuk user tertentu
 */
export async function getUserQuizHistory(userId) {
  const me = getSession();
  if (me && me.uid === userId) await syncNow(); // tarik nilai dari perangkat lain (mode Firebase)
  return getQuizHistory()
    .filter(item => item.userId === userId)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/** Akun yang datanya hanya ada di browser ini (data contoh / laporan impor) tetap ditampilkan di mode Firebase. */
function isLocalOnlyAccount(u) {
  return Boolean(u && (u.sample || u.imported) && !u.firebase);
}

/**
 * Mengambil seluruh data nilai kuis semua siswa (Untuk Guru & Admin)
 */
export async function getAllStudentsProgress() {
  const local = getQuizHistory().filter(r => r.userId && r.userId !== GUEST_UID);
  let list = local;
  if (isConfigured) {
    try {
      const cloud = await fetchAllQuizRecords();
      if (cloud) {
        const localOnly = new Set(getUsers().filter(isLocalOnlyAccount).map(u => u.uid));
        const ids = new Set(cloud.map(r => r.id));
        list = [...cloud, ...local.filter(r => localOnly.has(r.userId) && !ids.has(r.id))];
      }
    } catch (e) {
      console.warn("Gagal mengambil nilai kuis dari Firestore:", e);
    }
  }
  return list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/**
 * Mengambil daftar user untuk Dashboard Guru & Admin
 */
export async function getAllUsersList() {
  if (isConfigured) {
    try {
      const cloud = await fetchAllUsers();
      if (cloud) {
        syncFirebaseUsers(cloud);
        return getUsers().filter(u => u.firebase || isLocalOnlyAccount(u));
      }
    } catch (e) {
      console.warn("Gagal mengambil daftar pengguna dari Firestore:", e);
    }
  }
  return getUsers();
}

/**
 * Mengambil profil user
 */
export async function getUserProfile(userId) {
  return findUser(userId) || null;
}

export { isConfigured };

// ==========================================================================
// 2. DASHBOARD BINDING ENGINES
// ==========================================================================

/**
 * Progres belajar seluruh siswa (lokal + dokumen 'learning_progress' Firestore bila aktif)
 */
export async function getAllLearningProgress() {
  const map = getAllProgressMap();
  if (!isConfigured) return map;
  try {
    const cloud = await fetchAllLearningProgress();
    if (!cloud) return map;
    const localOnly = new Set(getUsers().filter(isLocalOnlyAccount).map(u => u.uid));
    Object.keys(map).forEach(uid => { if (!localOnly.has(uid)) delete map[uid]; });
    return { ...map, ...cloud };
  } catch (e) {
    console.warn("Gagal mengambil learning_progress dari Firestore:", e);
    return map;
  }
}

function initialsOf(name) {
  return String(name || "RL").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "RL";
}

function certificateId(uid, iso) {
  let h = 0;
  const str = `${uid}|${iso}`;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return `RL-${new Date(iso).getFullYear()}-${h.toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;
}

function scoreBadge(score) {
  const passed = (Number(score) || 0) >= KKM;
  return { passed, cls: passed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800" };
}

/**
 * Engine untuk Dashboard Siswa (dashboard-siswa.html)
 */
export async function initStudentDashboard() {
  const user = protectPage(["siswa", "admin"]);
  if (!user) return;

  initDashboardSidebar();

  const uid = user.uid;
  await syncNow(); // mode Firebase: gabungkan progres dari perangkat lain lebih dulu
  const state = computeState(getProgress(uid), uid);
  const history = await getUserQuizHistory(uid);

  // Identitas
  document.querySelectorAll(".user-display-name").forEach(el => { el.textContent = user.namaLengkap; });
  const kelasEl = document.getElementById("student-topbar-kelas");
  if (kelasEl) kelasEl.textContent = user.role === "admin" ? "Pratinjau Admin" : (user.kelas || "Siswa Terdaftar");
  const roleBadge = document.getElementById("student-role-badge");
  if (roleBadge) roleBadge.textContent = user.role === "admin" ? "Mode Pratinjau Admin" : `Siswa Aktif • ${user.kelas || "Kelas X"}`;
  const initials = document.getElementById("student-avatar-initials");
  if (initials) initials.textContent = initialsOf(user.namaLengkap);

  // Statistik uji kompetensi per materi
  const quiz = state.quiz;
  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  setText("student-stat-highest", quiz.finalScore === null ? "-" : `${quiz.finalScore}`);
  setText("student-stat-average", `${quiz.corePassed}/${quiz.coreTotal}`);
  setText("student-stat-quizzes", `${history.length} Sesi`);
  setText("student-stat-xp", `+${state.xp} XP`);

  // Riwayat kuis
  const historyTableBody = document.getElementById("student-history-tbody");
  if (historyTableBody) {
    historyTableBody.innerHTML = history.length === 0
      ? `<tr><td colspan="5" class="py-8 text-center text-slate-400 font-mono text-xs">Belum ada riwayat kuis yang tersimpan. <a href="kuis.html" class="text-secondary font-bold underline">Kerjakan kuis pertamamu!</a></td></tr>`
      : history.map((row, idx) => {
        const b = scoreBadge(row.score);
        return `
          <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
            <td class="py-3.5 px-4 font-mono font-bold text-[#17324D]">${idx + 1}</td>
            <td class="py-3.5 px-4 font-medium text-slate-800">${escapeHtml(row.quizTitle || "Evaluasi Stack & Queue")}</td>
            <td class="py-3.5 px-4 font-mono text-slate-500">${escapeHtml(formatDateTime(row.createdAt))}</td>
            <td class="py-3.5 px-4">
              <span class="inline-flex items-center gap-1 font-mono font-bold text-sm ${b.passed ? "text-emerald-700" : "text-rose-600"}">
                ${Number(row.score) || 0}<span class="text-[10px] text-slate-400">/ 100</span>
              </span>
            </td>
            <td class="py-3.5 px-4">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${b.cls}">
                <span class="material-symbols-outlined text-xs">${b.passed ? "check_circle" : "cancel"}</span>
                ${b.passed ? "Kompeten" : "Perlu Remediasi"}
              </span>
            </td>
          </tr>`;
      }).join("");
  }

  // Capaian kompetensi (dari progres nyata)
  const compList = document.getElementById("student-competency-list");
  if (compList) {
    const m2 = state.modules[1], m3 = state.modules[2];
    const labComplete = state.labDone === state.labTotal && state.lkpdSubmitted;
    const items = [
      { label: "Konsep Stack (LIFO)", done: m2.complete, value: `${m2.percent}% Paham`, link: "materi.html#stack-konsep" },
      { label: "Konsep Queue (FIFO)", done: m3.complete, value: `${m3.percent}% Paham`, link: "materi.html#queue-konsep" },
      { label: "Simulasi Virtual Lab", done: labComplete, value: labComplete ? "Selesai" : `${state.labDone}/${state.labTotal} Misi${state.lkpdSubmitted ? " • LKPD ✓" : ""}`, link: "laboratorium.html" },
      { label: "Studi Kasus Antrean & Undo", done: state.casesSolved === state.casesTotal, value: state.casesSolved === state.casesTotal ? "Tuntas" : `${state.casesSolved}/${state.casesTotal} Kasus`, link: "tantangan.html" }
    ];
    compList.innerHTML = items.map(it => `
      <a href="${it.link}" class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between text-xs hover:border-secondary transition">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined ${it.done ? "text-secondary" : "text-outline"} text-base">${it.done ? "check_circle" : "pending"}</span>
          <span class="font-medium text-primary">${escapeHtml(it.label)}</span>
        </div>
        <span class="font-label-md text-[10px] ${it.done ? "text-secondary" : "text-on-surface-variant"} font-bold">${escapeHtml(it.value)}</span>
      </a>`).join("");
  }

  // Buku Catatan (bookmark Peta Belajar)
  const bookmarksEl = document.getElementById("student-bookmarks");
  if (bookmarksEl) {
    const marks = state.progress.bookmarks || [];
    bookmarksEl.innerHTML = marks.length
      ? marks.map(id => {
        const pos = state.pos.find(p => p.id === Number(id));
        if (!pos) return "";
        return `
          <a href="peta-belajar.html#pos-${pos.id}" class="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between gap-2 hover:border-secondary transition">
            <span class="flex flex-col min-w-0">
              <span class="font-label-md text-[10px] text-secondary font-bold">${escapeHtml(pos.badge.split("•")[0].trim())}</span>
              <span class="font-medium text-primary truncate">${escapeHtml(pos.title)}</span>
            </span>
            <span class="font-label-md text-[10px] font-bold shrink-0 ${pos.complete ? "text-secondary" : "text-on-surface-variant"}">${pos.complete ? "✓ Selesai" : `${pos.percent}%`}</span>
          </a>`;
      }).join("")
      : `<span class="text-on-surface-variant font-body-sm">Belum ada catatan. Klik <strong>Simpan ke Buku Catatan</strong> pada detail pos di Peta Belajar.</span>`;
  }

  // Pesan guru & pemberitahuan akses
  renderStudentNotifications(user);

  // Sertifikat: terbit setelah semua uji kompetensi inti tuntas
  const passed = quiz.passed;
  const printable = document.getElementById("cert-printable");
  const locked = document.getElementById("cert-locked");
  const printBtn = document.getElementById("btn-print-cert");
  if (printable) printable.classList.toggle("hidden", !passed);
  if (locked) {
    locked.classList.toggle("hidden", passed);
    locked.classList.toggle("flex", !passed);
  }
  const lockedText = document.getElementById("cert-locked-text");
  if (lockedText && !passed) {
    const remaining = Object.values(quiz.perTest).filter(t => t.core && !t.passed).map(t => `Uji ${t.no}`);
    lockedText.textContent = quiz.coreTaken
      ? `Uji inti tuntas ${quiz.corePassed} dari ${quiz.coreTotal}. Capai skor minimal ${KKM} pada ${remaining.join(", ")} untuk menerbitkan sertifikat digital kompetensi.`
      : `Kerjakan keempat uji kompetensi inti dan capai skor minimal ${KKM} pada setiap uji untuk menerbitkan sertifikat digital kompetensimu.`;
  }
  if (passed && quiz.completedAt) {
    setText("cert-detail", `Nilai Akhir: ${quiz.finalScore}/100 • Tanggal Terbit: ${formatDateTime(quiz.completedAt).split(",")[0]}`);
    setText("cert-verify-text", `Terverifikasi Sistem • ${certificateId(uid, quiz.completedAt)}`);
  }
  if (printBtn) {
    printBtn.disabled = !passed;
    printBtn.classList.toggle("opacity-50", !passed);
    printBtn.classList.toggle("cursor-not-allowed", !passed);
    printBtn.title = passed ? "Cetak atau simpan sertifikat sebagai PDF" : `Sertifikat terbuka setelah semua uji inti ≥ ${KKM}`;
    printBtn.onclick = () => {
      if (!passed) return;
      document.body.classList.add("rl-print-cert");
      const cleanup = () => {
        document.body.classList.remove("rl-print-cert");
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      window.print();
      setTimeout(cleanup, 1500);
    };
  }

  // Unduh laporan belajar (untuk diserahkan ke guru bila berbeda perangkat)
  const exportBtn = document.getElementById("btn-export-report");
  if (exportBtn) {
    exportBtn.onclick = () => {
      const slug = String(user.namaLengkap || "siswa").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      downloadFile(`laporan-ruang-logika-${slug}.json`, JSON.stringify(exportStudentReport(uid), null, 2));
      showAppToast("Laporan belajar diunduh. Serahkan berkas ini kepada guru untuk diimpor ke Buku Nilai.", "success", "download");
    };
  }
}

function renderStudentNotifications(user) {
  const box = document.getElementById("student-notifications");
  if (!box) return;
  const params = new URLSearchParams(window.location.search);
  const denied = params.get("denied");
  const notes = getNotifications(user.uid).filter(n => !n.read);
  const parts = [];

  if (denied) {
    parts.push(`
      <div class="p-4 rounded-2xl bg-tertiary-fixed/40 border border-tertiary-fixed-dim/60 flex items-start gap-3 text-xs">
        <span class="material-symbols-outlined text-on-tertiary-fixed text-xl">lock_person</span>
        <div class="flex flex-col gap-0.5">
          <span class="font-headline-md font-bold text-primary">Akses dibatasi</span>
          <span class="text-on-surface-variant">Halaman <strong>${escapeHtml(denied)}</strong> hanya untuk peran guru/admin. Kamu diarahkan ke dashboard siswa.</span>
        </div>
      </div>`);
  }
  if (user.role === "admin") {
    parts.push(`
      <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-start gap-3 text-xs">
        <span class="material-symbols-outlined text-purple-700 text-xl">visibility</span>
        <div class="flex flex-col gap-0.5">
          <span class="font-headline-md font-bold text-primary">Mode Pratinjau Admin</span>
          <span class="text-on-surface-variant">Kamu melihat tampilan dashboard siswa menggunakan progres akun admin. <a href="dashboard-admin.html" class="text-secondary font-bold underline">Kembali ke Dashboard Admin</a></span>
        </div>
      </div>`);
  }
  notes.forEach(n => {
    parts.push(`
      <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center gap-3 text-xs" data-notif="${escapeHtml(n.id)}">
        <span class="material-symbols-outlined text-rose-600 text-xl">campaign</span>
        <div class="flex flex-col gap-0.5 flex-1">
          <span class="font-headline-md font-bold text-primary">Pesan dari ${escapeHtml(n.fromName || "Guru")} • ${escapeHtml(formatDateTime(n.createdAt))}</span>
          <span class="text-on-surface-variant leading-relaxed">${escapeHtml(n.message)}</span>
        </div>
        <div class="flex gap-2 shrink-0">
          <a href="kuis.html" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 transition">Kerjakan Remedial</a>
          <button type="button" data-notif-read="${escapeHtml(n.id)}" class="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface font-semibold hover:bg-surface-container-highest transition cursor-pointer">Tandai Dibaca</button>
        </div>
      </div>`);
  });

  box.innerHTML = parts.join("");
  box.classList.toggle("hidden", parts.length === 0);
  box.classList.toggle("flex", parts.length > 0);
  box.querySelectorAll("[data-notif-read]").forEach(btn => {
    btn.addEventListener("click", () => {
      markNotificationRead(btn.dataset.notifRead);
      markNotificationReadCloud(btn.dataset.notifRead);
      renderStudentNotifications(user);
    });
  });
}

/**
 * Engine untuk Dashboard Guru (dashboard-guru.html)
 */
const teacherView = { records: [], users: [], progressMap: {}, search: "", status: "all", kelas: "all" };

export async function initTeacherDashboard() {
  const user = protectPage(["guru", "admin"]);
  if (!user) return;

  document.querySelectorAll(".user-display-name").forEach(el => { el.textContent = user.namaLengkap; });
  const sourceLabel = document.getElementById("teacher-source-label");
  if (sourceLabel) sourceLabel.textContent = isConfigured ? "data Cloud Firestore" : "riwayat belajar yang tersimpan di perangkat ini";
  const gradeSource = document.getElementById("gradebook-source-text");
  if (gradeSource) {
    gradeSource.textContent = isConfigured
      ? "Data nilai hasil kuis dan tantangan yang disinkronkan otomatis dari Cloud Firestore."
      : "Data nilai kuis siswa yang belajar di perangkat ini, ditambah laporan siswa yang diimpor guru.";
  }

  initDashboardSidebar();
  initDashboardTabSwitching();
  showDeniedToast();

  const search = document.getElementById("gradebook-search");
  if (search) search.addEventListener("input", () => { teacherView.search = search.value.trim().toLowerCase(); renderGradebook(); });
  const fStatus = document.getElementById("gradebook-filter-status");
  if (fStatus) fStatus.addEventListener("change", () => { teacherView.status = fStatus.value; renderGradebook(); });
  const fKelas = document.getElementById("gradebook-filter-kelas");
  if (fKelas) fKelas.addEventListener("change", () => { teacherView.kelas = fKelas.value; renderGradebook(); });
  const csvBtn = document.getElementById("btn-gradebook-csv");
  if (csvBtn) csvBtn.addEventListener("click", exportGradebookCsv);
  const importBtn = document.getElementById("btn-import-report");
  if (importBtn) importBtn.addEventListener("click", importReportFlow);

  initTeacherStatCards();
  initTeacherMateriManager(showAppToast);
  await loadTeacherData();
}

async function loadTeacherData() {
  const [records, users, progressMap] = await Promise.all([getAllStudentsProgress(), getAllUsersList(), getAllLearningProgress(), pullAllNotifications()]);
  teacherView.records = records;
  teacherView.users = users.filter(u => u.role === "siswa");
  teacherView.progressMap = progressMap;

  const userById = Object.fromEntries(users.map(u => [u.uid, u]));
  teacherView.records.forEach(r => {
    if (!r.kelas && userById[r.userId]) r.kelas = userById[r.userId].kelas;
  });

  // Kelas yang tersedia
  const fKelas = document.getElementById("gradebook-filter-kelas");
  if (fKelas) {
    const kelasSet = Array.from(new Set([...teacherView.users.map(u => u.kelas), ...teacherView.records.map(r => r.kelas)].filter(Boolean))).sort();
    fKelas.innerHTML = `<option value="all">Semua Kelas</option>` + kelasSet.map(k => `<option value="${escapeHtml(k)}" ${teacherView.kelas === k ? "selected" : ""}>${escapeHtml(k)}</option>`).join("");
  }

  renderTeacherStats();
  renderGradebook();
  renderActivityTable();
  renderRemediation();
}

/**
 * Ringkasan nilai per siswa. score = nilai akhir (rata-rata skor terbaik uji inti yang sudah dikerjakan);
 * passed = semua uji inti tuntas; failed = uji yang skor terbaiknya masih di bawah KKM.
 */
function bestScoresByStudent() {
  const groups = {};
  teacherView.records.forEach(r => {
    const key = r.userId || r.email || r.namaLengkap;
    (groups[key] = groups[key] || []).push(r);
  });
  const out = {};
  Object.entries(groups).forEach(([key, recs]) => {
    const sum = summarizeQuiz(recs);
    if (sum.finalScore === null) return; // hanya riwayat lama, belum ada uji per materi
    out[key] = { score: sum.finalScore, passed: sum.passed, summary: sum, record: { ...sum.last, score: sum.finalScore } };
  });
  return out;
}

function renderTeacherStats() {
  const best = Object.values(bestScoresByStudent());
  const avg = best.length ? Math.round(best.reduce((s, b) => s + b.score, 0) / best.length) : 0;
  const passed = best.filter(b => b.passed).length;
  const remedial = best.length - passed;
  const studentCount = new Set([...teacherView.users.map(u => u.uid), ...best.map(b => b.record.userId)]).size;
  const set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  set("stat-class-avg", best.length ? `${avg}` : "-");
  set("stat-total-students", `${studentCount} Siswa`);
  set("stat-pass-rate", best.length ? `${Math.round((passed / best.length) * 100)}%` : "0%");
  set("stat-remediation-count", `${remedial} Siswa`);
}

function initTeacherStatCards() {
  const avgCard = document.getElementById("card-class-avg");
  const passCard = document.getElementById("card-pass-rate");
  const remCard = document.getElementById("card-remediation-count");
  const studentsCard = document.getElementById("card-total-students");
  if (studentsCard) studentsCard.addEventListener("click", showStudentListModal);
  if (avgCard) avgCard.addEventListener("click", showClassAvgModal);
  if (passCard) passCard.addEventListener("click", showPassRateModal);
  if (remCard) remCard.addEventListener("click", showRemediationDetailModal);
}

/** Kartu "Siswa Terdata": daftar nama siswa beserta kelas, status uji, dan progres materi. */
function showStudentListModal() {
  const bestMap = bestScoresByStudent();
  const students = new Map();
  teacherView.users.forEach(u => students.set(u.uid, { uid: u.uid, nama: u.namaLengkap, kelas: u.kelas, email: u.email, sample: u.sample }));
  Object.values(bestMap).forEach(b => {
    const r = b.record;
    if (r.userId && !students.has(r.userId)) students.set(r.userId, { uid: r.userId, nama: r.namaLengkap, kelas: r.kelas, email: r.email, sample: r.sample });
  });
  const list = Array.from(students.values()).sort((a, b) =>
    String(a.kelas || "").localeCompare(String(b.kelas || "")) || String(a.nama || "").localeCompare(String(b.nama || "")));

  if (!list.length) {
    openModal({ title: "Daftar Siswa Terdata", icon: "groups", message: "Belum ada akun siswa yang terdaftar.", confirmText: "Tutup", cancelText: null });
    return;
  }

  const kelasList = Array.from(new Set(list.map(s => s.kelas).filter(Boolean))).sort();
  const rows = list.map(st => {
    const b = bestMap[st.uid];
    const p = teacherView.progressMap[st.uid];
    const state = p ? computeState(p, st.uid) : null;
    const status = !b
      ? `<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold bg-surface-container-high text-on-surface-variant">Belum ikut uji</span>`
      : b.passed
        ? `<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">Tuntas • ${b.score}</span>`
        : `<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800">Belum tuntas • ${b.score}</span>`;
    const detail = [
      b ? `Uji inti ${b.summary.corePassed}/${b.summary.coreTotal}` : "Uji inti 0/4",
      `Materi ${state ? state.materiDone : 0}/5`
    ].join(" • ");
    return `
      <div data-student-row data-kelas="${escapeHtml(st.kelas || "")}" data-name="${escapeHtml(String(st.nama || "").toLowerCase())}" class="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-9 h-9 rounded-full bg-primary-container text-on-primary-container font-bold text-xs flex items-center justify-center shrink-0">${escapeHtml(initialsOf(st.nama))}</span>
          <div class="flex flex-col min-w-0">
            <span class="font-headline-md text-sm font-bold text-primary truncate">${escapeHtml(st.nama || "Siswa")}${st.sample ? ` <span class="font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">CONTOH</span>` : ""}</span>
            <span class="font-label-md text-[11px] text-on-surface-variant truncate">${escapeHtml(st.kelas || "-")}${st.email ? ` • ${escapeHtml(st.email)}` : ""}</span>
          </div>
        </div>
        <div class="flex flex-col items-end gap-1 shrink-0">
          ${status}
          <span class="font-label-md text-[10px] text-on-surface-variant">${detail}</span>
        </div>
      </div>`;
  }).join("");

  const bodyHtml = `
    <div class="flex flex-col gap-3 text-xs">
      <div class="flex flex-col sm:flex-row gap-2">
        <input id="student-list-search" type="search" placeholder="Cari nama siswa..." class="flex-1 px-3 py-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-sm focus:ring-2 focus:ring-secondary/30 focus:border-secondary"/>
        ${kelasList.length > 1 ? `<select id="student-list-kelas" class="px-3 py-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-sm">
          <option value="">Semua Kelas</option>${kelasList.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join("")}
        </select>` : ""}
      </div>
      <span id="student-list-count" class="font-label-md text-[11px] text-on-surface-variant">${list.length} siswa</span>
      <div id="student-list-rows" class="flex flex-col gap-2 max-h-[55vh] overflow-y-auto pr-1">${rows}</div>
    </div>`;

  openModal({ title: `Daftar Siswa Terdata (${list.length})`, icon: "groups", wide: true, bodyHtml, confirmText: "Tutup", cancelText: null });

  // Saring daftar berdasarkan nama & kelas
  setTimeout(() => {
    const search = document.getElementById("student-list-search");
    const kelas = document.getElementById("student-list-kelas");
    const count = document.getElementById("student-list-count");
    const apply = () => {
      const q = (search ? search.value : "").trim().toLowerCase();
      const k = kelas ? kelas.value : "";
      let shown = 0;
      document.querySelectorAll("#student-list-rows [data-student-row]").forEach(row => {
        const ok = (!q || row.dataset.name.includes(q)) && (!k || row.dataset.kelas === k);
        row.classList.toggle("hidden", !ok);
        if (ok) shown++;
      });
      if (count) count.textContent = `${shown} dari ${list.length} siswa`;
    };
    if (search) {
      search.addEventListener("input", apply);
      search.addEventListener("keydown", e => { if (e.key === "Enter") e.preventDefault(); });
      search.focus();
    }
    if (kelas) kelas.addEventListener("change", apply);
  }, 0);
}

function showClassAvgModal() {
  const entries = Object.values(bestScoresByStudent());
  if (!entries.length) {
    openModal({
      title: "Distribusi Nilai Kelas",
      icon: "bar_chart",
      message: "Belum ada siswa yang memiliki skor Uji Kompetensi untuk divisualisasikan.",
      confirmText: "Tutup",
      cancelText: null
    });
    return;
  }

  const scores = entries.map(e => e.score);
  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const maxScore = Math.max(...scores);
  const minScore = Math.min(...scores);

  const bands = [
    { label: "90 – 100 (Sangat Baik)", min: 90, max: 100, barCls: "bg-secondary", badgeCls: "bg-secondary-container text-on-secondary-container" },
    { label: "75 – 89 (Tuntas / Baik)", min: 75, max: 89, barCls: "bg-emerald-500", badgeCls: "bg-emerald-100 text-emerald-800" },
    { label: "60 – 74 (Hampir Tuntas)", min: 60, max: 74, barCls: "bg-amber-500", badgeCls: "bg-amber-100 text-amber-900" },
    { label: "< 60 (Perlu Bimbingan)", min: 0, max: 59, barCls: "bg-rose-500", badgeCls: "bg-rose-100 text-rose-800" }
  ];

  const bandRows = bands.map(b => {
    const count = scores.filter(s => s >= b.min && s <= b.max).length;
    const pct = Math.round((count / scores.length) * 100);
    return `
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-primary">${escapeHtml(b.label)}</span>
          <span class="font-code-block text-[11px] px-2 py-0.5 rounded-full font-bold ${b.badgeCls}">${count} siswa (${pct}%)</span>
        </div>
        <div class="w-full h-3 bg-surface-container rounded-full overflow-hidden">
          <div class="h-full ${b.barCls} rounded-full transition-all duration-500" style="width: ${pct}%;"></div>
        </div>
      </div>`;
  }).join("");

  // Rata-rata per sub-materi uji kompetensi inti
  const coreSets = QUIZ_SETS.filter(q => q.core);
  const perSubMateriBars = coreSets.map(q => {
    const subScores = entries.map(e => e.summary.perTest[q.id]?.best).filter(v => v !== null && v !== undefined);
    const subAvg = subScores.length ? Math.round(subScores.reduce((a, b) => a + b, 0) / subScores.length) : 0;
    const passedKkm = subAvg >= KKM;
    return `
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between text-[11px] gap-2">
          <span class="font-medium text-on-surface truncate">Uji ${q.no}: ${escapeHtml(q.title)}</span>
          <span class="font-code-block font-bold shrink-0 ${subScores.length ? (passedKkm ? "text-secondary" : "text-rose-600") : "text-slate-400"}">${subScores.length ? `${subAvg}/100` : "-"}</span>
        </div>
        <div class="w-full h-2 bg-surface-container rounded-full overflow-hidden">
          <div class="h-full ${passedKkm ? "bg-secondary" : "bg-rose-500"} rounded-full" style="width: ${subAvg}%;"></div>
        </div>
      </div>`;
  }).join("");

  const bodyHtml = `
    <div class="flex flex-col gap-4 text-xs">
      <div class="grid grid-cols-3 gap-2.5 text-center">
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span class="font-label-md text-[10px] text-on-surface-variant block">Rata-Rata</span>
          <span class="font-code-block text-xl font-extrabold text-primary">${avg}</span>
        </div>
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span class="font-label-md text-[10px] text-on-surface-variant block">Tertinggi</span>
          <span class="font-code-block text-xl font-extrabold text-secondary">${maxScore}</span>
        </div>
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span class="font-label-md text-[10px] text-on-surface-variant block">Terendah</span>
          <span class="font-code-block text-xl font-extrabold text-rose-600">${minScore}</span>
        </div>
      </div>

      <div class="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-3">
        <span class="font-headline-md text-xs font-bold text-primary uppercase tracking-wider">Diagram Distribusi Rentang Nilai (${scores.length} Siswa)</span>
        ${bandRows}
      </div>

      <div class="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-2.5">
        <span class="font-headline-md text-xs font-bold text-primary uppercase tracking-wider">Capaian Rata-Rata per Sub-Materi (KKM ${KKM})</span>
        ${perSubMateriBars}
      </div>
    </div>`;

  openModal({
    title: "Visualisasi Distribusi Nilai Kelas",
    icon: "bar_chart",
    bodyHtml,
    confirmText: "Tutup",
    cancelText: null,
    wide: true
  });
}

function showPassRateModal() {
  const bestMap = bestScoresByStudent();
  const entries = Object.values(bestMap);
  const tuntas = entries.filter(e => e.passed).sort((a, b) => b.score - a.score);
  const belumTuntas = entries.filter(e => !e.passed).sort((a, b) => a.score - b.score);

  // Siswa terdaftar yang belum mengerjakan uji kompetensi sama sekali
  const assessedUids = new Set(entries.map(e => e.record.userId));
  const belumUji = teacherView.users.filter(u => !assessedUids.has(u.uid));

  const renderRow = (item, isPass) => `
    <div class="p-2.5 rounded-xl bg-surface-container-lowest border ${isPass ? "border-secondary/30" : "border-rose-200"} flex items-center justify-between gap-2">
      <div class="flex flex-col min-w-0">
        <span class="font-headline-md text-xs font-bold text-primary truncate">${escapeHtml(item.record.namaLengkap || "Siswa")}</span>
        <span class="font-label-md text-[10px] text-on-surface-variant">${escapeHtml(item.record.kelas || "-")} • ${item.summary.corePassed}/${item.summary.coreTotal} Uji Inti</span>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="font-code-block text-xs font-bold ${isPass ? "text-secondary" : "text-rose-600"}">${item.score}/100</span>
        <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold ${isPass ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}">${isPass ? "Tuntas" : "Belum Tuntas"}</span>
      </div>
    </div>`;

  const bodyHtml = `
    <div class="flex flex-col gap-4 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-label-md text-[11px] font-bold">✓ Tuntas: ${tuntas.length} Siswa</span>
        <span class="px-3 py-1 rounded-full bg-rose-100 text-rose-800 font-label-md text-[11px] font-bold">! Belum Tuntas: ${belumTuntas.length} Siswa</span>
        ${belumUji.length ? `<span class="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-md text-[11px] font-bold">Belum Mengikuti Uji: ${belumUji.length}</span>` : ""}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 flex flex-col gap-2">
          <span class="font-headline-md text-xs font-bold text-emerald-900 flex items-center gap-1.5">
            <span class="material-symbols-outlined text-base text-emerald-700">verified</span>
            <span>Siswa Tuntas (4/4 Uji Inti ≥ ${KKM})</span>
          </span>
          <div class="flex flex-col gap-2 max-h-64 overflow-y-auto">
            ${tuntas.length ? tuntas.map(it => renderRow(it, true)).join("") : `<span class="text-on-surface-variant text-[11px]">Belum ada siswa yang menuntaskan seluruh uji inti.</span>`}
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200 flex flex-col gap-2">
          <span class="font-headline-md text-xs font-bold text-rose-900 flex items-center gap-1.5">
            <span class="material-symbols-outlined text-base text-rose-600">pending_actions</span>
            <span>Siswa Belum Tuntas</span>
          </span>
          <div class="flex flex-col gap-2 max-h-64 overflow-y-auto">
            ${belumTuntas.length ? belumTuntas.map(it => renderRow(it, false)).join("") : `<span class="text-emerald-700 font-semibold text-[11px]">Semua siswa yang dinilai sudah tuntas!</span>`}
            ${belumUji.map(u => `
              <div class="p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 flex items-center justify-between gap-2">
                <div class="flex flex-col min-w-0">
                  <span class="font-headline-md text-xs font-bold text-primary truncate">${escapeHtml(u.namaLengkap)}</span>
                  <span class="font-label-md text-[10px] text-on-surface-variant">${escapeHtml(u.kelas || "-")} • 0/4 Uji Inti</span>
                </div>
                <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-bold shrink-0">Belum Uji</span>
              </div>`).join("")}
          </div>
        </div>
      </div>
    </div>`;

  openModal({
    title: "Daftar Ketuntasan Siswa (Tuntas vs Belum Tuntas)",
    icon: "task_alt",
    bodyHtml,
    confirmText: "Tutup",
    cancelText: null,
    wide: true
  });
}

function showRemediationDetailModal() {
  const entries = Object.values(bestScoresByStudent()).filter(b => !b.passed);
  if (!entries.length) {
    openModal({
      title: "Detail Siswa Perlu Remedial",
      icon: "verified",
      message: teacherView.records.length
        ? "Seluruh siswa yang sudah mengikuti evaluasi telah tuntas mencapai KKM 75 pada semua sub-materi inti!"
        : "Belum ada data hasil evaluasi siswa.",
      confirmText: "Tutup",
      cancelText: null
    });
    return;
  }

  const cardsHtml = entries.map(entry => {
    const rec = entry.record;
    const sum = entry.summary;
    const coreTests = CORE_QUIZ_IDS.map(id => sum.perTest[id]);
    const failedTests = coreTests.filter(t => t.attempts > 0 && !t.passed);
    const missingTests = coreTests.filter(t => t.attempts === 0);

    return `
      <div class="p-4 rounded-xl bg-rose-50/70 border border-rose-200 flex flex-col gap-2.5">
        <div class="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <div class="font-headline-md text-sm font-bold text-primary">${escapeHtml(rec.namaLengkap || "Siswa")}</div>
            <div class="font-label-md text-[10px] text-on-surface-variant">${escapeHtml(rec.kelas || "-")} • Nilai Akhir: <strong class="text-rose-700">${entry.score}/100</strong> • Tuntas: ${sum.corePassed}/${sum.coreTotal} Sub-Materi</div>
          </div>
          <button type="button" data-modal-remedial="${escapeHtml(rec.userId)}" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-headline-md text-[11px] font-bold transition cursor-pointer shrink-0">
            Kirim Pesan Remedial
          </button>
        </div>

        ${failedTests.length ? `
          <div class="flex flex-col gap-1">
            <span class="font-label-md text-[10px] font-bold uppercase text-rose-800">Sub-Materi Gagal Dicapai (Skor &lt; ${KKM}):</span>
            <div class="flex flex-wrap gap-1.5">
              ${failedTests.map(t => `<span class="font-label-md text-[11px] px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-semibold">Uji ${t.no}: ${escapeHtml(t.title)} (Skor: ${t.best})</span>`).join("")}
            </div>
          </div>` : ""}

        ${missingTests.length ? `
          <div class="flex flex-col gap-1">
            <span class="font-label-md text-[10px] font-bold uppercase text-amber-800">Sub-Materi Belum Dikerjakan:</span>
            <div class="flex flex-wrap gap-1.5">
              ${missingTests.map(t => `<span class="font-label-md text-[11px] px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 font-semibold">Uji ${t.no}: ${escapeHtml(t.title)}</span>`).join("")}
            </div>
          </div>` : ""}
      </div>`;
  }).join("");

  const bodyHtml = `<div class="flex flex-col gap-3 text-xs max-h-[60vh] overflow-y-auto pr-1">${cardsHtml}</div>`;

  // Pasang handler tombol Kirim Pesan Remedial setelah modal terpasang di DOM
  const modalPromise = openModal({
    title: `Detail Siswa Belum Tuntas & Sub-Materi Remedial (${entries.length} Siswa)`,
    icon: "warning",
    bodyHtml,
    confirmText: "Tutup",
    cancelText: null,
    wide: true
  });

  requestAnimationFrame(() => {
    document.querySelectorAll("[data-modal-remedial]").forEach(btn => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.modalRemedial;
        const overlay = btn.closest("[role='dialog']");
        if (overlay) overlay.querySelector("form")?.dispatchEvent(new Event("submit", { cancelable: true }));
        setTimeout(() => sendRemedial(uid), 50);
      });
    });
  });

  return modalPromise;
}

function filteredRecords() {
  return teacherView.records.filter(r => {
    const passed = (Number(r.score) || 0) >= KKM;
    if (teacherView.status === "tuntas" && !passed) return false;
    if (teacherView.status === "remedial" && passed) return false;
    if (teacherView.kelas !== "all" && r.kelas !== teacherView.kelas) return false;
    if (teacherView.search) {
      const hay = `${r.namaLengkap || ""} ${r.email || ""}`.toLowerCase();
      if (!hay.includes(teacherView.search)) return false;
    }
    return true;
  });
}

function renderGradebook() {
  const tbody = document.getElementById("teacher-gradebook-tbody");
  const rows = filteredRecords();
  const count = document.getElementById("gradebook-count");
  if (count) {
    count.textContent = `${rows.length} dari ${teacherView.records.length} hasil evaluasi ditampilkan` +
      (teacherView.records.some(r => r.sample) ? " • baris bertanda CONTOH adalah data contoh kelas" : "");
  }
  if (!tbody) return;
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400 font-mono text-xs">${teacherView.records.length
      ? "Tidak ada data yang cocok dengan pencarian/filter."
      : "Belum ada siswa yang mengerjakan kuis. Nilai akan muncul otomatis setelah siswa menyelesaikan kuis, atau impor laporan siswa."}</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((row, idx) => {
    const b = scoreBadge(row.score);
    return `
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3 px-4 font-mono font-bold text-slate-400">${idx + 1}</td>
        <td class="py-3 px-4 font-bold text-[#17324D]">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg bg-teal-100 text-[#22A699] flex items-center justify-center font-bold text-xs uppercase shrink-0">${escapeHtml((row.namaLengkap || "S").charAt(0))}</div>
            <div class="flex flex-col">
              <span>${escapeHtml(row.namaLengkap || "Siswa")}${row.sample ? ` <span class="ml-1 font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">CONTOH</span>` : ""}</span>
              <span class="font-label-md text-[10px] text-slate-400 font-normal">${escapeHtml(row.kelas || "-")}</span>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 font-mono text-slate-500">${escapeHtml(row.email || "-")}</td>
        <td class="py-3 px-4 font-medium text-slate-700">${escapeHtml(row.quizTitle || "Evaluasi Stack & Queue")}</td>
        <td class="py-3 px-4 font-mono text-slate-500">${escapeHtml(formatDateTime(row.createdAt))}</td>
        <td class="py-3 px-4"><span class="font-mono font-bold text-sm ${b.passed ? "text-emerald-700" : "text-rose-600"}">${Number(row.score) || 0}</span></td>
        <td class="py-3 px-4">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${b.cls}">${b.passed ? "Tuntas" : "Remedial"}</span>
        </td>
      </tr>`;
  }).join("");
}

function exportGradebookCsv() {
  const rows = filteredRecords();
  if (!rows.length) {
    showAppToast("Tidak ada data nilai untuk diunduh.", "warning");
    return;
  }
  const csv = toCsv([
    ["No", "Nama Siswa", "Kelas", "Email", "Topik Uji", "Tanggal", "Skor", "Benar", "Total Soal", "Durasi (detik)", "Status"],
    ...rows.map((r, i) => [
      i + 1, r.namaLengkap, r.kelas || "", r.email, r.quizTitle, formatDateTime(r.createdAt), r.score,
      r.correctCount, r.totalQuestions, r.timeSpentSeconds, (Number(r.score) || 0) >= KKM ? "Tuntas" : "Remedial"
    ])
  ]);
  const stamp = new Date().toISOString().slice(0, 10);
  downloadFile(`buku-nilai-ruang-logika-${stamp}.csv`, "﻿" + csv, "text/csv");
  showAppToast(`${rows.length} baris nilai diunduh sebagai CSV (dapat dibuka di Excel).`, "success", "download");
}

async function importReportFlow() {
  try {
    const data = await pickJsonFile();
    if (!data) return;
    if (data.type === "ruang-logika-backup") {
      const res = importBackup(data);
      showAppToast(`Cadangan diimpor: ${res.users} akun, ${res.quiz} nilai kuis.`, "success", "upload_file");
    } else {
      const res = importStudentReport(data);
      showAppToast(`Laporan ${res.nama} diimpor (${res.records} nilai kuis).`, "success", "upload_file");
    }
    await loadTeacherData();
  } catch (e) {
    showAppToast(e.message || "Berkas tidak dapat diimpor.", "error");
  }
}

function renderActivityTable() {
  const tbody = document.getElementById("teacher-activity-tbody");
  if (!tbody) return;
  const best = bestScoresByStudent();
  const students = teacherView.users;
  if (!students.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400 font-mono text-xs">Belum ada akun siswa terdaftar.</td></tr>`;
    return;
  }
  tbody.innerHTML = students.map(u => {
    const p = teacherView.progressMap[u.uid] || null;
    const st = p ? computeState(p, u.uid) : null;
    const bestScore = best[u.uid] ? best[u.uid].score : null;
    const quizSum = best[u.uid] ? best[u.uid].summary : null;
    const lkpdDone = Boolean(p && p.lkpd && p.lkpd.submittedAt);
    return `
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3 px-4 font-bold text-[#17324D]">${escapeHtml(u.namaLengkap)}${u.sample ? ` <span class="font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">CONTOH</span>` : ""}</td>
        <td class="py-3 px-4 text-slate-500">${escapeHtml(u.kelas || "-")}</td>
        <td class="py-3 px-4 font-mono">${st ? `${st.materiDone}/${st.materiTotal}` : "0/5"}</td>
        <td class="py-3 px-4 font-mono">${st ? `${st.labDone}/${st.labTotal}` : "0/8"}</td>
        <td class="py-3 px-4 font-mono">${st ? `${st.casesSolved}/4 <span class="text-slate-400">(${st.challengeSuccessRate}%)</span>` : "0/4"}</td>
        <td class="py-3 px-4">${lkpdDone
          ? `<button type="button" data-view-lkpd="${escapeHtml(u.uid)}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold hover:bg-emerald-200 cursor-pointer"><span class="material-symbols-outlined text-xs">visibility</span>Lihat</button>`
          : `<span class="text-slate-400 text-[10px] font-bold">Belum</span>`}</td>
        <td class="py-3 px-4 font-mono font-bold ${bestScore === null ? "text-slate-400" : quizSum.passed ? "text-emerald-700" : quizSum.failed.length ? "text-rose-600" : "text-amber-700"}">${bestScore === null ? "-" : `${bestScore} <span class="text-slate-400 font-normal">(${quizSum.corePassed}/${quizSum.coreTotal})</span>`}</td>
        <td class="py-3 px-4 font-mono text-secondary font-bold">${st ? st.xp : 0}</td>
      </tr>`;
  }).join("");
  tbody.querySelectorAll("[data-view-lkpd]").forEach(btn => btn.addEventListener("click", () => viewLkpd(btn.dataset.viewLkpd)));
}

const LKPD_QUESTIONS = {
  q1: "Apa yang terjadi saat PUSH elemen ke-6 pada stack penuh, dan mengapa?",
  q2: "Setelah PUSH beberapa data lalu POP sekali, data mana yang keluar? (LIFO)",
  q3: "Setelah ENQUEUE beberapa data lalu DEQUEUE sekali, data mana yang keluar dan di mana FRONT? (FIFO)",
  q4: "Perbedaan pintu masuk/keluar Stack dan Queue beserta contoh penerapannya."
};

function viewLkpd(uid) {
  const u = teacherView.users.find(x => x.uid === uid);
  const p = teacherView.progressMap[uid];
  if (!u || !p) return;
  const answers = (p.lkpd && p.lkpd.answers) || {};
  const body = `
    <div class="flex flex-col gap-2.5 text-xs">
      <span class="font-label-md text-[11px] text-on-surface-variant">Dikirim: ${escapeHtml(formatDateTime(p.lkpd.submittedAt))}</span>
      ${Object.entries(LKPD_QUESTIONS).map(([id, q], i) => `
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-1">
          <span class="font-headline-md font-bold text-primary">${i + 1}. ${escapeHtml(q)}</span>
          <span class="text-on-surface leading-relaxed">${escapeHtml(answers[id] || "-")}</span>
        </div>`).join("")}
    </div>`;
  openModal({ title: `LKPD Virtual: ${u.namaLengkap}`, icon: "edit_note", bodyHtml: body, confirmText: "Tutup", cancelText: null, wide: true });
}

function renderRemediation() {
  const el = document.getElementById("teacher-remediation-list");
  if (!el) return;
  const list = Object.values(bestScoresByStudent()).filter(b => b.summary.failed.length > 0).map(b => ({ ...b.record, failedTests: b.summary.failed }));
  if (!list.length) {
    el.innerHTML = `<div class="p-4 text-xs text-slate-400 font-mono text-center">${teacherView.records.length ? "Seluruh siswa telah tuntas mencapai KKM!" : "Belum ada data nilai siswa."}</div>`;
    return;
  }
  const sent = new Set(getNotifications().filter(n => !n.read).map(n => n.toUid));
  el.innerHTML = list.map(item => {
    const p = teacherView.progressMap[item.userId];
    const st = p ? computeState(p, item.userId) : null;
    const weak = item.failedTests.map(t => `Uji ${t.no} (${t.best})`).join(", ");
    const already = sent.has(item.userId);
    return `
      <div class="p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between gap-2 text-xs">
        <div class="min-w-0">
          <div class="font-bold text-[#17324D] truncate">${escapeHtml(item.namaLengkap)}</div>
          <div class="text-[10px] text-slate-500 font-mono">Nilai akhir: ${Number(item.score) || 0}/100 • Belum tuntas: ${escapeHtml(weak)}</div>
        </div>
        <button type="button" data-remedial="${escapeHtml(item.userId)}" class="px-2.5 py-1 rounded-lg ${already ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"} text-white font-bold text-[10px] transition-all shrink-0 cursor-pointer">
          ${already ? "Terkirim ✓" : "Kirim Remedial"}
        </button>
      </div>`;
  }).join("");
  el.querySelectorAll("[data-remedial]").forEach(btn => btn.addEventListener("click", () => sendRemedial(btn.dataset.remedial)));
}

async function sendRemedial(uid) {
  const rec = Object.values(bestScoresByStudent()).find(b => b.record.userId === uid);
  if (!rec) return;
  const teacher = getSession();
  const values = await openModal({
    title: `Kirim Remedial ke ${rec.record.namaLengkap}`,
    icon: "campaign",
    message: "Pesan ini akan muncul di Dashboard Siswa saat siswa masuk ke akunnya.",
    fields: [{
      name: "message", label: "Pesan Remedial", type: "textarea", rows: 4, required: true,
      value: `Halo ${rec.record.namaLengkap}, ${rec.summary.failed.map(t => `Uji Kompetensi ${t.no} (${t.title}) skormu ${t.best}`).join("; ")} — belum mencapai KKM ${KKM}. Pelajari ulang materinya, lalu kerjakan ulang uji tersebut di menu Kuis & Evaluasi. Semangat!`
    }],
    confirmText: "Kirim Pesan"
  });
  if (!values) return;
  const note = addNotification({ toUid: uid, toName: rec.record.namaLengkap, fromName: teacher ? teacher.namaLengkap : "Guru", message: values.message, type: "remedial" });
  if (isConfigured) {
    const sent = await pushNotification(note);
    if (!sent) {
      showAppToast("Pesan tersimpan di perangkat ini, tetapi gagal dikirim ke cloud. Periksa koneksi lalu coba lagi.", "warning");
      renderRemediation();
      return;
    }
  }
  showAppToast(`Pesan remedial terkirim ke ${rec.record.namaLengkap}.`, "success", "campaign");
  renderRemediation();
}

function showDeniedToast() {
  const denied = new URLSearchParams(window.location.search).get("denied");
  if (denied) showAppToast(`Halaman ${denied} tidak tersedia untuk peranmu. Kamu diarahkan ke dashboard yang sesuai.`, "warning", "lock_person");
}

/**
 * Engine untuk Dashboard Admin (dashboard-admin.html)
 */
const adminView = { users: [], search: "", role: "all" };

export async function initAdminDashboard() {
  const user = protectPage(["admin"]);
  if (!user) return;

  document.querySelectorAll(".user-display-name").forEach(el => { el.textContent = user.namaLengkap; });
  initDashboardSidebar();
  initDashboardTabSwitching();
  showDeniedToast();

  const statDbStatus = document.getElementById("admin-db-status");
  if (statDbStatus) {
    statDbStatus.innerHTML = isConfigured
      ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold"><span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Firebase Terkoneksi Aktif</span>`
      : `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold"><span class="w-2 h-2 rounded-full bg-amber-500"></span> Mode Penyimpanan Lokal</span>`;
  }
  const desc = document.getElementById("admin-users-desc");
  if (desc && !isConfigured) {
    desc.innerHTML = "Daftar akun siswa, pengajar, dan administrator yang tersimpan di penyimpanan lokal Ruang Logika (setara koleksi <code>users</code>).";
  }

  const search = document.getElementById("admin-user-search");
  if (search) search.addEventListener("input", () => { adminView.search = search.value.trim().toLowerCase(); renderUsersTable(); });
  const fRole = document.getElementById("admin-user-filter-role");
  if (fRole) fRole.addEventListener("change", () => { adminView.role = fRole.value; renderUsersTable(); });
  const addBtn = document.getElementById("btn-admin-add-user");
  if (addBtn) addBtn.addEventListener("click", addUserFlow);

  initAdminDataTools();
  await refreshAdmin();
}

async function refreshAdmin() {
  adminView.users = await getAllUsersList();
  const records = await getAllStudentsProgress();
  const set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  set("admin-stat-total-users", `${adminView.users.length} Akun`);
  set("admin-stat-total-quizzes", `${records.length} Dokumen`);

  // Latensi penyimpanan (diukur langsung)
  if (isConfigured) {
    set("admin-latency-label", "Latensi Cloud Firestore");
    try {
      const ms = await measureCloudLatency();
      set("admin-latency", ms === null ? "-" : `${ms} ms`);
    } catch (e) {
      set("admin-latency", "Gagal");
    }
  } else {
    set("admin-latency-label", "Latensi Penyimpanan Lokal");
    const ms = measureStorageLatencyMs();
    set("admin-latency", ms === null ? "-" : `${ms.toFixed(2)} ms`);
  }
  set("admin-rules-status", "RBAC Aktif");

  set("admin-users-collection-badge", `${adminView.users.length} dokumen`);
  set("admin-progress-collection-badge", `${records.length} dokumen`);
  set("admin-storage-mode", isConfigured ? "Firebase + Lokal" : "Lokal (Browser)");
  set("admin-storage-size", `${(storageUsageBytes() / 1024).toFixed(1)} KB`);
  const sample = hasSampleData();
  set("admin-sample-status", sample ? "Termuat" : "Tidak ada");
  set("btn-admin-sample-text", sample ? "Hapus Data Contoh Kelas" : "Muat Data Contoh Kelas");

  renderUsersTable();
}

function renderUsersTable() {
  const usersTbody = document.getElementById("admin-users-tbody");
  if (!usersTbody) return;
  const me = getSession();
  const rows = adminView.users.filter(u => {
    if (adminView.role !== "all" && u.role !== adminView.role) return false;
    if (adminView.search && !`${u.namaLengkap} ${u.email}`.toLowerCase().includes(adminView.search)) return false;
    return true;
  }).sort((a, b) => String(a.namaLengkap || "").localeCompare(String(b.namaLengkap || ""), "id", { sensitivity: "base" }));
  if (!rows.length) {
    usersTbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400 font-mono text-xs">Tidak ada pengguna yang cocok.</td></tr>`;
    return;
  }
  usersTbody.innerHTML = rows.map((u, idx) => {
    const roleBadge = u.role === "admin"
      ? "bg-purple-100 text-purple-800 border-purple-200"
      : u.role === "guru" ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-teal-100 text-teal-800 border-teal-200";
    const active = u.status !== "nonaktif";
    const isMe = me && me.uid === u.uid;
    const tags = [
      u.demo ? "DEMO" : "", u.sample ? "CONTOH" : "", u.imported ? "IMPOR" : "", isMe ? "ANDA" : ""
    ].filter(Boolean).map(t => `<span class="font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">${t}</span>`).join(" ");
    return `
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3.5 px-4 font-mono font-bold text-slate-400">${idx + 1}</td>
        <td class="py-3.5 px-4 font-bold text-[#17324D]">
          <div class="flex flex-col gap-0.5">
            <span>${escapeHtml(u.namaLengkap)} ${tags}</span>
            <span class="font-label-md text-[10px] text-slate-400 font-normal">${escapeHtml(u.kelas || "-")}</span>
          </div>
        </td>
        <td class="py-3.5 px-4 font-mono text-slate-600">${escapeHtml(u.email)}</td>
        <td class="py-3.5 px-4">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${roleBadge} uppercase tracking-wider font-mono">${escapeHtml(u.role)}</span>
        </td>
        <td class="py-3.5 px-4 font-mono text-slate-500">${escapeHtml(formatDateTime(u.createdAt))}</td>
        <td class="py-3.5 px-4">
          <div class="flex flex-col gap-0.5">
            <span class="inline-flex items-center gap-1 ${active ? "text-emerald-700" : "text-rose-600"} font-bold">
              <span class="w-2 h-2 rounded-full ${active ? "bg-emerald-500" : "bg-rose-500"}"></span> ${active ? "Aktif" : "Nonaktif"}
            </span>
            <span class="font-label-md text-[10px] text-slate-400">${u.lastLogin ? `Login: ${escapeHtml(formatDateTime(u.lastLogin))}` : "Belum pernah login"}</span>
          </div>
        </td>
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-1">
            <button type="button" data-user-action="edit" data-uid="${escapeHtml(u.uid)}" title="Ubah data" class="p-1.5 rounded-lg hover:bg-surface-container-high text-primary cursor-pointer"><span class="material-symbols-outlined text-base">edit</span></button>
            <button type="button" data-user-action="password" data-uid="${escapeHtml(u.uid)}" title="Reset kata sandi" class="p-1.5 rounded-lg hover:bg-surface-container-high text-primary cursor-pointer"><span class="material-symbols-outlined text-base">key</span></button>
            ${isMe ? "" : `
            <button type="button" data-user-action="toggle" data-uid="${escapeHtml(u.uid)}" title="${active ? "Nonaktifkan" : "Aktifkan"}" class="p-1.5 rounded-lg hover:bg-surface-container-high ${active ? "text-amber-700" : "text-emerald-700"} cursor-pointer"><span class="material-symbols-outlined text-base">${active ? "block" : "check_circle"}</span></button>
            <button type="button" data-user-action="delete" data-uid="${escapeHtml(u.uid)}" title="Hapus akun" class="p-1.5 rounded-lg hover:bg-error-container/40 text-error cursor-pointer"><span class="material-symbols-outlined text-base">delete</span></button>`}
          </div>
        </td>
      </tr>`;
  }).join("");
  usersTbody.querySelectorAll("[data-user-action]").forEach(btn => {
    btn.addEventListener("click", () => handleUserAction(btn.dataset.userAction, btn.dataset.uid));
  });
}

const KELAS_OPTIONS = ["Kelas X-1", "Kelas X-2", "Kelas X-3", "Kelas X-4", "Kelas X-5", "Kelas X-6", "Kelas X-7", "Kelas X-8"].map(k => ({ value: k, label: k }));
const ROLE_OPTIONS = [{ value: "siswa", label: "Siswa" }, { value: "guru", label: "Guru" }, { value: "admin", label: "Admin" }];

/** Terapkan perubahan ke Firestore lebih dulu (akun Firebase), baru ke salinan lokal. */
async function applyUserPatch(u, patch) {
  if (u.firebase) {
    try {
      await updateUserCloud(u.uid, patch);
    } catch (e) {
      console.warn("Gagal memperbarui pengguna di Firestore:", e);
      showAppToast(`Gagal menyimpan ke Firebase: ${e.message || e}`, "error");
      return false;
    }
  }
  updateUser(u.uid, patch);
  return true;
}

async function handleUserAction(action, uid) {
  const u = findUser(uid);
  if (!u) return;
  if (action === "edit") {
    const values = await openModal({
      title: `Ubah Data: ${u.namaLengkap}`,
      icon: "manage_accounts",
      fields: [
        { name: "namaLengkap", label: "Nama Lengkap", value: u.namaLengkap, required: true },
        { name: "role", label: "Peran", type: "select", value: u.role, options: ROLE_OPTIONS },
        { name: "kelas", label: "Kelas (untuk siswa)", type: "select", value: u.kelas, options: KELAS_OPTIONS.some(o => o.value === u.kelas) ? KELAS_OPTIONS : [{ value: u.kelas || "", label: u.kelas || "-" }, ...KELAS_OPTIONS] }
      ],
      validate: v => {
        const me = getSession();
        if (me && me.uid === uid && v.role !== "admin") return "Kamu tidak dapat menurunkan peran akunmu sendiri.";
        return v.namaLengkap.trim().length < 3 ? "Nama minimal 3 karakter." : null;
      }
    });
    if (!values) return;
    const patch = {
      namaLengkap: values.namaLengkap.trim(),
      role: values.role,
      kelas: values.role === "siswa" ? values.kelas : (values.role === "guru" ? "Guru Informatika" : "Administrator Lab")
    };
    if (!(await applyUserPatch(u, patch))) return;
    showAppToast(`Data ${patch.namaLengkap} diperbarui.`, "success");
  } else if (action === "password") {
    if (u.firebase) {
      const ok = await openModal({
        title: `Reset Kata Sandi: ${u.namaLengkap}`,
        icon: "key",
        message: `Firebase akan mengirim tautan untuk membuat kata sandi baru ke ${u.email}. Pemilik akun membuka email tersebut lalu menetapkan sandinya sendiri.`,
        confirmText: "Kirim Email Reset"
      });
      if (!ok) return;
      try {
        await sendResetEmail(u.email);
        showAppToast(`Tautan reset kata sandi dikirim ke ${u.email}.`, "success", "mail");
      } catch (e) {
        showAppToast(`Gagal mengirim email reset: ${e.message || e}`, "error");
      }
      return;
    }
    const values = await openModal({
      title: `Reset Kata Sandi: ${u.namaLengkap}`,
      icon: "key",
      message: "Tetapkan kata sandi baru lalu sampaikan kepada pemilik akun.",
      fields: [
        { name: "pass", label: "Kata Sandi Baru", type: "password", required: true, hint: "Minimal 6 karakter" },
        { name: "confirm", label: "Ulangi Kata Sandi", type: "password", required: true }
      ],
      validate: v => v.pass.length < 6 ? "Kata sandi minimal 6 karakter." : (v.pass !== v.confirm ? "Konfirmasi kata sandi tidak sama." : null),
      confirmText: "Simpan Sandi Baru"
    });
    if (!values) return;
    const res = await setUserPassword(uid, values.pass);
    showAppToast(res.success ? `Kata sandi ${u.namaLengkap} berhasil direset.` : res.error, res.success ? "success" : "error");
  } else if (action === "toggle") {
    const next = u.status === "nonaktif" ? "aktif" : "nonaktif";
    if (!(await applyUserPatch(u, { status: next }))) return;
    showAppToast(`Akun ${u.namaLengkap} ${next === "aktif" ? "diaktifkan kembali" : "dinonaktifkan (tidak dapat login)"}.`, next === "aktif" ? "success" : "warning");
  } else if (action === "delete") {
    const ok = await openModal({
      title: `Hapus Akun ${u.namaLengkap}?`,
      icon: "delete_forever",
      message: u.firebase
        ? "Profil, progres belajar, nilai kuis, dan pesan milik pengguna ini akan dihapus permanen dari Firestore dan tidak dapat dipulihkan. Email loginnya masih tercatat di Firebase Console › Authentication; hapus juga di sana bila email itu ingin dipakai mendaftar ulang."
        : "Akun, progres belajar, dan seluruh nilai kuis milik pengguna ini akan dihapus permanen dari penyimpanan dan tidak dapat dipulihkan.",
      confirmText: "Hapus Permanen",
      danger: true
    });
    if (!ok) return;
    if (u.firebase) {
      try {
        await deleteUserCloud(uid);
      } catch (e) {
        showAppToast(`Gagal menghapus di Firebase: ${e.message || e}`, "error");
        return;
      }
    }
    deleteUser(uid);
    showAppToast(`Akun ${u.namaLengkap} telah dihapus.`, "info");
  }
  await refreshAdmin();
}

async function addUserFlow() {
  const values = await openModal({
    title: "Tambah Pengguna Baru",
    icon: "person_add",
    fields: [
      { name: "namaLengkap", label: "Nama Lengkap", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "role", label: "Peran", type: "select", value: "siswa", options: ROLE_OPTIONS },
      { name: "kelas", label: "Kelas (untuk siswa)", type: "select", value: "Kelas X-1", options: KELAS_OPTIONS },
      { name: "password", label: "Kata Sandi Awal", type: "password", required: true, hint: "Minimal 6 karakter. Sampaikan kepada pemilik akun." }
    ],
    validate: v => v.password.length < 6 ? "Kata sandi minimal 6 karakter." : null,
    confirmText: "Buat Akun"
  });
  if (!values) return;
  let res;
  if (isConfigured) {
    try {
      const created = await createUserCloud(values);
      upsertExternalUser(created);
      res = { success: true, user: created };
    } catch (e) {
      res = { success: false, error: e.code === "auth/email-already-in-use" ? "Email ini telah terdaftar." : (e.code === "auth/invalid-email" ? "Format email tidak valid." : (e.message || String(e))) };
    }
  } else {
    res = await createLocalUser(values);
  }
  if (!res.success) {
    showAppToast(res.error, "error");
    return;
  }
  showAppToast(`Akun ${res.user.namaLengkap} (${res.user.role}) berhasil dibuat.`, "success", "person_add");
  await refreshAdmin();
}

function initAdminDataTools() {
  const settings = getSettings();
  const codeGuru = document.getElementById("admin-code-guru");
  const codeAdmin = document.getElementById("admin-code-admin");
  if (codeGuru) codeGuru.value = settings.accessCodes.guru;
  if (codeAdmin) codeAdmin.value = settings.accessCodes.admin;
  if (isConfigured) {
    loadAccessCodes().then(codes => {
      if (!codes) {
        showAppToast("Kode akses masih bawaan (GURU-RL-2026 / ADMIN-RL-2026). Segera ganti dan simpan kode baru di menu Status Penyimpanan.", "warning", "key");
        return;
      }
      if (codeGuru && codes.guru) codeGuru.value = codes.guru;
      if (codeAdmin && codes.admin) codeAdmin.value = codes.admin;
      saveSettings({ accessCodes: { guru: codes.guru, admin: codes.admin } });
    }).catch(e => console.warn("Gagal memuat kode akses dari Firestore:", e));
  }

  const saveCodes = document.getElementById("btn-admin-save-codes");
  if (saveCodes) saveCodes.addEventListener("click", async () => {
    const g = (codeGuru.value || "").trim().toUpperCase();
    const a = (codeAdmin.value || "").trim().toUpperCase();
    if (g.length < 4 || a.length < 4) {
      showAppToast("Kode akses minimal 4 karakter.", "warning");
      return;
    }
    if (g === a) {
      showAppToast("Kode guru dan kode admin harus berbeda.", "warning");
      return;
    }
    if (isConfigured) {
      try {
        await saveAccessCodes({ guru: g, admin: a });
      } catch (e) {
        showAppToast(`Gagal menyimpan kode ke Firebase: ${e.message || e}`, "error");
        return;
      }
    }
    saveSettings({ accessCodes: { guru: g, admin: a } });
    codeGuru.value = g;
    codeAdmin.value = a;
    showAppToast("Kode akses pendaftaran guru & admin disimpan.", "success", "key");
  });

  const sampleBtn = document.getElementById("btn-admin-sample");
  if (sampleBtn) sampleBtn.addEventListener("click", async () => {
    if (hasSampleData()) {
      const n = removeSampleData();
      showAppToast(`${n} akun data contoh beserta nilainya dihapus.`, "info");
    } else {
      const n = loadSampleData();
      showAppToast(`${n} siswa contoh dengan nilai & progres dimuat (ditandai CONTOH).`, "success", "group_add");
    }
    await refreshAdmin();
  });

  const exportBtn = document.getElementById("btn-admin-export");
  if (exportBtn) exportBtn.addEventListener("click", () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(`cadangan-ruang-logika-${stamp}.json`, JSON.stringify(exportBackup(), null, 2));
    showAppToast("Cadangan seluruh data diunduh. Simpan berkas ini dengan aman.", "success", "download");
  });

  const importBtn = document.getElementById("btn-admin-import");
  if (importBtn) importBtn.addEventListener("click", async () => {
    try {
      const data = await pickJsonFile();
      if (!data) return;
      if (data.type === "ruang-logika-backup") {
        const res = importBackup(data);
        showAppToast(`Cadangan diimpor: ${res.users} akun, ${res.quiz} nilai kuis.`, "success", "upload_file");
      } else {
        const res = importStudentReport(data);
        showAppToast(`Laporan ${res.nama} diimpor (${res.records} nilai kuis).`, "success", "upload_file");
      }
      await refreshAdmin();
    } catch (e) {
      showAppToast(e.message || "Berkas tidak dapat diimpor.", "error");
    }
  });

  const resetBtn = document.getElementById("btn-admin-reset");
  if (resetBtn) resetBtn.addEventListener("click", async () => {
    const values = await openModal({
      title: "Reset Seluruh Data Ruang Logika?",
      icon: "delete_forever",
      message: "Semua akun (kecuali akun demo yang dibuat ulang), progres belajar, nilai kuis, LKPD, dan pesan akan dihapus permanen dari browser ini. Unduh cadangan terlebih dahulu bila diperlukan.",
      fields: [{ name: "confirm", label: 'Ketik "RESET" untuk melanjutkan', required: true }],
      validate: v => v.confirm.trim().toUpperCase() === "RESET" ? null : 'Ketik "RESET" dengan benar.',
      confirmText: "Hapus Semua Data",
      danger: true
    });
    if (!values) return;
    resetAllData();
    window.location.href = "login.html";
  });
}

/**
 * Pengatur Navigasi Sidebar Responsif & Tombol Logout
 */
export function initDashboardSidebar() {
  const toggleBtn = document.getElementById("btn-toggle-sidebar");
  const sidebar = document.getElementById("dashboard-sidebar");
  const overlay = document.getElementById("sidebar-overlay");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("-translate-x-full");
      if (overlay) overlay.classList.toggle("hidden");
    });
  }

  if (overlay && sidebar) {
    overlay.addEventListener("click", () => {
      sidebar.classList.add("-translate-x-full");
      overlay.classList.add("hidden");
    });
  }

  // Tombol logout ditangani terpusat oleh js/main.js (handleLogout)
}

/**
 * 4. SINGLE-PAGE TAB SWITCHING (DASHBOARD GURU & ADMIN)
 * Secara bawaan (default), hanya seksi Dashboard yang terlihat (display: block/flex).
 * Seksi lain disembunyikan (display: none).
 * Ketika menu samping diklik, sembunyikan seksi aktif dan tampilkan seksi yang dipilih,
 * serta perbarui status active pada tombol sidebar secara dinamis.
 */
export function initDashboardTabSwitching() {
  const tabButtons = document.querySelectorAll(".sidebar-tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  if (tabButtons.length === 0 || tabPanes.length === 0) return;

  function switchTab(targetId) {
    if (!targetId) return;

    // Bersihkan karakter hash jika ada
    const cleanId = targetId.replace(/^#/, "");

    // Validasi apakah elemen tab target ada di DOM
    const targetPane = document.getElementById(cleanId);
    if (!targetPane) return;

    // Sembunyikan seluruh seksi tab
    tabPanes.forEach(pane => {
      pane.classList.add("hidden");
      pane.classList.remove("active-tab");
      pane.style.display = "none";
    });

    // Tampilkan seksi tab yang dituju
    targetPane.classList.remove("hidden");
    targetPane.classList.add("active-tab");
    targetPane.style.display = "flex";

    // Perbarui gaya tombol sidebar aktif
    tabButtons.forEach(btn => {
      const btnTarget = btn.getAttribute("data-tab-target") || (btn.getAttribute("href") ? btn.getAttribute("href").replace(/^#/, "") : "");
      const isMatch = btnTarget === cleanId || (cleanId === "tab-dashboard" && (btnTarget === "tab-dashboard" || btnTarget === "dashboard"));

      if (isMatch) {
        btn.classList.add("active", "bg-primary-container", "text-on-primary-container", "font-bold", "shadow-sm");
        btn.classList.remove("text-on-surface-variant", "font-semibold");
        const icon = btn.querySelector(".material-symbols-outlined");
        if (icon) {
          icon.className = "material-symbols-outlined text-lg text-secondary";
        }
      } else {
        btn.classList.remove("active", "bg-primary-container", "text-on-primary-container", "font-bold", "shadow-sm");
        btn.classList.add("text-on-surface-variant", "font-semibold");
        const icon = btn.querySelector(".material-symbols-outlined");
        if (icon) {
          icon.className = "material-symbols-outlined text-lg text-on-surface-variant";
        }
      }
    });

    // Tutup sidebar mobile jika terbuka
    const sidebar = document.getElementById("dashboard-sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    if (sidebar && !sidebar.classList.contains("-translate-x-full") && window.innerWidth < 1024) {
      sidebar.classList.add("-translate-x-full");
      if (overlay) overlay.classList.add("hidden");
    }

    // Gulir ke atas
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Pasang listener klik ke setiap tombol sidebar tab
  tabButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      const target = btn.getAttribute("data-tab-target") || (btn.getAttribute("href") ? btn.getAttribute("href").replace(/^#/, "") : "");
      if (target && target !== "logout" && !btn.classList.contains("btn-logout-action")) {
        e.preventDefault();
        switchTab(target);
        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, `#${target}`);
        }
      }
    });
  });

  // Hubungkan tombol pintasan di kartu overview yang memiliki atribut data-tab-target
  document.querySelectorAll("[data-tab-target]:not(.sidebar-tab-btn)").forEach(quickBtn => {
    quickBtn.addEventListener("click", (e) => {
      const target = quickBtn.getAttribute("data-tab-target");
      if (target) {
        e.preventDefault();
        switchTab(target);
        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, `#${target}`);
        }
      }
    });
  });

  // Deteksi URL hash awal saat halaman dimuat
  const initialHash = window.location.hash ? window.location.hash.replace(/^#/, "") : "";
  if (initialHash && document.getElementById(initialHash)) {
    switchTab(initialHash);
  } else {
    // Default: Tampilkan hanya seksi Dashboard
    switchTab("tab-dashboard");
  }

  // Dengarkan event perpindahan hash browser
  window.addEventListener("hashchange", () => {
    const hash = window.location.hash ? window.location.hash.replace(/^#/, "") : "";
    if (hash && document.getElementById(hash)) {
      switchTab(hash);
    }
  });
}

// Auto-detect halaman dashboard mana yang sedang aktif
function runDashboardBootstrap() {
  if (document.getElementById("student-dashboard-root")) {
    initStudentDashboard();
  }
  if (document.getElementById("teacher-dashboard-root")) {
    initTeacherDashboard();
  }
  if (document.getElementById("admin-dashboard-root")) {
    initAdminDashboard();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", runDashboardBootstrap);
} else {
  runDashboardBootstrap();
}
