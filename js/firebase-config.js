/**
 * RUANG LOGIKA — Firebase Configuration (Opsional)
 * Pengembang: Yusuf Nurul Huda
 *
 * Secara bawaan Ruang Logika berjalan PENUH tanpa backend: akun, progres belajar,
 * nilai kuis, LKPD, dan dashboard guru/admin disimpan di penyimpanan browser (localStorage).
 *
 * Jika ingin data siswa dari banyak perangkat terkumpul di satu Dashboard Guru,
 * isi kredensial Firebase di bawah ini (Firebase Console -> Project Settings -> Web App).
 * SDK Firebase hanya dimuat ketika kredensial sudah diisi, sehingga mode lokal
 * tetap ringan dan tidak bergantung pada koneksi ke server Firebase.
 */

// Kunci web Firebase memang bersifat publik; keamanan data dijaga oleh firestore.rules.
// Untuk kembali ke mode lokal, ganti apiKey menjadi "YOUR_API_KEY_HERE".
export const firebaseConfig = {
  apiKey: "AIzaSyCsPFXxM7mnDHK9pBuoft-bnWheJ33wks8",
  authDomain: "ruang-logika.firebaseapp.com",
  projectId: "ruang-logika",
  storageBucket: "ruang-logika.firebasestorage.app",
  messagingSenderId: "551267800965",
  appId: "1:551267800965:web:b28476ba8075d9450e96ec"
};

// Cek apakah kredensial masih placeholder
export const isConfigured = Boolean(firebaseConfig.apiKey) && !firebaseConfig.apiKey.includes("YOUR_");

const SDK_BASE = "https://www.gstatic.com/firebasejs/10.12.0/";
let loadingPromise = null;

/**
 * Memuat Firebase secara malas (lazy). Mengembalikan null jika belum dikonfigurasi
 * atau gagal dimuat (misal tidak ada internet) sehingga aplikasi otomatis memakai mode lokal.
 * Menunggu status login Firebase dipulihkan terlebih dahulu (authStateReady) agar
 * setiap permintaan ke Firestore sudah membawa identitas pengguna.
 * @returns {Promise<null | {app:any, auth:any, db:any, appApi:any, authApi:any, fsApi:any}>}
 */
export function getFirebase() {
  if (!isConfigured) return Promise.resolve(null);
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const [appApi, authApi, fsApi] = await Promise.all([
        import(/* @vite-ignore */ SDK_BASE + "firebase-app.js"),
        import(/* @vite-ignore */ SDK_BASE + "firebase-auth.js"),
        import(/* @vite-ignore */ SDK_BASE + "firebase-firestore.js")
      ]);
      const app = appApi.initializeApp(firebaseConfig);
      const auth = authApi.getAuth(app);
      const db = fsApi.getFirestore(app);
      // Khusus pengujian lokal dengan Firebase Emulator (tidak aktif di website)
      const emu = typeof window !== "undefined" ? window.RL_FIREBASE_EMULATOR : null;
      if (emu) {
        authApi.connectAuthEmulator(auth, `http://${emu.host}:${emu.authPort}`, { disableWarnings: true });
        fsApi.connectFirestoreEmulator(db, emu.host, emu.firestorePort);
      }
      await auth.authStateReady();
      console.log("Ruang Logika: Firebase terinisialisasi secara aktif.");
      return { app, auth, db, appApi, authApi, fsApi };
    } catch (error) {
      console.warn("Ruang Logika: Firebase gagal dimuat, beralih ke mode lokal.", error);
      return null;
    }
  })();

  return loadingPromise;
}

if (!isConfigured) {
  console.info("Ruang Logika: berjalan dalam Mode Lokal (data tersimpan di browser ini).");
}
