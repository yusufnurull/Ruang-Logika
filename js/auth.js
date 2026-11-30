/**
 * RUANG LOGIKA — Authentication & User State Engine
 * Mode Lokal (bawaan): akun tersimpan di browser dengan kata sandi ter-hash SHA-256.
 * Mode Firebase (opsional): otomatis aktif jika js/firebase-config.js sudah diisi.
 * Pengembang: Yusuf Nurul Huda
 */

import { getFirebase, isConfigured } from "./firebase-config.js";
import { syncNow } from "./cloud.js";
import {
  createLocalUser, verifyLocalLogin, setSession, clearSession, getSession, mergeGuestInto,
  getSettings, upsertExternalUser, publicUser, dashboardUrlFor, findUserByEmail
} from "./store.js";

const ALL_ROLES = ["siswa", "guru", "admin"];
// Mode Firebase tetapi SDK gagal dimuat (offline / jaringan memblokir): jangan diam-diam membuat akun lokal
const OFFLINE_ERROR = {
  success: false,
  error: "Tidak dapat terhubung ke server Ruang Logika (Firebase). Periksa koneksi internet lalu coba lagi."
};

/**
 * Registrasi Siswa / Guru / Admin baru
 * Guru & Admin wajib memasukkan kode akses yang ditetapkan admin.
 */
export async function registerUser({ namaLengkap, email, password, role = "siswa", kelas = "Kelas X-1", accessCode = "", remember = true }) {
  role = ALL_ROLES.includes(role) ? role : "siswa";
  const code = String(accessCode || "").trim().toUpperCase();
  const invalidCode = {
    success: false,
    error: `Kode akses ${role === "guru" ? "guru" : "admin"} tidak valid. Minta kode pendaftaran kepada admin laboratorium.`
  };

  const fb = await getFirebase();
  if (fb) {
    // Mode Firebase: kode akses diperiksa oleh aturan keamanan Firestore
    if (role !== "siswa" && !code) return invalidCode;
    const { auth, db, authApi, fsApi } = fb;
    let cred = null;
    try {
      await authApi.setPersistence(auth, remember ? authApi.browserLocalPersistence : authApi.browserSessionPersistence);
      cred = await authApi.createUserWithEmailAndPassword(auth, String(email).trim(), password);
      await authApi.updateProfile(cred.user, { displayName: namaLengkap });
      const userData = {
        uid: cred.user.uid,
        namaLengkap,
        email: cred.user.email,
        role,
        kelas: role === "siswa" ? kelas : (role === "guru" ? "Guru Informatika" : "Administrator Lab"),
        status: "aktif",
        createdAt: new Date().toISOString()
      };
      const ref = fsApi.doc(db, "users", cred.user.uid);
      await fsApi.setDoc(ref, { ...userData, ...(role !== "siswa" ? { kodeAkses: code } : {}), lastLogin: fsApi.serverTimestamp() });
      if (role !== "siswa") await fsApi.updateDoc(ref, { kodeAkses: fsApi.deleteField() }).catch(() => {});
      upsertExternalUser({ ...userData, firebase: true });
      setSession({ ...userData, firebase: true }, remember);
      mergeGuestInto(userData.uid);
      await syncNow();
      return { success: true, user: userData };
    } catch (error) {
      console.warn("Registrasi Firebase gagal:", error.code || error);
      // Batalkan akun login yang terlanjur dibuat agar email bisa dipakai lagi
      if (cred) await cred.user.delete().catch(() => authApi.signOut(auth).catch(() => {}));
      if (error.code === "permission-denied" && role !== "siswa") {
        return {
          success: false,
          error: `Pendaftaran ${role} ditolak database. Periksa kode akses; bila kode sudah benar, pastikan aturan keamanan Firestore (firestore.rules) sudah di-Publish.`
        };
      }
      return { success: false, error: mapAuthError(error.code) || error.message };
    }
  }

  if (isConfigured) return OFFLINE_ERROR;
  if (role !== "siswa") {
    const expected = String(getSettings().accessCodes[role] || "").trim().toUpperCase();
    if (!expected || code !== expected) return invalidCode;
  }
  const result = await createLocalUser({ namaLengkap, email, password, role, kelas });
  if (!result.success) return result;
  setSession(result.user, remember);
  mergeGuestInto(result.user.uid);
  return { success: true, user: publicUser(result.user) };
}

/**
 * Login Pengguna (memverifikasi kata sandi)
 */
export async function loginUser(email, password, remember = true) {
  const fb = await getFirebase();
  if (fb) {
    try {
      const { auth, db, authApi, fsApi } = fb;
      await authApi.setPersistence(auth, remember ? authApi.browserLocalPersistence : authApi.browserSessionPersistence);
      const cred = await authApi.signInWithEmailAndPassword(auth, String(email).trim(), password);
      const ref = fsApi.doc(db, "users", cred.user.uid);
      const snap = await fsApi.getDoc(ref);
      if (!snap.exists()) {
        await authApi.signOut(auth);
        return { success: false, error: "Data akun ini tidak ditemukan (mungkin telah dihapus admin). Hubungi admin laboratorium." };
      }
      const { kodeAkses, ...userData } = snap.data();
      if (userData.status === "nonaktif") {
        await authApi.signOut(auth);
        return { success: false, error: "Akun ini dinonaktifkan oleh admin. Hubungi admin laboratorium." };
      }
      fsApi.updateDoc(ref, { lastLogin: fsApi.serverTimestamp() }).catch(() => {});
      const pub = { ...userData, lastLogin: new Date().toISOString(), uid: cred.user.uid, firebase: true };
      upsertExternalUser(pub);
      setSession(pub, remember);
      mergeGuestInto(pub.uid);
      await syncNow();
      return { success: true, user: pub };
    } catch (error) {
      console.error("Login Firebase gagal:", error);
      return { success: false, error: mapAuthError(error.code) || error.message };
    }
  }

  if (isConfigured) return OFFLINE_ERROR;
  const result = await verifyLocalLogin(email, password);
  if (!result.success) return result;
  setSession(result.user, remember);
  mergeGuestInto(result.user.uid);
  return { success: true, user: publicUser(result.user) };
}

/**
 * Login Cepat dengan Akun Google (hanya tersedia pada mode Firebase)
 */
export async function loginWithGoogle() {
  const fb = await getFirebase();
  if (!fb) {
    return {
      success: false,
      error: "Masuk dengan Google memerlukan Firebase yang sudah dikonfigurasi di js/firebase-config.js. Untuk saat ini gunakan email dan kata sandi."
    };
  }
  try {
    const { auth, db, authApi, fsApi } = fb;
    await authApi.setPersistence(auth, authApi.browserLocalPersistence);
    const provider = new authApi.GoogleAuthProvider();
    const result = await authApi.signInWithPopup(auth, provider);
    const ref = fsApi.doc(db, "users", result.user.uid);
    const snap = await fsApi.getDoc(ref);
    let userData;
    if (!snap.exists()) {
      userData = {
        uid: result.user.uid,
        namaLengkap: result.user.displayName || "Siswa Baru",
        email: result.user.email,
        role: "siswa",
        kelas: "Kelas X-1",
        status: "aktif",
        createdAt: new Date().toISOString()
      };
      await fsApi.setDoc(ref, userData);
    } else {
      const { kodeAkses, ...data } = snap.data();
      userData = data;
      if (userData.status === "nonaktif") {
        await authApi.signOut(auth);
        return { success: false, error: "Akun ini dinonaktifkan oleh admin. Hubungi admin laboratorium." };
      }
      fsApi.updateDoc(ref, { lastLogin: fsApi.serverTimestamp() }).catch(() => {});
    }
    const pub = { ...userData, lastLogin: new Date().toISOString(), uid: result.user.uid, firebase: true };
    upsertExternalUser(pub);
    setSession(pub, true);
    mergeGuestInto(pub.uid);
    await syncNow();
    return { success: true, user: pub };
  } catch (error) {
    console.error("Google Auth gagal:", error);
    return { success: false, error: mapAuthError(error.code) || error.message };
  }
}

/**
 * Lupa Kata Sandi
 */
export async function requestPasswordReset(email) {
  const mail = String(email || "").trim();
  if (!mail) return { success: false, error: "Ketik email Anda terlebih dahulu pada form di atas." };
  const fb = await getFirebase();
  if (fb) {
    try {
      await fb.authApi.sendPasswordResetEmail(fb.auth, mail);
      return { success: true, message: `Tautan reset sandi telah dikirimkan ke: ${mail}` };
    } catch (error) {
      return { success: false, error: mapAuthError(error.code) || error.message };
    }
  }
  if (!findUserByEmail(mail)) {
    return { success: false, error: "Email tersebut belum terdaftar di Ruang Logika." };
  }
  return {
    success: true,
    message: "Akun ditemukan. Minta admin laboratorium mereset kata sandimu melalui menu Kelola Pengguna di Dashboard Admin."
  };
}

/**
 * Logout dari Sesi
 */
export async function logoutUser(redirect = true) {
  try {
    const fb = await getFirebase();
    if (fb) await fb.authApi.signOut(fb.auth);
  } catch (error) {
    console.warn("Logout Firebase gagal:", error);
  }
  clearSession();
  if (redirect) window.location.href = "login.html";
}

/**
 * Proteksi Halaman (Middleware Client-Side)
 * Mengembalikan data pengguna jika diizinkan; selain itu mengalihkan halaman.
 */
export function protectPage(allowedRoles = ALL_ROLES) {
  const user = getSession();
  const page = window.location.pathname.split("/").pop() || "index.html";
  if (!user) {
    const need = allowedRoles.length === 1 ? allowedRoles[0] : "";
    window.location.replace(`login.html?next=${encodeURIComponent(page)}${need ? `&need=${need}` : ""}`);
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    window.location.replace(`${dashboardUrlFor(user.role)}?denied=${encodeURIComponent(page)}`);
    return null;
  }
  return user;
}

/**
 * Pengarah Navigasi Berdasarkan Role (menghormati parameter ?next=)
 */
export function redirectBasedOnRole(role, next = null) {
  const allowed = {
    siswa: ["dashboard-siswa.html"],
    guru: ["dashboard-guru.html"],
    admin: ["dashboard-siswa.html", "dashboard-guru.html", "dashboard-admin.html"]
  };
  const publicPages = ["index.html", "peta-belajar.html", "materi.html", "laboratorium.html", "tantangan.html", "kuis.html"];
  const target = next ? String(next).split("#")[0].split("?")[0] : "";
  if (target && (publicPages.includes(target) || (allowed[role] || []).includes(target))) {
    window.location.href = next;
    return;
  }
  window.location.href = dashboardUrlFor(role);
}

/**
 * Helper Pemetaan Pesan Eror Firebase ke Bahasa Indonesia yang Ramah
 */
function mapAuthError(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "Email ini telah terdaftar. Silakan gunakan email lain atau login.";
    case "auth/invalid-email":
      return "Format email tidak valid. Harap periksa kembali.";
    case "auth/weak-password":
      return "Kata sandi terlalu pendek. Gunakan minimal 6 karakter.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Email atau kata sandi yang Anda masukkan salah.";
    case "auth/network-request-failed":
      return "Koneksi jaringan terputus. Harap periksa koneksi internet Anda.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Jendela masuk Google ditutup sebelum selesai.";
    case "auth/popup-blocked":
      return "Jendela masuk Google diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.";
    case "auth/unauthorized-domain":
      return "Domain website ini belum diizinkan di Firebase (Authentication › Settings › Authorized domains).";
    case "auth/operation-not-allowed":
      return "Metode masuk ini belum diaktifkan di Firebase Console (Authentication › Sign-in method).";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
    case "permission-denied":
      return "Akses ke database ditolak. Pastikan aturan keamanan Firestore sudah dipasang.";
    default:
      return null;
  }
}
