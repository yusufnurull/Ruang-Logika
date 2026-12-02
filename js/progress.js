/**
 * RUANG LOGIKA — Mesin Progres Belajar (js/progress.js)
 * Menghitung XP, level, streak, status 4 modul, dan 7 pos Peta Belajar
 * dari aktivitas nyata siswa (materi, lab, tantangan, LKPD, kuis).
 * Pengembang: Yusuf Nurul Huda
 */

import {
  getProgress, saveProgress, getQuizHistory, activeUid, KKM, XP_PER_LEVEL, todayKey, nowIso
} from "./store.js";

export const CHALLENGE_XP = 50;
export const MATERI_XP = 20;
export const CHECK_XP = 10;
export const LAB_XP = 10;
export const LKPD_XP = 30;
export const POS_XP = { 1: 100, 2: 100, 3: 150, 4: 200, 5: 120, 6: 150, 7: 200 };

export const LEVEL_TITLES = ["Pemula", "Perintis", "Analis", "Explorer", "Arsitek", "Master Logika"];

export const BAB_LIST = [
  { id: "bab1", label: "1. Pengantar Struktur Data", anchor: "pengantar" },
  { id: "bab2", label: "2. Konsep Stack (LIFO)", anchor: "stack-konsep" },
  { id: "bab3", label: "3. Konsep Queue (FIFO)", anchor: "queue-konsep" },
  { id: "bab4", label: "4. Tabel Perbandingan", anchor: "komparasi" },
  { id: "bab5", label: "5. Kesimpulan & Praktik", anchor: "ringkasan" }
];

export const BAB1_CHECK_IDS = ["ct1", "ct2", "ct3", "ct4"];

export function areBab1ChecksAnswered(p = getProgress()) {
  return BAB1_CHECK_IDS.every(id => p.checkAnswers[id] || p.checks[id]);
}

export function isBabComplete(p, babId) {
  return Boolean(p.materi[babId] && (babId !== "bab1" || areBab1ChecksAnswered(p)));
}

export const CASE_META = {
  case1: { title: "Kasus 1: Antrean Loket Kantin", short: "Antrean Kantin", type: "Queue" },
  case2: { title: "Kasus 2: Undo Teks Editor", short: "Undo Editor", type: "Stack" },
  case3: { title: "Kasus 3: Pemeriksaan Kurung Seimbang", short: "Kurung Seimbang", type: "Stack" },
  case4: { title: "Kasus 4: Susun Algoritma Loket Bioskop", short: "Loket Bioskop", type: "Queue" }
};

export const POS_META = {
  1: {
    badge: "POS 01 • FONDASI", code: "MODUL-LOG-01", category: "fondasi", lencana: "Logika Mula",
    title: "Gerbang Logika & Pseudocode",
    desc: "Memahami alur sekuensial, percabangan Boolean, dan notasi algoritma standar sebelum masuk struktur data fisik.",
    detail: "Memahami empat pilar Berpikir Komputasional (dekomposisi, pengenalan pola, abstraksi, algoritma) serta cara menuliskan langkah penyelesaian masalah dalam bentuk pseudocode yang runtut.",
    outcomes: [
      "Mampu memecah masalah besar menjadi langkah-langkah kecil (dekomposisi).",
      "Mengenali pola dan mengabaikan detail yang tidak penting (abstraksi).",
      "Menerjemahkan bahasa manusia ke pseudocode baku."
    ],
    time: "⏱ 15 Menit", link: "materi.html#pengantar", linkText: "Buka Materi Bab 01", icon: "psychology"
  },
  2: {
    badge: "POS 02 • KONSEPTUAL", code: "MODUL-STK-02", category: "stack", lencana: "Penjaga Tumpukan",
    title: "Konsep Stack & Prinsip LIFO",
    desc: "Filosofi Last-In-First-Out, representasi susunan piring di kafetaria, dan penunjuk memori puncak (Top Pointer).",
    detail: "Eksplorasi mendalam karakteristik Last-In-First-Out, pergerakan pointer puncak (TOP), serta analogi tumpukan buku dan piring kantin.",
    outcomes: [
      "Menganalisis prinsip kerja LIFO dalam pemrosesan data.",
      "Mengenali fungsi pointer TOP dalam alokasi memori.",
      "Menyebutkan penerapan Stack: Undo, tombol Back, dan Call Stack."
    ],
    time: "⏱ 20 Menit", link: "materi.html#stack-konsep", linkText: "Buka Modul Stack", icon: "layers"
  },
  3: {
    badge: "POS 03 • LABORATORIUM VIRTUAL", code: "MODUL-STK-03", category: "stack", lencana: "Laboran Stack",
    title: "Eksperimen Lab Stack: Operasi Push & Pop",
    desc: "Simulasi interaktif memasukkan elemen ke dalam tumpukan, mendeteksi Stack Overflow, serta menangani Stack Underflow secara visual.",
    detail: "Pada laboratorium virtual ini, Anda memanipulasi susunan memori bertumpuk. Cobalah memasukkan data hingga batas ambang (Push) lalu mengambil elemen teratas (Pop) untuk menganalisis perubahan pointer TOP.",
    outcomes: [
      "Mengamati mekanisme kerja LIFO pada memori tumpukan.",
      "Mendeteksi kondisi Overfill (Stack Overflow) dan Kosong (Underflow).",
      "Menghubungkan operasi tumpukan dengan eksekusi call-stack program."
    ],
    time: "⏱ 25 Menit", link: "laboratorium.html?mode=stack", linkText: "Lanjutkan ke Lab Stack", icon: "science"
  },
  4: {
    badge: "POS 04 • STUDI KASUS NYATA", code: "STUDI-KAS-01", category: "stack", lencana: "Ahli Undo",
    title: "Tantangan Studi Kasus: Undo & Redo Editor Teks",
    desc: "Menerapkan dua stack paralel untuk merekonstruksi riwayat ketikan pengguna aplikasi seperti Google Docs atau VS Code.",
    detail: "Menerapkan konsep Stack untuk merekonstruksi riwayat ketikan pengguna aplikasi seperti Google Docs atau VS Code: aksi terakhir di TOP dibatalkan paling awal.",
    outcomes: [
      "Menentukan struktur data yang tepat untuk fitur Undo.",
      "Menjelaskan alasan aksi terakhir dibatalkan lebih dulu (LIFO).",
      "Menyusun mekanisme Push saat mengetik dan Pop saat Undo."
    ],
    time: "⏱ 30 Menit", link: "tantangan.html#section-case2", linkText: "Buka Studi Kasus Undo/Redo", icon: "assignment"
  },
  5: {
    badge: "POS 05 • KONSEP LANJUTAN", code: "MODUL-QUE-05", category: "queue", lencana: "Pengatur Antrean",
    title: "Konsep Antrean Queue & Prinsip FIFO",
    desc: "Studi mekanisme First-In-First-Out, penunjuk Front dan Rear, serta konsep Circular Queue untuk efisiensi ruang memori.",
    detail: "Studi mekanisme First-In-First-Out, penunjuk Front dan Rear, serta penerapan antrean pada printer, CPU, dan server pesan.",
    outcomes: [
      "Memahami prinsip elemen pertama masuk, pertama dilayani (FIFO).",
      "Mengetahui peran pointer Front dan Rear pada array linier.",
      "Membandingkan Queue dengan Stack berdasarkan ujung aksesnya."
    ],
    time: "⏱ 20 Menit", link: "materi.html#queue-konsep", linkText: "Pelajari Modul Queue", icon: "queue"
  },
  6: {
    badge: "POS 06 • SIMULASI TERAPAN", code: "SIMULASI-QUE-06", category: "queue", lencana: "Manajer Loket",
    title: "Simulasi Antrean Tiket Bioskop & Printer Spooler",
    desc: "Model antrean dinamis pengunjung loket dan urutan cetak dokumen sistem operasi (Enqueue & Dequeue).",
    detail: "Jalankan simulator Queue di laboratorium (Enqueue, Dequeue, cek FRONT/REAR, batas kapasitas) lalu selesaikan studi kasus antrean kantin dan susun algoritma loket tiket bioskop.",
    outcomes: [
      "Mendemonstrasikan Enqueue di REAR dan Dequeue di FRONT.",
      "Mengenali kondisi antrean penuh (Overflow) dan kosong (Underflow).",
      "Menyusun langkah algoritma pelayanan antrean secara runtut."
    ],
    time: "⏱ 30 Menit", link: "laboratorium.html?mode=queue", linkText: "Buka Simulator Queue", icon: "confirmation_number"
  },
  7: {
    badge: "POS PUNCAK • EVALUASI CAPAIAN", code: "EVAL-SEM-07", category: "evaluasi", lencana: "Master Struktur Data",
    title: "Uji Kompetensi per Materi",
    desc: "Buktikan pemahamanmu lewat uji kompetensi untuk setiap materi: Berpikir Komputasional, Stack, Queue, serta Perbandingan & Penerapannya.",
    detail: "Kerjakan empat uji kompetensi inti (masing-masing 5 soal). Capai skor minimal KKM 75 pada setiap uji untuk membuka sertifikat digital kompetensi.",
    outcomes: [
      "Menelusuri hasil serangkaian operasi Stack dan Queue.",
      "Menganalisis kondisi Overflow dan Underflow.",
      "Memilih struktur data yang tepat untuk kasus nyata."
    ],
    time: "⏱ 4 × 8 Menit", link: "kuis.html", linkText: "Buka Uji Kompetensi", icon: "flag"
  }
};

// ==========================================================================
// 1. XP, LEVEL, STREAK
// ==========================================================================
export function xpTotal(p) {
  return (p.xpLog || []).reduce((sum, x) => sum + (Number(x.amount) || 0), 0);
}

export function levelInfo(xp) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return { level, title, xp, nextLevelXp: level * XP_PER_LEVEL, intoLevel: xp - (level - 1) * XP_PER_LEVEL };
}

function startOfWeek(date = new Date()) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // Senin = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d;
}

export function weeklyXp(p) {
  const start = startOfWeek().getTime();
  return (p.xpLog || []).filter(x => Date.parse(x.ts) >= start).reduce((s, x) => s + (Number(x.amount) || 0), 0);
}

export function streakDays(p) {
  const days = new Set(p.days || []);
  const cursor = new Date();
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(todayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function hasKey(p, key) {
  return (p.xpLog || []).some(x => x.key === key);
}

function grantXp(p, amount, reason, key = null) {
  if (key && hasKey(p, key)) return 0;
  p.xpLog.push({ key, amount, reason, ts: nowIso() });
  return amount;
}

// ==========================================================================
// 2. STATISTIK KUIS
// ==========================================================================
/**
 * Uji kompetensi per materi (5 soal per uji). Empat uji inti wajib tuntas (skor ≥ KKM)
 * untuk menyelesaikan Pos 7 dan menerbitkan sertifikat. Uji Tree & Graph adalah pengayaan.
 */
export const QUIZ_SETS = [
  { id: "uk-1", no: 1, title: "Algoritma & Berpikir Komputasional", scope: "Bab 1 • Pengantar & 4 Pilar Berpikir Komputasional", core: true, link: "materi.html#pengantar", icon: "psychology" },
  { id: "uk-2", no: 2, title: "Stack (LIFO)", scope: "Bab 2 • Konsep & Operasi Stack", core: true, link: "materi.html#stack-konsep", icon: "layers" },
  { id: "uk-3", no: 3, title: "Queue (FIFO)", scope: "Bab 3 • Konsep & Operasi Queue", core: true, link: "materi.html#queue-konsep", icon: "view_week" },
  { id: "uk-4", no: 4, title: "Perbandingan & Penerapan Stack–Queue", scope: "Bab 4–5 • Perbandingan, Kesimpulan & Praktik", core: true, link: "materi.html#komparasi", icon: "compare_arrows" },
  { id: "uk-5", no: 5, title: "Pengayaan: Tree & Graph", scope: "Pengayaan • Struktur Non-Linear", core: false, link: "materi.html#pengayaan", icon: "account_tree" }
];
export const CORE_QUIZ_IDS = QUIZ_SETS.filter(q => q.core).map(q => q.id);

/** Ringkas daftar percobaan kuis satu siswa (dipakai siswa & guru). */
export function summarizeQuiz(records) {
  const list = (records || []).slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const perTest = {};
  QUIZ_SETS.forEach(t => {
    const rs = list.filter(r => r.quizId === t.id);
    const best = rs.length ? Math.max(...rs.map(r => Number(r.score) || 0)) : null;
    perTest[t.id] = {
      ...t,
      attempts: rs.length,
      best,
      passed: best !== null && best >= KKM,
      last: rs[0] || null,
      bestRecord: best === null ? null : rs.find(r => (Number(r.score) || 0) === best)
    };
  });
  const core = CORE_QUIZ_IDS.map(id => perTest[id]);
  const taken = core.filter(t => t.attempts > 0);
  const corePassed = core.filter(t => t.passed).length;
  const passed = corePassed === core.length;
  const scores = list.map(r => Number(r.score) || 0);
  // Nilai akhir = rata-rata skor terbaik tiap uji inti yang sudah dikerjakan
  const finalScore = taken.length ? Math.round(taken.reduce((s, t) => s + t.best, 0) / taken.length) : null;
  const failed = taken.filter(t => !t.passed);
  const passDates = core.filter(t => t.passed).map(t => t.bestRecord.createdAt).sort();
  return {
    records: list,
    count: list.length,
    best: scores.length ? Math.max(...scores) : 0,
    avg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    perTest,
    coreTotal: core.length,
    coreTaken: taken.length,
    corePassed,
    finalScore,
    failed,
    passed,
    completedAt: passed ? passDates[passDates.length - 1] : null,
    last: list[0] || null
  };
}

export function quizStats(uid = activeUid()) {
  return summarizeQuiz(getQuizHistory().filter(r => r.userId === uid));
}

// ==========================================================================
// 3. KOMPUTASI STATUS MODUL & POS
// ==========================================================================
function summarize(items) {
  const total = items.length;
  const done = items.filter(i => i.done).length;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0, complete: total > 0 && done === total };
}

export function computeState(p = getProgress(), uid = activeUid()) {
  const quiz = quizStats(uid);
  const solved = id => Boolean(p.challenges[id] && p.challenges[id].solvedAt);
  const bab = id => Boolean(p.materi[id]);
  const chk = id => Boolean(p.checks[id]);
  const st = p.lab.stack;
  const qu = p.lab.queue;

  const stackMissions = [
    { id: "push", label: "Lakukan PUSH elemen ke tumpukan", done: st.push > 0 },
    { id: "pop", label: "Lakukan POP elemen teratas", done: st.pop > 0 },
    { id: "peek", label: "Intip elemen TOP dengan PEEK", done: st.peek > 0 },
    { id: "limit", label: "Picu Stack Overflow atau Underflow", done: (st.overflow + st.underflow) > 0 }
  ];
  const queueMissions = [
    { id: "enqueue", label: "Lakukan ENQUEUE di posisi REAR", done: qu.enqueue > 0 },
    { id: "dequeue", label: "Lakukan DEQUEUE dari posisi FRONT", done: qu.dequeue > 0 },
    { id: "check", label: "Periksa posisi FRONT / REAR", done: qu.check > 0 },
    { id: "limit", label: "Picu Queue Overflow atau Underflow", done: (qu.overflow + qu.underflow) > 0 }
  ];

  const m1Topics = [
    { label: "Dekomposisi Masalah", done: chk("ct1"), link: "materi.html#bk-pilar" },
    { label: "Pengenalan Pola", done: chk("ct2"), link: "materi.html#bk-pilar" },
    { label: "Abstraksi", done: chk("ct3"), link: "materi.html#bk-pilar" },
    { label: "Algoritma & Pseudocode", done: chk("ct4"), link: "materi.html#bk-pilar" }
  ];
  const m2Topics = [
    { label: "Materi Bab 02: Konsep Stack", done: bab("bab2"), link: "materi.html#stack-konsep" },
    { label: "Lab: Operasi Push & Pop", done: st.push > 0 && st.pop > 0, link: "laboratorium.html?mode=stack" },
    { label: "Lab: Peek & Batas Memori", done: st.peek > 0 && (st.overflow + st.underflow) > 0, link: "laboratorium.html?mode=stack" },
    { label: "Kasus 2: Undo Teks Editor", done: solved("case2"), link: "tantangan.html#section-case2" },
    { label: "Kasus 3: Kurung Seimbang", done: solved("case3"), link: "tantangan.html#section-case3" }
  ];
  const m3Topics = [
    { label: "Materi Bab 03: Konsep Queue", done: bab("bab3"), link: "materi.html#queue-konsep" },
    { label: "Lab: Enqueue & Dequeue", done: qu.enqueue > 0 && qu.dequeue > 0, link: "laboratorium.html?mode=queue" },
    { label: "Lab: Cek FRONT/REAR & Batas", done: qu.check > 0 && (qu.overflow + qu.underflow) > 0, link: "laboratorium.html?mode=queue" },
    { label: "Kasus 1: Antrean Kantin", done: solved("case1"), link: "tantangan.html#section-case1" },
    { label: "Kasus 4: Loket Bioskop", done: solved("case4"), link: "tantangan.html#section-case4" }
  ];
  const m4Topics = [
    { label: "Pengayaan: Struktur Tree", done: chk("tree"), link: "materi.html#pengayaan" },
    { label: "Pengayaan: Graf & Rute", done: chk("graph"), link: "materi.html#pengayaan" }
  ];

  const m1 = summarize(m1Topics);
  const m2 = summarize(m2Topics);
  const m3 = summarize(m3Topics);
  const m4 = summarize(m4Topics);
  const modules = [
    { id: 1, topics: m1Topics, ...m1, locked: false },
    { id: 2, topics: m2Topics, ...m2, locked: false },
    { id: 3, topics: m3Topics, ...m3, locked: false },
    { id: 4, topics: m4Topics, ...m4, locked: !(m2.complete && m3.complete) }
  ];

  const posItems = {
    1: [{ label: "Baca Materi Bab 01", done: bab("bab1") }, ...m1Topics],
    2: [{ label: "Baca Materi Bab 02", done: bab("bab2") }],
    3: stackMissions,
    4: [{ label: "Selesaikan Kasus 2 (Undo)", done: solved("case2") }],
    5: [{ label: "Baca Materi Bab 03", done: bab("bab3") }],
    6: [
      ...queueMissions,
      { label: "Selesaikan Kasus 1 (Kantin)", done: solved("case1") },
      { label: "Selesaikan Kasus 4 (Bioskop)", done: solved("case4") }
    ],
    7: CORE_QUIZ_IDS.map(id => ({ label: `Tuntas Uji Kompetensi ${quiz.perTest[id].no}: ${quiz.perTest[id].title}`, done: quiz.perTest[id].passed }))
  };
  const prereq = { 1: [], 2: [1], 3: [2], 4: [2], 5: [3, 4], 6: [5], 7: [6] };

  const pos = [];
  for (let id = 1; id <= 7; id++) {
    const s = summarize(posItems[id]);
    pos.push({ id, ...POS_META[id], xpReward: POS_XP[id], items: posItems[id], prereq: prereq[id], ...s });
  }
  pos.forEach(item => {
    item.unlocked = item.prereq.every(pid => pos[pid - 1].complete);
    item.status = item.complete ? "selesai" : (item.unlocked ? "tersedia" : "terkunci");
  });
  const active = pos.find(item => !item.complete && item.unlocked) || null;
  if (active) active.status = "aktif";

  const materiDone = BAB_LIST.filter(b => bab(b.id)).length;
  const labDone = [...stackMissions, ...queueMissions].filter(m => m.done).length;
  const caseIds = Object.keys(CASE_META);
  const casesSolved = caseIds.filter(solved).length;
  const attempts = caseIds.reduce((s, id) => s + ((p.challenges[id] || {}).attempts || 0), 0);
  const correct = caseIds.reduce((s, id) => s + ((p.challenges[id] || {}).correct || 0), 0);
  const xp = xpTotal(p);
  const overall = Math.round(pos.reduce((s, item) => s + item.percent, 0) / pos.length);

  return {
    uid,
    progress: p,
    quiz,
    modules,
    pos,
    active,
    stackMissions,
    queueMissions,
    materiDone,
    materiTotal: BAB_LIST.length,
    labDone,
    labTotal: stackMissions.length + queueMissions.length,
    casesSolved,
    casesTotal: caseIds.length,
    challengeAttempts: attempts,
    challengeCorrect: correct,
    challengeSuccessRate: attempts ? Math.round((correct / attempts) * 100) : 0,
    challengeXp: (p.xpLog || []).filter(x => String(x.key || "").startsWith("challenge-")).reduce((s, x) => s + x.amount, 0),
    lkpdSubmitted: Boolean(p.lkpd && p.lkpd.submittedAt),
    posDone: pos.filter(item => item.complete).length,
    badges: pos.filter(item => item.complete).map(item => item.lencana),
    overall,
    xp,
    level: levelInfo(xp),
    weeklyXp: weeklyXp(p),
    streak: streakDays(p)
  };
}

export function nextStep(state) {
  const a = state.active;
  if (!a) {
    return { text: "Semua pos telah kamu kuasai! Ulangi kuis atau jelajahi materi pengayaan Tree & Graph.", link: "materi.html#pengayaan", label: "Materi Pengayaan" };
  }
  const remaining = a.total - a.done;
  return {
    text: `Selesaikan ${remaining} langkah lagi di ${a.badge.split("•")[0].trim()} — "${a.title}" untuk menjaga api belajar tetap menyala.`,
    link: a.link,
    label: a.linkText
  };
}

// ==========================================================================
// 4. MUTASI PROGRES (dipanggil oleh halaman)
// ==========================================================================
function commit(p, uid) {
  // Hadiah capaian pos diberikan otomatis satu kali ketika pos tuntas
  const state = computeState(p, uid);
  const newBadges = [];
  state.pos.forEach(item => {
    if (item.complete && grantXp(p, POS_XP[item.id], `Lencana ${item.lencana} (${item.badge.split("•")[0].trim()})`, `pos-${item.id}`)) {
      newBadges.push(item);
    }
  });
  const saved = saveProgress(p, uid);
  if (newBadges.length && window.showAppToast) {
    newBadges.forEach(b => window.showAppToast(`Lencana "${b.lencana}" terbuka! +${POS_XP[b.id]} XP`, "success", "military_tech"));
  }
  return saved;
}

export function refreshBonuses() {
  // Hanya menyimpan bila ada pos tuntas yang hadiahnya belum tercatat (misal setelah kuis)
  const uid = activeUid();
  const p = getProgress(uid);
  const state = computeState(p, uid);
  const pending = state.pos.some(item => item.complete && !hasKey(p, `pos-${item.id}`));
  return pending ? commit(p, uid) : p;
}

export function markMateri(babId, done = true) {
  const uid = activeUid();
  const p = getProgress(uid);
  let xp = 0;
  if (done) {
    if (!p.materi[babId]) {
      p.materi[babId] = nowIso();
      xp = grantXp(p, MATERI_XP, `Membaca materi ${babId}`, `materi-${babId}`);
    }
  } else {
    delete p.materi[babId];
  }
  commit(p, uid);
  return xp;
}

export function markCheck(checkId) {
  const uid = activeUid();
  const p = getProgress(uid);
  let xp = 0;
  if (!p.checks[checkId]) {
    p.checks[checkId] = nowIso();
    xp = grantXp(p, CHECK_XP, `Cek pemahaman ${checkId}`, `check-${checkId}`);
  }
  commit(p, uid);
  return xp;
}

export function recordCheckAnswer(checkId, answer, correct = false) {
  const uid = activeUid();
  const p = getProgress(uid);
  p.checkAnswers[checkId] = answer;
  let xp = 0;
  if (correct && !p.checks[checkId]) {
    p.checks[checkId] = nowIso();
    xp = grantXp(p, CHECK_XP, `Cek pemahaman ${checkId}`, `check-${checkId}`);
  }
  commit(p, uid);
  return xp;
}

export function recordLabOp(mode, op) {
  const uid = activeUid();
  const p = getProgress(uid);
  if (!p.lab[mode]) return 0;
  p.lab[mode][op] = (p.lab[mode][op] || 0) + 1;
  const missionKey = (op === "overflow" || op === "underflow") ? "limit" : op;
  const xp = grantXp(p, LAB_XP, `Misi lab ${mode.toUpperCase()} ${missionKey.toUpperCase()}`, `lab-${mode}-${missionKey}`);
  commit(p, uid);
  return xp;
}

export function recordChallengeAttempt(caseId, correct, detail = "") {
  const uid = activeUid();
  const p = getProgress(uid);
  const c = p.challenges[caseId] || { attempts: 0, correct: 0, solvedAt: null };
  c.attempts += 1;
  let firstSolve = false;
  if (correct) {
    c.correct += 1;
    if (!c.solvedAt) {
      c.solvedAt = nowIso();
      firstSolve = true;
    }
  }
  p.challenges[caseId] = c;
  p.attemptsLog.push({ caseId, correct: Boolean(correct), ts: nowIso(), detail });
  const xp = correct ? grantXp(p, CHALLENGE_XP, `Tantangan ${CASE_META[caseId] ? CASE_META[caseId].short : caseId}`, `challenge-${caseId}`) : 0;
  commit(p, uid);
  return { firstSolve, xp, record: c };
}

export function saveLkpd(answers, submit = false) {
  const uid = activeUid();
  const p = getProgress(uid);
  p.lkpd.answers = { ...answers };
  p.lkpd.savedAt = nowIso();
  let xp = 0;
  if (submit) {
    p.lkpd.submittedAt = nowIso();
    xp = grantXp(p, LKPD_XP, "LKPD Virtual Laboratorium dikirim", "lkpd-submit");
  }
  commit(p, uid);
  return xp;
}

/** XP uji kompetensi: +20 percobaan pertama, +80 saat pertama kali tuntas (tidak bisa diulang untuk XP). */
export function recordQuizXp(quizId, score, passed) {
  const uid = activeUid();
  const p = getProgress(uid);
  const set = QUIZ_SETS.find(q => q.id === quizId);
  const name = set ? `Uji Kompetensi ${set.no}` : "Uji kompetensi";
  let earned = grantXp(p, 20, `${name}: percobaan pertama (skor ${score})`, `quiz-try:${quizId}`);
  if (passed) earned += grantXp(p, 80, `${name}: tuntas (skor ${score})`, `quiz-pass:${quizId}`);
  commit(p, uid);
  return earned;
}

export function toggleBookmark(posId) {
  const uid = activeUid();
  const p = getProgress(uid);
  const id = Number(posId);
  const idx = p.bookmarks.indexOf(id);
  if (idx === -1) p.bookmarks.push(id); else p.bookmarks.splice(idx, 1);
  saveProgress(p, uid);
  return idx === -1;
}

export function isBookmarked(posId) {
  return getProgress().bookmarks.includes(Number(posId));
}

export { KKM };
