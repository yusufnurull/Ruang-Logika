/**
 * RUANG LOGIKA — Lapisan Penyimpanan Data (js/store.js)
 * Akun pengguna, sesi, progres belajar, riwayat kuis, notifikasi guru, dan pengaturan.
 * Seluruh data disimpan di browser (localStorage) sehingga media dapat dipakai
 * tanpa server. Bila Firebase dikonfigurasi, js/db.js ikut menyinkronkan data ke Firestore.
 * Pengembang: Yusuf Nurul Huda
 */

export const KKM = 75;                 // Kriteria Ketuntasan Minimal kuis
export const GUEST_UID = "tamu";       // Progres belajar tanpa akun (mode belajar mandiri)
export const XP_PER_LEVEL = 250;

const K = {
  users: "rl_users_v1",
  session: "ruanglogika_user",
  progress: "rl_progress_v1_",
  quiz: "ruanglogika_quiz_progress_history",
  notif: "rl_notifications_v1",
  settings: "rl_settings_v1",
  legacyChallenges: "ruanglogika_completed_challenges",
  legacyAuthUser: "ruanglogika_auth_user"
};

// ==========================================================================
// 1. UTILITAS PENYIMPANAN AMAN
// ==========================================================================
function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn("Ruang Logika: gagal menyimpan data lokal", key, e);
    return false;
  }
}

function lsRemove(key) {
  try { localStorage.removeItem(key); } catch (e) { /* abaikan */ }
}

export function nowIso() {
  return new Date().toISOString();
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function makeId(prefix = "id") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function emit(name, detail) {
  try {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  } catch (e) { /* abaikan */ }
}

// ==========================================================================
// 2. HASH KATA SANDI (SHA-256 + SALT)
// ==========================================================================
function sha256Fallback(ascii) {
  // Implementasi SHA-256 ringkas untuk konteks non-HTTPS (crypto.subtle tidak tersedia)
  const bytes = new TextEncoder().encode(ascii);
  const K256 = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = bytes.length * 8;
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLen >>> 0);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000));
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d, h[4] + e, h[5] + f, h[6] + g, h[7] + hh].map(x => x >>> 0);
  }
  return h.map(x => x.toString(16).padStart(8, "0")).join("");
}

export async function hashPassword(password, salt) {
  const data = `${salt}:${password}`;
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
  } catch (e) { /* jatuh ke fallback */ }
  return sha256Fallback(data);
}

// ==========================================================================
// 3. PENGATURAN SISTEM
// ==========================================================================
const DEFAULT_SETTINGS = {
  demoSeeded: false,
  accessCodes: { guru: "GURU-RL-2026", admin: "ADMIN-RL-2026" }
};

export function getSettings() {
  const s = lsGet(K.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    accessCodes: { ...DEFAULT_SETTINGS.accessCodes, ...(s.accessCodes || {}) }
  };
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch };
  lsSet(K.settings, next);
  return next;
}

// ==========================================================================
// 4. AKUN PENGGUNA LOKAL
// ==========================================================================
const DEMO_USERS = [
  {
    uid: "demo-siswa", namaLengkap: "Alifia Syahira", email: "siswa@ruanglogika.id", role: "siswa", kelas: "Kelas X-1",
    salt: "rl-demo-siswa", passwordHash: "c61fdd33aa42bdf5f17fe4a6e2abbd778277fcbfc5b846f1f5f9ce14c679f4a0", demo: true
  },
  {
    uid: "demo-guru", namaLengkap: "Bpk. Hendra Pratama, S.Kom.", email: "guru.informatika@ruanglogika.id", role: "guru", kelas: "Guru Informatika",
    salt: "rl-demo-guru", passwordHash: "f65593e6ecfcb2fbc2ab79b5aea607c3f4f9ba6cba001cbebd819a43ee806f59", demo: true
  },
  {
    uid: "demo-admin", namaLengkap: "Yusuf Nurul Huda", email: "admin.lab@ruanglogika.id", role: "admin", kelas: "Administrator Lab",
    salt: "rl-demo-admin", passwordHash: "3cab3bc28aea4998271cf44329bea6501b7a25174fa7dfc4bb4741c0aa6a454e", demo: true
  }
];

function ensureSeeded() {
  const settings = getSettings();
  if (settings.demoSeeded) return;
  const users = lsGet(K.users, []);
  DEMO_USERS.forEach(d => {
    if (!users.some(u => (u.email || "").toLowerCase() === d.email)) {
      users.push({ ...d, status: "aktif", createdAt: nowIso(), lastLogin: null });
    }
  });
  lsSet(K.users, users);
  saveSettings({ demoSeeded: true });
}

export function getUsers() {
  ensureSeeded();
  return lsGet(K.users, []);
}

function saveUsers(users) {
  lsSet(K.users, users);
  emit("rl:users", { count: users.length });
}

export function findUserByEmail(email) {
  const target = String(email || "").trim().toLowerCase();
  return getUsers().find(u => (u.email || "").toLowerCase() === target) || null;
}

export function findUser(uid) {
  return getUsers().find(u => u.uid === uid) || null;
}

export function publicUser(u) {
  if (!u) return null;
  return {
    uid: u.uid,
    namaLengkap: u.namaLengkap,
    email: u.email,
    role: u.role,
    kelas: u.kelas,
    firebase: Boolean(u.firebase)
  };
}

export function roleLabel(role) {
  if (role === "guru") return "Guru Pengampu";
  if (role === "admin") return "Administrator Lab";
  return "Siswa";
}

export function dashboardUrlFor(role) {
  if (role === "guru") return "dashboard-guru.html";
  if (role === "admin") return "dashboard-admin.html";
  return "dashboard-siswa.html";
}

export async function createLocalUser({ namaLengkap, email, password, role = "siswa", kelas = "Kelas X-1", extra = {} }) {
  const nama = String(namaLengkap || "").trim();
  const mail = String(email || "").trim().toLowerCase();
  if (nama.length < 3) return { success: false, error: "Nama lengkap minimal 3 karakter." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return { success: false, error: "Format email tidak valid. Harap periksa kembali." };
  if (String(password || "").length < 6) return { success: false, error: "Kata sandi terlalu pendek. Gunakan minimal 6 karakter." };
  if (!["siswa", "guru", "admin"].includes(role)) role = "siswa";
  if (findUserByEmail(mail)) return { success: false, error: "Email ini telah terdaftar. Silakan gunakan email lain atau login." };

  const salt = makeId("salt");
  const user = {
    uid: makeId("u"),
    namaLengkap: nama,
    email: mail,
    role,
    kelas: role === "siswa" ? (kelas || "Kelas X-1") : (role === "guru" ? "Guru Informatika" : "Administrator Lab"),
    salt,
    passwordHash: await hashPassword(password, salt),
    status: "aktif",
    createdAt: nowIso(),
    lastLogin: null,
    ...extra
  };
  const users = getUsers();
  users.push(user);
  saveUsers(users);
  return { success: true, user };
}

export async function verifyLocalLogin(email, password) {
  const user = findUserByEmail(email);
  if (!user) return { success: false, error: "Email belum terdaftar. Silakan daftar akun terlebih dahulu." };
  if (user.status === "nonaktif") return { success: false, error: "Akun ini dinonaktifkan oleh admin. Hubungi admin laboratorium." };
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) return { success: false, error: "Email atau kata sandi yang Anda masukkan salah." };
  updateUser(user.uid, { lastLogin: nowIso() });
  return { success: true, user: findUser(user.uid) };
}

export function updateUser(uid, patch) {
  const users = getUsers();
  const idx = users.findIndex(u => u.uid === uid);
  if (idx === -1) return null;
  const safePatch = { ...patch };
  delete safePatch.uid;
  users[idx] = { ...users[idx], ...safePatch };
  saveUsers(users);
  // Sinkronkan sesi aktif bila pengguna yang diubah sedang login
  const session = readRawSession();
  if (session && session.uid === uid) {
    writeSession(publicUser(users[idx]), session.__store || "local");
  }
  return users[idx];
}

export async function setUserPassword(uid, newPassword) {
  if (String(newPassword || "").length < 6) return { success: false, error: "Kata sandi minimal 6 karakter." };
  const salt = makeId("salt");
  const passwordHash = await hashPassword(newPassword, salt);
  const u = updateUser(uid, { salt, passwordHash });
  return u ? { success: true } : { success: false, error: "Pengguna tidak ditemukan." };
}

export function deleteUser(uid) {
  const users = getUsers().filter(u => u.uid !== uid);
  saveUsers(users);
  lsRemove(K.progress + uid);
  const quiz = getQuizHistory().filter(r => r.userId !== uid);
  lsSet(K.quiz, quiz);
  return true;
}

/**
 * Menambahkan/menimpa akun dari sumber luar (Firebase atau impor laporan siswa).
 */
export function upsertExternalUser(u) {
  const users = getUsers();
  const idx = users.findIndex(x => x.uid === u.uid || ((x.email || "").toLowerCase() === (u.email || "").toLowerCase() && u.email));
  const base = {
    status: "aktif",
    createdAt: nowIso(),
    salt: makeId("salt"),
    passwordHash: "-",   // akun eksternal tidak bisa login lokal tanpa reset sandi
    ...u
  };
  if (idx === -1) users.push(base);
  else users[idx] = { ...users[idx], ...u };
  saveUsers(users);
  return idx === -1 ? base : users[idx];
}

/** Samakan salinan lokal akun Firebase dengan koleksi users di cloud (akun terhapus ikut dibuang). */
export function syncFirebaseUsers(list) {
  const remote = new Map((list || []).map(u => [u.uid, u]));
  const users = getUsers().filter(u => !u.firebase || remote.has(u.uid));
  remote.forEach((u, uid) => {
    const idx = users.findIndex(x => x.uid === uid);
    const clean = { ...u, uid, firebase: true };
    if (idx === -1) users.push({ status: "aktif", salt: makeId("salt"), passwordHash: "-", ...clean });
    else users[idx] = { ...users[idx], ...clean };
  });
  saveUsers(users);
  return users;
}

/** Halaman belajar yang wajib login. */
export const LEARNING_PAGES = ["peta-belajar.html", "materi.html", "laboratorium.html", "tantangan.html", "kuis.html"];

/**
 * Untuk tamu, tautan ke halaman belajar diarahkan ke login lebih dulu (lalu kembali ke tujuan).
 * Mengembalikan URL yang sebaiknya dibuka, atau href asli bila tidak perlu login.
 */
export function learningHref(href) {
  try {
    const u = new URL(href, window.location.href);
    if (u.origin !== window.location.origin) return href;
    const page = u.pathname.split("/").pop();
    if (!LEARNING_PAGES.includes(page) || getSession()) return href;
    return `login.html?next=${encodeURIComponent(page + u.search + u.hash)}&need=belajar`;
  } catch (e) {
    return href;
  }
}

// ==========================================================================
// 5. SESI LOGIN
// ==========================================================================
function readRawSession() {
  try {
    const fromLocal = localStorage.getItem(K.session);
    if (fromLocal) return { ...JSON.parse(fromLocal), __store: "local" };
    const fromSession = sessionStorage.getItem(K.session);
    if (fromSession) return { ...JSON.parse(fromSession), __store: "session" };
  } catch (e) { /* abaikan */ }
  return null;
}

function writeSession(pub, where = "local") {
  try {
    localStorage.removeItem(K.session);
    sessionStorage.removeItem(K.session);
    const payload = JSON.stringify({ ...pub, loginAt: nowIso() });
    if (where === "session") sessionStorage.setItem(K.session, payload);
    else localStorage.setItem(K.session, payload);
  } catch (e) { /* abaikan */ }
}

export function getSession() {
  const raw = readRawSession();
  if (!raw || !raw.uid) return null;
  if (raw.firebase) {
    const { __store, ...rest } = raw;
    return rest;
  }
  const user = findUser(raw.uid);
  if (!user || user.status === "nonaktif") {
    clearSession();
    return null;
  }
  return publicUser(user);
}

export function setSession(user, remember = true) {
  writeSession(publicUser(user), remember ? "local" : "session");
  lsRemove(K.legacyAuthUser);
  emit("rl:session", { user: publicUser(user) });
}

export function clearSession() {
  try {
    localStorage.removeItem(K.session);
    sessionStorage.removeItem(K.session);
    localStorage.removeItem(K.legacyAuthUser);
  } catch (e) { /* abaikan */ }
  emit("rl:session", { user: null });
}

export function activeUid() {
  const s = getSession();
  return s ? s.uid : GUEST_UID;
}

// ==========================================================================
// 6. PROGRES BELAJAR PER PENGGUNA
// ==========================================================================
export function emptyProgress() {
  return {
    version: 1,
    materi: {},
    checks: {},
    checkAnswers: {},
    lab: {
      stack: { push: 0, pop: 0, peek: 0, overflow: 0, underflow: 0 },
      queue: { enqueue: 0, dequeue: 0, check: 0, overflow: 0, underflow: 0 }
    },
    lkpd: { answers: {}, savedAt: null, submittedAt: null },
    challenges: {},
    attemptsLog: [],
    xpLog: [],
    days: [],
    bookmarks: [],
    createdAt: nowIso(),
    updatedAt: null
  };
}

function normalizeProgress(p) {
  const base = emptyProgress();
  if (!p || typeof p !== "object") return base;
  return {
    ...base,
    ...p,
    materi: { ...(p.materi || {}) },
    checks: { ...(p.checks || {}) },
    checkAnswers: { ...(p.checkAnswers || {}) },
    lab: {
      stack: { ...base.lab.stack, ...((p.lab || {}).stack || {}) },
      queue: { ...base.lab.queue, ...((p.lab || {}).queue || {}) }
    },
    lkpd: { ...base.lkpd, ...(p.lkpd || {}), answers: { ...((p.lkpd || {}).answers || {}) } },
    challenges: { ...(p.challenges || {}) },
    attemptsLog: Array.isArray(p.attemptsLog) ? p.attemptsLog : [],
    xpLog: Array.isArray(p.xpLog) ? p.xpLog : [],
    days: Array.isArray(p.days) ? p.days : [],
    bookmarks: Array.isArray(p.bookmarks) ? p.bookmarks : []
  };
}

let legacyMigrated = false;
function migrateLegacy(uid, progress) {
  if (legacyMigrated) return progress;
  legacyMigrated = true;
  const legacy = lsGet(K.legacyChallenges, null);
  if (Array.isArray(legacy) && legacy.length) {
    legacy.forEach(caseId => {
      if (!progress.challenges[caseId]) {
        progress.challenges[caseId] = { attempts: 1, correct: 1, solvedAt: nowIso() };
      }
    });
    lsRemove(K.legacyChallenges);
    lsSet(K.progress + uid, progress);
  }
  return progress;
}

export function getProgress(uid = activeUid()) {
  const p = normalizeProgress(lsGet(K.progress + uid, null));
  return migrateLegacy(uid, p);
}

export function saveProgress(progress, uid = activeUid()) {
  const p = normalizeProgress(progress);
  p.updatedAt = nowIso();
  const day = todayKey();
  if (!p.days.includes(day)) p.days.push(day);
  if (p.days.length > 120) p.days = p.days.slice(-120);
  if (p.attemptsLog.length > 80) p.attemptsLog = p.attemptsLog.slice(-80);
  if (p.xpLog.length > 400) p.xpLog = p.xpLog.slice(-400);
  lsSet(K.progress + uid, p);
  emit("rl:progress", { uid, progress: p });
  return p;
}

/** Progres mentah semua akun (untuk guru/admin). */
export function getAllProgressMap() {
  const map = {};
  getUsers().forEach(u => {
    const raw = lsGet(K.progress + u.uid, null);
    if (raw) map[u.uid] = normalizeProgress(raw);
  });
  return map;
}

export function setProgressRaw(uid, progress) {
  lsSet(K.progress + uid, normalizeProgress(progress));
}

/**
 * Menggabungkan dua catatan progres.
 *  - mode "sum": progres dua orang/sesi berbeda (tamu -> akun), hitungan dijumlahkan.
 *  - mode "max": progres orang yang sama dari dua perangkat (sinkron cloud), ambil yang terbesar.
 */
export function mergeProgress(targetRaw, sourceRaw, mode = "sum") {
  const t = normalizeProgress(JSON.parse(JSON.stringify(targetRaw || {})));
  const g = normalizeProgress(sourceRaw);
  const combine = (a, b) => (mode === "max" ? Math.max(a || 0, b || 0) : (a || 0) + (b || 0));

  Object.entries(g.materi).forEach(([k, v]) => { if (!t.materi[k]) t.materi[k] = v; });
  Object.entries(g.checks).forEach(([k, v]) => { if (!t.checks[k]) t.checks[k] = v; });
  Object.entries(g.checkAnswers).forEach(([k, v]) => { if (!t.checkAnswers[k]) t.checkAnswers[k] = v; });
  ["stack", "queue"].forEach(m => {
    Object.entries(g.lab[m]).forEach(([op, n]) => { t.lab[m][op] = combine(t.lab[m][op], n); });
  });
  const lkpdTime = l => String(l.submittedAt || l.savedAt || "");
  if (g.lkpd.submittedAt && !t.lkpd.submittedAt) t.lkpd = g.lkpd;
  else if (!t.lkpd.submittedAt && lkpdTime(g.lkpd) > lkpdTime(t.lkpd)) t.lkpd = g.lkpd;
  Object.entries(g.challenges).forEach(([k, v]) => {
    const cur = t.challenges[k];
    if (!cur) t.challenges[k] = v;
    else t.challenges[k] = {
      ...cur,
      attempts: combine(cur.attempts, v.attempts),
      correct: combine(cur.correct, v.correct),
      solvedAt: [cur.solvedAt, v.solvedAt].filter(Boolean).sort()[0] || null
    };
  });
  const seenAttempt = new Set(t.attemptsLog.map(a => `${a.ts}|${a.caseId}`));
  g.attemptsLog.forEach(a => { if (!seenAttempt.has(`${a.ts}|${a.caseId}`)) t.attemptsLog.push(a); });
  t.attemptsLog.sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  const xpId = x => x.key || `${x.ts}|${x.amount}|${x.reason}`;
  const seenXp = new Set(t.xpLog.map(xpId));
  g.xpLog.forEach(x => { if (!seenXp.has(xpId(x))) t.xpLog.push(x); });
  t.xpLog.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  t.days = Array.from(new Set([...t.days, ...g.days])).sort();
  if (mode === "max") {
    // Penanda (bookmark) mengikuti perangkat yang terakhir diperbarui agar penghapusan tetap berlaku
    if (String(g.updatedAt || "") > String(t.updatedAt || "")) t.bookmarks = [...g.bookmarks];
  } else {
    t.bookmarks = Array.from(new Set([...t.bookmarks, ...g.bookmarks]));
  }
  t.createdAt = [t.createdAt, g.createdAt].filter(Boolean).sort()[0] || t.createdAt;
  t.updatedAt = [t.updatedAt, g.updatedAt].filter(Boolean).sort().pop() || t.updatedAt;
  return t;
}

/** Sidik jari isi progres (untuk mendeteksi perubahan saat sinkron cloud). */
export function progressFingerprint(raw) {
  const p = normalizeProgress(raw);
  const stable = v => {
    if (Array.isArray(v)) return v.map(stable);
    if (v && typeof v === "object") return Object.keys(v).sort().reduce((o, k) => { o[k] = stable(v[k]); return o; }, {});
    return v;
  };
  const { materi, checks, checkAnswers, lab, lkpd, challenges, attemptsLog, xpLog, days, bookmarks } = p;
  return JSON.stringify(stable({ materi, checks, checkAnswers, lab, lkpd, challenges, attemptsLog, xpLog, days, bookmarks }));
}

/** Gabungkan progres belajar tamu ke akun yang baru login/daftar. */
export function mergeGuestInto(uid) {
  if (!uid || uid === GUEST_UID) return;
  const guestRaw = lsGet(K.progress + GUEST_UID, null);
  const guestQuiz = getQuizHistory().filter(r => r.userId === GUEST_UID);
  if (!guestRaw && guestQuiz.length === 0) return;

  if (guestRaw) {
    lsSet(K.progress + uid, mergeProgress(getProgress(uid), guestRaw, "sum"));
    lsRemove(K.progress + GUEST_UID);
  }

  if (guestQuiz.length) {
    const user = findUser(uid) || getSession() || {};
    const all = getQuizHistory().map(r => r.userId === GUEST_UID
      ? { ...r, userId: uid, namaLengkap: user.namaLengkap || r.namaLengkap, email: user.email || r.email, kelas: user.kelas || r.kelas }
      : r);
    lsSet(K.quiz, all);
  }
}

// ==========================================================================
// 7. RIWAYAT KUIS
// ==========================================================================
export function getQuizHistory() {
  const list = lsGet(K.quiz, []);
  return Array.isArray(list) ? list : [];
}

export function addQuizRecord(record) {
  const list = getQuizHistory();
  list.unshift(record);
  lsSet(K.quiz, list.slice(0, 1000));
  emit("rl:quiz", { record });
  return record;
}

export function setQuizHistory(list) {
  lsSet(K.quiz, Array.isArray(list) ? list.slice(0, 1000) : []);
}

/** Tambahkan catatan kuis dari cloud yang belum ada di perangkat ini. Mengembalikan jumlah yang ditambahkan. */
export function mergeQuizRecords(records) {
  const list = getQuizHistory();
  const ids = new Set(list.map(r => r.id));
  let added = 0;
  (records || []).forEach(r => {
    if (r && r.id && !ids.has(r.id)) { list.push(r); ids.add(r.id); added++; }
  });
  if (added) {
    list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    lsSet(K.quiz, list.slice(0, 1000));
    emit("rl:quiz", { synced: added });
  }
  return added;
}

// ==========================================================================
// 8. NOTIFIKASI (Pesan Guru -> Siswa)
// ==========================================================================
export function getNotifications(uid) {
  const all = lsGet(K.notif, []);
  return (Array.isArray(all) ? all : []).filter(n => !uid || n.toUid === uid);
}

export function addNotification({ toUid, toName, fromName, message, type = "remedial" }) {
  const all = lsGet(K.notif, []);
  const n = { id: makeId("n"), toUid, toName, fromName, message, type, read: false, createdAt: nowIso() };
  all.unshift(n);
  lsSet(K.notif, all.slice(0, 300));
  emit("rl:notif", { notification: n });
  return n;
}

/** Gabungkan pesan dari cloud (status "sudah dibaca" dipertahankan). */
export function mergeNotifications(list) {
  const all = lsGet(K.notif, []);
  const byId = new Map((Array.isArray(all) ? all : []).map(n => [n.id, n]));
  let changed = false;
  (list || []).forEach(n => {
    if (!n || !n.id) return;
    const cur = byId.get(n.id);
    if (!cur) { byId.set(n.id, n); changed = true; }
    else if (n.read && !cur.read) { byId.set(n.id, { ...cur, read: true }); changed = true; }
  });
  if (changed) {
    const merged = Array.from(byId.values()).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    lsSet(K.notif, merged.slice(0, 300));
    emit("rl:notif", { synced: true });
  }
  return changed;
}

export function markNotificationRead(id) {
  const all = lsGet(K.notif, []).map(n => (n.id === id ? { ...n, read: true } : n));
  lsSet(K.notif, all);
}

// ==========================================================================
// 9. CADANGAN, IMPOR, DAN DATA CONTOH
// ==========================================================================
export function storageUsageBytes() {
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("rl_") || key.startsWith("ruanglogika_"))) {
        total += key.length + (localStorage.getItem(key) || "").length;
      }
    }
  } catch (e) { /* abaikan */ }
  return total * 2; // UTF-16
}

export function measureStorageLatencyMs() {
  const key = "rl_latency_probe";
  const t0 = performance.now();
  try {
    for (let i = 0; i < 20; i++) {
      localStorage.setItem(key, String(i));
      localStorage.getItem(key);
    }
    localStorage.removeItem(key);
  } catch (e) { return null; }
  return Math.max(0.01, (performance.now() - t0) / 20);
}

export function exportBackup() {
  const progress = {};
  getUsers().forEach(u => {
    const p = lsGet(K.progress + u.uid, null);
    if (p) progress[u.uid] = p;
  });
  return {
    type: "ruang-logika-backup",
    version: 1,
    exportedAt: nowIso(),
    users: getUsers(),
    progress,
    quiz: getQuizHistory(),
    notifications: lsGet(K.notif, []),
    settings: getSettings()
  };
}

export function importBackup(data) {
  if (!data || data.type !== "ruang-logika-backup") throw new Error("Berkas bukan cadangan Ruang Logika.");
  const users = getUsers();
  (data.users || []).forEach(u => {
    const idx = users.findIndex(x => x.uid === u.uid || (x.email || "").toLowerCase() === (u.email || "").toLowerCase());
    if (idx === -1) users.push(u); else users[idx] = { ...users[idx], ...u };
  });
  saveUsers(users);
  Object.entries(data.progress || {}).forEach(([uid, p]) => lsSet(K.progress + uid, normalizeProgress(p)));
  const quiz = getQuizHistory();
  const ids = new Set(quiz.map(r => r.id));
  (data.quiz || []).forEach(r => { if (!ids.has(r.id)) quiz.push(r); });
  quiz.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  setQuizHistory(quiz);
  if (Array.isArray(data.notifications)) {
    const cur = lsGet(K.notif, []);
    const nids = new Set(cur.map(n => n.id));
    data.notifications.forEach(n => { if (!nids.has(n.id)) cur.push(n); });
    lsSet(K.notif, cur);
  }
  return { users: (data.users || []).length, quiz: (data.quiz || []).length };
}

export function exportStudentReport(uid) {
  const user = findUser(uid) || getSession();
  return {
    type: "ruang-logika-laporan-siswa",
    version: 1,
    exportedAt: nowIso(),
    user: publicUser(user),
    progress: getProgress(uid),
    quiz: getQuizHistory().filter(r => r.userId === uid)
  };
}

export function importStudentReport(data) {
  if (!data || data.type !== "ruang-logika-laporan-siswa" || !data.user) {
    throw new Error("Berkas bukan laporan belajar siswa Ruang Logika.");
  }
  const u = data.user;
  const existing = findUser(u.uid) || findUserByEmail(u.email);
  const uid = existing ? existing.uid : u.uid;
  if (!existing) upsertExternalUser({ ...u, uid, role: "siswa", imported: true });
  lsSet(K.progress + uid, normalizeProgress(data.progress));
  const quiz = getQuizHistory();
  const ids = new Set(quiz.map(r => r.id));
  (data.quiz || []).forEach(r => { if (!ids.has(r.id)) quiz.push({ ...r, userId: uid }); });
  quiz.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  setQuizHistory(quiz);
  return { nama: u.namaLengkap, records: (data.quiz || []).length };
}

const SAMPLE_QUIZ = [
  { id: "uk-1", title: "Uji Kompetensi 1: Algoritma & Berpikir Komputasional" },
  { id: "uk-2", title: "Uji Kompetensi 2: Stack (LIFO)" },
  { id: "uk-3", title: "Uji Kompetensi 3: Queue (FIFO)" },
  { id: "uk-4", title: "Uji Kompetensi 4: Perbandingan & Penerapan Stack–Queue" }
];
const SAMPLE_STUDENTS = [
  { nama: "Ahmad Farhan", email: "farhan@contoh.sch.id", kelas: "Kelas X-1", scores: [100, 80, 80, 100], lab: 8, cases: 4, materi: 5 },
  { nama: "Bella Safitri", email: "bella@contoh.sch.id", kelas: "Kelas X-1", scores: [80, 100, 60], lab: 7, cases: 3, materi: 5 },
  { nama: "Cahyo Nugroho", email: "cahyo@contoh.sch.id", kelas: "Kelas X-1", scores: [100, 100, 80, 80], lab: 8, cases: 4, materi: 5 },
  { nama: "Dinda Maharani", email: "dinda@contoh.sch.id", kelas: "Kelas X-2", scores: [60, 40], lab: 5, cases: 2, materi: 3 },
  { nama: "Erlangga Putra", email: "erlangga@contoh.sch.id", kelas: "Kelas X-2", scores: [80, 80, 100], lab: 6, cases: 3, materi: 4 },
  { nama: "Fani Rahmawati", email: "fani@contoh.sch.id", kelas: "Kelas X-2", scores: [40], lab: 3, cases: 1, materi: 2 }
];

export function loadSampleData() {
  const users = getUsers();
  const quiz = getQuizHistory();
  const babs = ["bab1", "bab2", "bab3", "bab4", "bab5"];
  const stackOps = ["push", "pop", "peek", "overflow"];
  const queueOps = ["enqueue", "dequeue", "check", "underflow"];
  const cases = ["case1", "case2", "case3", "case4"];
  let added = 0;
  SAMPLE_STUDENTS.forEach((s, i) => {
    if (users.some(u => u.email === s.email)) return;
    const uid = `sample_${i + 1}`;
    const created = new Date(Date.now() - (10 - i) * 86400000).toISOString();
    users.push({
      uid, namaLengkap: s.nama, email: s.email, role: "siswa", kelas: s.kelas,
      salt: "sample", passwordHash: "-", status: "aktif", createdAt: created, lastLogin: created, sample: true
    });
    const p = emptyProgress();
    babs.slice(0, s.materi).forEach(b => { p.materi[b] = created; });
    ["ct1", "ct2", "ct3", "ct4"].slice(0, Math.min(4, s.materi)).forEach(c => { p.checks[c] = created; });
    [...stackOps.map(op => ["stack", op]), ...queueOps.map(op => ["queue", op])].slice(0, s.lab)
      .forEach(([m, op]) => { p.lab[m][op] = 1 + (i % 3); });
    cases.forEach((c, ci) => {
      const solved = ci < s.cases;
      p.challenges[c] = { attempts: solved ? 1 + (i % 2) : 1, correct: solved ? 1 : 0, solvedAt: solved ? created : null };
      p.attemptsLog.push({ caseId: c, correct: solved, ts: created });
    });
    if (s.lab >= 6) {
      p.lkpd = {
        answers: {
          q1: "Muncul peringatan Stack Overflow karena kapasitas 5 slot sudah penuh, jadi data ke-6 ditolak.",
          q2: "Yang keluar C, karena C masuk paling akhir (LIFO).",
          q3: "Elemen pertama yang keluar, FRONT pindah ke elemen berikutnya.",
          q4: "Stack keluar-masuk di TOP, Queue masuk di REAR dan keluar di FRONT."
        },
        savedAt: created, submittedAt: created
      };
    }
    p.days = [created.slice(0, 10)];
    const quizXp = s.scores.reduce((sum, sc) => sum + 20 + (sc >= KKM ? 80 : 0), 0);
    p.xpLog.push({
      key: "sample-xp", reason: "Akumulasi XP data contoh",
      amount: s.materi * 20 + Math.min(4, s.materi) * 10 + s.lab * 10 + s.cases * 50 + (s.lab >= 6 ? 30 : 0) + quizXp,
      ts: created
    });
    lsSet(K.progress + uid, p);
    // scores[k] = skor Uji Kompetensi k+1 (5 soal per uji)
    s.scores.forEach((score, si) => {
      const total = 5;
      const correct = Math.round(score / 100 * total);
      quiz.push({
        id: `sample_q_${i}_${si}`, userId: uid, namaLengkap: s.nama, email: s.email, kelas: s.kelas,
        quizId: SAMPLE_QUIZ[si].id, quizTitle: SAMPLE_QUIZ[si].title,
        score, totalQuestions: total, correctCount: correct, wrongCount: total - correct, answers: {},
        timeSpentSeconds: 90 + i * 17 + si * 30, passed: score >= KKM, sample: true,
        createdAt: new Date(Date.parse(created) + (si + 1) * 3600000).toISOString()
      });
    });
    added++;
  });
  saveUsers(users);
  quiz.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  setQuizHistory(quiz);
  return added;
}

export function removeSampleData() {
  const users = getUsers();
  const sampleIds = users.filter(u => u.sample).map(u => u.uid);
  saveUsers(users.filter(u => !u.sample));
  sampleIds.forEach(uid => lsRemove(K.progress + uid));
  setQuizHistory(getQuizHistory().filter(r => !r.sample && !sampleIds.includes(r.userId)));
  const notif = lsGet(K.notif, []).filter(n => !sampleIds.includes(n.toUid));
  lsSet(K.notif, notif);
  return sampleIds.length;
}

export function hasSampleData() {
  return getUsers().some(u => u.sample);
}

export function resetAllData() {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("rl_") || key.startsWith("ruanglogika_"))) keys.push(key);
    }
    keys.forEach(k => localStorage.removeItem(k));
    sessionStorage.removeItem(K.session);
  } catch (e) { /* abaikan */ }
}
