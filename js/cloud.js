/**
 * RUANG LOGIKA — Sinkronisasi Cloud Firebase (js/cloud.js)
 * Aktif hanya bila js/firebase-config.js sudah diisi. Dalam mode lokal semua fungsi
 * di sini langsung selesai tanpa melakukan apa pun.
 *
 * Cara kerja: data tetap disimpan dulu di browser (cepat & tetap jalan saat offline),
 * lalu digabung dua arah dengan Firestore:
 *   users/{uid}               profil & peran akun
 *   learning_progress/{uid}   progres materi, lab, tantangan, LKPD, XP
 *   progress/{id}             nilai setiap percobaan kuis
 *   notifications/{id}        pesan guru -> siswa
 *   config/akses              kode akses pendaftaran guru & admin
 * Pengembang: Yusuf Nurul Huda
 */

import { getFirebase, isConfigured, firebaseConfig } from "./firebase-config.js";
import {
  getSession, clearSession, getProgress, setProgressRaw, mergeProgress, progressFingerprint,
  getQuizHistory, mergeQuizRecords, mergeNotifications, nowIso, GUEST_UID
} from "./store.js";

export { isConfigured };

/** Firestore menolak nilai undefined dan objek khusus; ubah ke data JSON murni. */
function plain(obj) {
  return JSON.parse(JSON.stringify(obj, (k, v) => {
    if (v && typeof v === "object" && typeof v.toDate === "function") return v.toDate().toISOString();
    return v;
  }));
}

/** Firebase siap dan sesi lokal cocok dengan akun yang sedang login di Firebase. */
async function cloudFor(user = getSession()) {
  if (!isConfigured || !user || !user.firebase) return null;
  const fb = await getFirebase();
  if (!fb || !fb.auth.currentUser || fb.auth.currentUser.uid !== user.uid) return null;
  return fb;
}

// --------------------------------------------------------------------------
// 1. SINKRON PROGRES, NILAI KUIS, DAN PESAN MILIK PENGGUNA YANG LOGIN
// --------------------------------------------------------------------------
let running = null;
let again = false;

async function runSync(fb, user) {
  const { db, fsApi } = fb;

  // a) Progres belajar
  const ref = fsApi.doc(db, "learning_progress", user.uid);
  const local = getProgress(user.uid);
  const snap = await fsApi.getDoc(ref);
  const remote = snap.exists() ? snap.data() : null;
  const merged = remote ? mergeProgress(local, remote, "max") : local;
  const mergedPrint = progressFingerprint(merged);
  if (mergedPrint !== progressFingerprint(local)) {
    setProgressRaw(user.uid, merged);
    window.dispatchEvent(new CustomEvent("rl:progress", { detail: { uid: user.uid, progress: merged, fromCloud: true } }));
  }
  if (!remote || mergedPrint !== progressFingerprint(remote) || remote.namaLengkap !== user.namaLengkap || remote.kelas !== (user.kelas || "")) {
    await fsApi.setDoc(ref, plain({
      ...merged,
      uid: user.uid,
      namaLengkap: user.namaLengkap,
      email: user.email,
      kelas: user.kelas || "",
      syncedAt: nowIso()
    }));
  }

  // b) Nilai kuis (dua arah, berdasarkan id percobaan)
  const qSnap = await fsApi.getDocs(fsApi.query(fsApi.collection(db, "progress"), fsApi.where("userId", "==", user.uid)));
  const remoteRecords = qSnap.docs.map(d => plain({ ...d.data(), id: d.data().id || d.id }));
  mergeQuizRecords(remoteRecords.map(({ timestamp, ...r }) => r));
  const remoteIds = new Set(remoteRecords.map(r => r.id));
  const missing = getQuizHistory().filter(r => r.userId === user.uid && r.id && !remoteIds.has(r.id));
  for (const r of missing) {
    await fsApi.setDoc(fsApi.doc(db, "progress", r.id), plain({ ...r, timestamp: fsApi.serverTimestamp() }));
  }

  // c) Pesan dari guru
  if (user.role === "siswa") {
    const nSnap = await fsApi.getDocs(fsApi.query(fsApi.collection(db, "notifications"), fsApi.where("toUid", "==", user.uid)));
    mergeNotifications(nSnap.docs.map(d => plain({ ...d.data(), id: d.id })));
  }
  return true;
}

/**
 * Sinkronkan data pengguna yang sedang login dengan Firestore.
 * Aman dipanggil berkali-kali: panggilan saat sinkron berjalan akan digabung.
 */
export async function syncNow() {
  const user = getSession();
  const fb = await cloudFor(user);
  if (!fb) return false;
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      do {
        again = false;
        await runSync(fb, getSession() || user);
      } while (again);
      return true;
    } catch (e) {
      console.warn("Ruang Logika: sinkron cloud gagal, data tetap aman di perangkat ini.", e);
      return false;
    } finally {
      running = null;
    }
  })();
  return running;
}

let timer = null;
function scheduleSync(delay = 1500) {
  clearTimeout(timer);
  timer = setTimeout(() => { syncNow(); }, delay);
}

let initialized = false;
/**
 * Dipanggil sekali di setiap halaman (lewat main.js).
 * Memastikan sesi lokal masih cocok dengan akun Firebase, lalu menyinkronkan data.
 */
export async function initCloudSync() {
  if (!isConfigured || initialized) return;
  initialized = true;
  const session = getSession();
  if (!session) return;
  const fb = await getFirebase();
  if (!fb) return; // offline / SDK gagal dimuat: tetap pakai data lokal

  const current = fb.auth.currentUser;
  if (!session.firebase || !current || current.uid !== session.uid) {
    // Sesi lama (mode lokal) atau login Firebase sudah berakhir: minta masuk ulang
    clearSession();
    const page = window.location.pathname.split("/").pop() || "index.html";
    if (page === "index.html") {
      window.location.reload(); // Beranda tetap terbuka untuk tamu
    } else {
      window.location.replace(`login.html?next=${encodeURIComponent(page + window.location.search + window.location.hash)}&expired=1`);
    }
    return;
  }

  window.addEventListener("rl:progress", e => {
    if (e.detail && e.detail.fromCloud) return;
    if (e.detail && e.detail.uid && e.detail.uid !== session.uid) return;
    scheduleSync();
  });
  window.addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); syncNow(); } });
  await syncNow();
}

// --------------------------------------------------------------------------
// 2. NILAI KUIS & PESAN
// --------------------------------------------------------------------------
/** Kirim satu catatan kuis (id dokumen = id percobaan, jadi aman diulang). */
export async function pushQuizRecord(record) {
  const fb = await cloudFor();
  if (!fb || !record || record.userId === GUEST_UID) return { ok: false };
  const { db, fsApi } = fb;
  await fsApi.setDoc(fsApi.doc(db, "progress", record.id), plain({ ...record, timestamp: fsApi.serverTimestamp() }));
  return { ok: true, docId: record.id };
}

export async function pushNotification(note) {
  const fb = await cloudFor();
  if (!fb) return false;
  try {
    await fb.fsApi.setDoc(fb.fsApi.doc(fb.db, "notifications", note.id), plain(note));
    return true;
  } catch (e) {
    console.warn("Gagal mengirim pesan ke cloud:", e);
    return false;
  }
}

export async function markNotificationReadCloud(id) {
  const fb = await cloudFor();
  if (!fb) return;
  try {
    await fb.fsApi.updateDoc(fb.fsApi.doc(fb.db, "notifications", id), { read: true });
  } catch (e) { /* pesan lokal tetap ditandai dibaca */ }
}

// --------------------------------------------------------------------------
// 3. DATA UNTUK GURU & ADMIN (membaca semua dokumen; dijaga aturan keamanan)
// --------------------------------------------------------------------------
async function staffCloud() {
  const user = getSession();
  if (!user || (user.role !== "guru" && user.role !== "admin")) return null;
  return cloudFor(user);
}

export async function fetchAllUsers() {
  const fb = await staffCloud();
  if (!fb) return null;
  const snap = await fb.fsApi.getDocs(fb.fsApi.collection(fb.db, "users"));
  return snap.docs.map(d => {
    const { kodeAkses, ...data } = plain(d.data());
    return { ...data, uid: d.id, firebase: true };
  });
}

export async function fetchAllQuizRecords() {
  const fb = await staffCloud();
  if (!fb) return null;
  const snap = await fb.fsApi.getDocs(fb.fsApi.collection(fb.db, "progress"));
  return snap.docs.map(d => {
    const { timestamp, ...data } = plain(d.data());
    return { ...data, id: data.id || d.id };
  }).filter(r => r.quizId);
}

export async function fetchAllLearningProgress() {
  const fb = await staffCloud();
  if (!fb) return null;
  const snap = await fb.fsApi.getDocs(fb.fsApi.collection(fb.db, "learning_progress"));
  const map = {};
  snap.docs.forEach(d => { map[d.id] = plain(d.data()); });
  return map;
}

export async function pullAllNotifications() {
  const fb = await staffCloud();
  if (!fb) return false;
  try {
    const snap = await fb.fsApi.getDocs(fb.fsApi.collection(fb.db, "notifications"));
    mergeNotifications(snap.docs.map(d => plain({ ...d.data(), id: d.id })));
    return true;
  } catch (e) {
    return false;
  }
}

export async function measureCloudLatency() {
  const fb = await staffCloud();
  if (!fb) return null;
  const t0 = performance.now();
  await fb.fsApi.getDocs(fb.fsApi.query(fb.fsApi.collection(fb.db, "users"), fb.fsApi.limit(1)));
  return Math.round(performance.now() - t0);
}

// --------------------------------------------------------------------------
// 4. KHUSUS ADMIN
// --------------------------------------------------------------------------
export async function updateUserCloud(uid, patch) {
  const fb = await staffCloud();
  if (!fb) throw new Error("Firebase belum siap. Muat ulang halaman lalu coba lagi.");
  await fb.fsApi.updateDoc(fb.fsApi.doc(fb.db, "users", uid), plain(patch));
}

/** Hapus profil, progres, nilai kuis, dan pesan milik satu akun. */
export async function deleteUserCloud(uid) {
  const fb = await staffCloud();
  if (!fb) throw new Error("Firebase belum siap. Muat ulang halaman lalu coba lagi.");
  const { db, fsApi } = fb;
  const quiz = await fsApi.getDocs(fsApi.query(fsApi.collection(db, "progress"), fsApi.where("userId", "==", uid)));
  for (const d of quiz.docs) await fsApi.deleteDoc(d.ref);
  const notes = await fsApi.getDocs(fsApi.query(fsApi.collection(db, "notifications"), fsApi.where("toUid", "==", uid)));
  for (const d of notes.docs) await fsApi.deleteDoc(d.ref);
  await fsApi.deleteDoc(fsApi.doc(db, "learning_progress", uid));
  await fsApi.deleteDoc(fsApi.doc(db, "users", uid));
}

/**
 * Admin membuat akun baru tanpa ikut keluar dari akunnya sendiri
 * (memakai instans Firebase kedua yang langsung ditutup).
 */
export async function createUserCloud({ namaLengkap, email, password, role = "siswa", kelas = "Kelas X-1" }) {
  const fb = await staffCloud();
  if (!fb) throw new Error("Firebase belum siap. Muat ulang halaman lalu coba lagi.");
  const { appApi, authApi, fsApi, db } = fb;
  const secondary = appApi.initializeApp(firebaseConfig, `rl-admin-${Date.now()}`);
  try {
    const secAuth = authApi.getAuth(secondary);
    await authApi.setPersistence(secAuth, authApi.inMemoryPersistence);
    const cred = await authApi.createUserWithEmailAndPassword(secAuth, String(email).trim(), password);
    await authApi.updateProfile(cred.user, { displayName: namaLengkap });
    const userData = {
      uid: cred.user.uid,
      namaLengkap: String(namaLengkap).trim(),
      email: cred.user.email,
      role,
      kelas: role === "siswa" ? kelas : (role === "guru" ? "Guru Informatika" : "Administrator Lab"),
      status: "aktif",
      createdAt: nowIso(),
      lastLogin: null
    };
    await fsApi.setDoc(fsApi.doc(db, "users", userData.uid), userData);
    await authApi.signOut(secAuth);
    return { ...userData, firebase: true };
  } finally {
    appApi.deleteApp(secondary).catch(() => {});
  }
}

export async function sendResetEmail(email) {
  const fb = await getFirebase();
  if (!fb) throw new Error("Firebase belum siap.");
  await fb.authApi.sendPasswordResetEmail(fb.auth, email);
}

export async function loadAccessCodes() {
  const fb = await staffCloud();
  if (!fb) return null;
  const snap = await fb.fsApi.getDoc(fb.fsApi.doc(fb.db, "config", "akses"));
  return snap.exists() ? snap.data() : null;
}

export async function saveAccessCodes(codes) {
  const fb = await staffCloud();
  if (!fb) throw new Error("Firebase belum siap. Muat ulang halaman lalu coba lagi.");
  await fb.fsApi.setDoc(fb.fsApi.doc(fb.db, "config", "akses"), {
    guru: codes.guru, admin: codes.admin, updatedAt: nowIso()
  });
}
