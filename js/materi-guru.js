/**
 * RUANG LOGIKA — Materi Tambahan dari Guru (js/materi-guru.js)
 *  - Guru/Admin: menambah, mengubah, menerbitkan, dan menghapus materi (Dashboard Guru › Kelola Materi).
 *  - Siswa/Tamu: membaca materi yang berstatus "Terbit" di halaman Materi, bagian "Materi dari Guru".
 * Mode Firebase: koleksi Firestore `materi_guru`. Mode lokal: penyimpanan browser.
 * Pengembang: Yusuf Nurul Huda
 */

import { getFirebase, isConfigured } from "./firebase-config.js";
import { getSession, makeId, nowIso, escapeHtml } from "./store.js";
import { openModal, formatDateTime } from "./ui.js";

const LS_KEY = "rl_materi_guru_v1";
const COLLECTION = "materi_guru";

export const BAB_OPTIONS = [
  { value: "umum", label: "Umum / Lintas Bab", short: "Umum" },
  { value: "bab1", label: "Bab 1 — Pengantar Struktur Data", short: "Bab 1" },
  { value: "bab2", label: "Bab 2 — Konsep Stack (LIFO)", short: "Bab 2 • Stack" },
  { value: "bab3", label: "Bab 3 — Konsep Queue (FIFO)", short: "Bab 3 • Queue" },
  { value: "bab4", label: "Bab 4 — Perbandingan Stack & Queue", short: "Bab 4 • Perbandingan" },
  { value: "bab5", label: "Bab 5 — Kesimpulan & Praktik", short: "Bab 5" },
  { value: "pengayaan", label: "Pengayaan — Tree & Graph", short: "Pengayaan" }
];
const KELAS_OPTIONS = ["Semua Kelas", "Kelas X-1", "Kelas X-2", "Kelas X-3", "Kelas X-4", "Kelas X-5", "Kelas X-6", "Kelas X-7", "Kelas X-8"]
  .map(k => ({ value: k, label: k }));
const STATUS_OPTIONS = [{ value: "terbit", label: "Terbit (tampil untuk siswa)" }, { value: "draf", label: "Draf (hanya terlihat guru)" }];

const babInfo = v => BAB_OPTIONS.find(b => b.value === v) || BAB_OPTIONS[0];

// ==========================================================================
// 1. PENYIMPANAN
// ==========================================================================
function readLocal() {
  try {
    const list = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}
function writeLocal(list) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (e) { /* penyimpanan penuh */ }
}

async function cloud() {
  const fb = await getFirebase();
  if (!fb) throw new Error("Tidak dapat terhubung ke server (Firebase). Periksa koneksi internet lalu muat ulang halaman.");
  return fb;
}

/** Ambil daftar materi. includeDraft hanya untuk guru/admin. */
export async function listMateri({ includeDraft = false } = {}) {
  let list;
  if (isConfigured) {
    const { db, fsApi } = await cloud();
    const col = fsApi.collection(db, COLLECTION);
    const snap = await fsApi.getDocs(includeDraft ? col : fsApi.query(col, fsApi.where("status", "==", "terbit")));
    list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
  } else {
    list = readLocal().filter(m => includeDraft || m.status === "terbit");
  }
  return list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

export async function saveMateri(values, existing = null) {
  const me = getSession();
  if (!me || (me.role !== "guru" && me.role !== "admin")) throw new Error("Hanya guru atau admin yang dapat mengelola materi.");
  const now = nowIso();
  const data = {
    id: existing ? existing.id : makeId("materi"),
    judul: values.judul.trim(),
    bab: values.bab,
    kelas: values.kelas,
    ringkasan: (values.ringkasan || "").trim(),
    isi: (values.isi || "").trim(),
    videoUrl: (values.videoUrl || "").trim(),
    tautan: (values.tautan || "").trim(),
    tautanLabel: (values.tautanLabel || "").trim(),
    status: values.status === "draf" ? "draf" : "terbit",
    authorUid: existing ? existing.authorUid : me.uid,
    authorName: existing ? existing.authorName : me.namaLengkap,
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now
  };
  if (isConfigured) {
    const { db, fsApi } = await cloud();
    await fsApi.setDoc(fsApi.doc(db, COLLECTION, data.id), data);
  } else {
    const list = readLocal().filter(m => m.id !== data.id);
    list.push(data);
    writeLocal(list);
  }
  return data;
}

export async function deleteMateri(id) {
  if (isConfigured) {
    const { db, fsApi } = await cloud();
    await fsApi.deleteDoc(fsApi.doc(db, COLLECTION, id));
  } else {
    writeLocal(readLocal().filter(m => m.id !== id));
  }
}

// ==========================================================================
// 2. TAMPILAN ISI MATERI (aman: semua teks di-escape)
// ==========================================================================
function inline(text) {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}

/** Paragraf dipisah baris kosong; baris berawalan "- " atau "• " menjadi daftar poin; **tebal** didukung. */
export function renderIsi(isi) {
  return String(isi || "").split(/\n\s*\n/).map(block => {
    const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
    if (!lines.length) return "";
    if (lines.every(l => /^[-•*]\s+/.test(l))) {
      return `<ul class="list-disc pl-5 flex flex-col gap-1">${lines.map(l => `<li>${inline(l.replace(/^[-•*]\s+/, ""))}</li>`).join("")}</ul>`;
    }
    return `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}

export function youtubeId(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www|m)\./, "");
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      id = u.searchParams.get("v");
      if (!id) {
        const m = u.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/);
        if (m) id = m[2];
      }
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch (e) {
    return null;
  }
}

function safeUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch (e) {
    return null;
  }
}

function materiBody(m) {
  const parts = [];
  if (m.isi) parts.push(`<div class="flex flex-col gap-3 font-body-md text-sm text-on-surface leading-relaxed">${renderIsi(m.isi)}</div>`);
  const vid = m.videoUrl ? youtubeId(m.videoUrl) : null;
  if (vid) {
    parts.push(`<div class="relative w-full overflow-hidden rounded-xl bg-black" style="padding-top:56.25%">
      <iframe class="absolute inset-0 w-full h-full" src="https://www.youtube-nocookie.com/embed/${vid}" title="${escapeHtml(m.judul)}" loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>`);
  } else if (m.videoUrl && safeUrl(m.videoUrl)) {
    parts.push(linkButton(safeUrl(m.videoUrl), "Tonton Video", "play_circle"));
  }
  const link = m.tautan ? safeUrl(m.tautan) : null;
  if (link) parts.push(linkButton(link, m.tautanLabel || "Buka Tautan Materi", "open_in_new"));
  return parts.join("");
}

function linkButton(href, label, icon) {
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-headline-md text-xs font-bold hover:bg-secondary/90 transition">
    <span class="material-symbols-outlined text-base">${icon}</span><span>${escapeHtml(label)}</span></a>`;
}

function metaChips(m, { showStatus = false } = {}) {
  const chips = [`<span class="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-bold">${escapeHtml(babInfo(m.bab).short)}</span>`];
  if (m.kelas && m.kelas !== "Semua Kelas") chips.push(`<span class="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold">${escapeHtml(m.kelas)}</span>`);
  if (showStatus) {
    chips.push(m.status === "terbit"
      ? `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">TERBIT</span>`
      : `<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">DRAF</span>`);
  }
  return `<div class="flex flex-wrap items-center gap-2 font-label-md text-[11px]">${chips.join("")}
    <span class="text-on-surface-variant">${escapeHtml(m.authorName || "Guru")} • ${escapeHtml(formatDateTime(m.updatedAt || m.createdAt))}</span></div>`;
}

// ==========================================================================
// 3. HALAMAN MATERI (SISWA)
// ==========================================================================
export async function renderStudentMateri() {
  const section = document.getElementById("materi-guru");
  const listEl = document.getElementById("materi-guru-list");
  if (!section || !listEl) return;
  let list = [];
  try {
    list = await listMateri();
  } catch (e) {
    console.warn("Materi guru tidak dapat dimuat:", e);
  }
  const me = getSession();
  const kelas = me && me.role === "siswa" ? me.kelas : null;
  const visible = list.filter(m => m.status === "terbit" && (!kelas || !m.kelas || m.kelas === "Semua Kelas" || m.kelas === kelas));

  const toc = document.getElementById("toc-materi-guru");
  const count = document.getElementById("toc-materi-guru-count");
  if (!visible.length) {
    section.dataset.hasGuruMateri = "0";
    section.classList.add("hidden"); section.classList.remove("flex");
    if (toc) { toc.classList.add("hidden"); toc.classList.remove("flex"); }
    window.dispatchEvent(new CustomEvent("rl:materi-guru-ready", { detail: { count: 0 } }));
    return;
  }
  section.dataset.hasGuruMateri = "1";
  if (toc) { toc.classList.remove("hidden"); toc.classList.add("flex"); }
  if (count) count.textContent = String(visible.length);

  listEl.innerHTML = visible.map(m => {
    const body = materiBody(m);
    return `
      <article class="rounded-xl border border-outline-variant/40 bg-surface p-5 flex flex-col gap-3" data-materi-id="${escapeHtml(m.id)}">
        ${metaChips(m)}
        <h3 class="font-headline-md text-base sm:text-lg font-bold text-primary">${escapeHtml(m.judul)}</h3>
        ${m.ringkasan ? `<p class="font-body-md text-sm text-on-surface-variant leading-relaxed">${inline(m.ringkasan)}</p>` : ""}
        ${body ? `<details class="group">
          <summary class="list-none cursor-pointer inline-flex items-center gap-1 font-headline-md text-xs font-bold text-secondary select-none">
            <span class="material-symbols-outlined text-base transition-transform group-open:rotate-90">chevron_right</span>
            <span class="group-open:hidden">Baca selengkapnya</span><span class="hidden group-open:inline">Tutup</span>
          </summary>
          <div class="mt-4 flex flex-col gap-4">${body}</div>
        </details>` : ""}
      </article>`;
  }).join("");
  window.dispatchEvent(new CustomEvent("rl:materi-guru-ready", { detail: { count: visible.length } }));
}

// ==========================================================================
// 4. DASHBOARD GURU › KELOLA MATERI
// ==========================================================================
let teacherItems = [];

function canEdit(m) {
  const me = getSession();
  return Boolean(me && (me.role === "admin" || m.authorUid === me.uid));
}

async function refreshTeacherList(toast) {
  const listEl = document.getElementById("teacher-materi-list");
  if (!listEl) return;
  try {
    teacherItems = await listMateri({ includeDraft: true });
  } catch (e) {
    listEl.innerHTML = `<p class="py-6 text-center text-error text-xs">${escapeHtml(e.message || "Materi gagal dimuat.")}</p>`;
    return;
  }
  if (!teacherItems.length) {
    listEl.innerHTML = `<div class="py-10 flex flex-col items-center gap-2 text-center text-on-surface-variant">
      <span class="material-symbols-outlined text-3xl text-outline">library_add</span>
      <p class="font-body-sm text-sm">Belum ada materi tambahan. Klik <b>Tambah Materi</b> untuk membuat yang pertama.</p></div>`;
    return;
  }
  listEl.innerHTML = teacherItems.map(m => `
    <div class="rounded-xl border border-outline-variant/40 bg-surface p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
      <div class="flex flex-col gap-1.5 min-w-0">
        ${metaChips(m, { showStatus: true })}
        <span class="font-headline-md text-sm font-bold text-primary">${escapeHtml(m.judul)}</span>
        ${m.ringkasan ? `<span class="font-body-sm text-xs text-on-surface-variant line-clamp-2">${inline(m.ringkasan)}</span>` : ""}
        <span class="font-label-md text-[10px] text-on-surface-variant flex flex-wrap gap-x-3">
          ${m.videoUrl ? `<span>▶ Video</span>` : ""}${m.tautan ? `<span>🔗 Tautan</span>` : ""}${m.isi ? `<span>📝 ${m.isi.length} karakter</span>` : ""}
        </span>
      </div>
      ${canEdit(m) ? `<div class="flex items-center gap-1 shrink-0">
        <button type="button" data-materi-action="toggle" data-id="${escapeHtml(m.id)}" title="${m.status === "terbit" ? "Jadikan draf" : "Terbitkan"}" class="px-2.5 py-1.5 rounded-lg ${m.status === "terbit" ? "bg-surface-container-high text-on-surface" : "bg-secondary text-on-secondary"} font-headline-md text-[11px] font-bold cursor-pointer">${m.status === "terbit" ? "Jadikan Draf" : "Terbitkan"}</button>
        <button type="button" data-materi-action="edit" data-id="${escapeHtml(m.id)}" title="Ubah materi" class="p-1.5 rounded-lg hover:bg-surface-container-high text-primary cursor-pointer"><span class="material-symbols-outlined text-base">edit</span></button>
        <button type="button" data-materi-action="delete" data-id="${escapeHtml(m.id)}" title="Hapus materi" class="p-1.5 rounded-lg hover:bg-error-container/40 text-error cursor-pointer"><span class="material-symbols-outlined text-base">delete</span></button>
      </div>` : `<span class="font-label-md text-[10px] text-on-surface-variant shrink-0">Milik guru lain</span>`}
    </div>`).join("");
  listEl.querySelectorAll("[data-materi-action]").forEach(btn => {
    btn.addEventListener("click", () => handleAction(btn.dataset.materiAction, btn.dataset.id, toast));
  });
}

async function openMateriForm(existing, toast) {
  const v = existing || {};
  const values = await openModal({
    title: existing ? "Ubah Materi" : "Tambah Materi Baru",
    icon: "post_add",
    wide: true,
    fields: [
      { name: "judul", label: "Judul Materi", value: v.judul || "", required: true, placeholder: "Contoh: Latihan Stack dengan Tumpukan Buku" },
      { name: "bab", label: "Bagian / Bab Terkait", type: "select", value: v.bab || "umum", options: BAB_OPTIONS },
      { name: "kelas", label: "Ditujukan untuk", type: "select", value: v.kelas || "Semua Kelas", options: KELAS_OPTIONS },
      { name: "ringkasan", label: "Ringkasan Singkat", type: "textarea", rows: 2, value: v.ringkasan || "", placeholder: "1–2 kalimat yang tampil di kartu materi" },
      { name: "isi", label: "Isi Materi", type: "textarea", rows: 8, value: v.isi || "", placeholder: "Pisahkan paragraf dengan baris kosong.\n- Baris berawalan tanda minus menjadi daftar poin\n**teks** menjadi tebal", hint: "Paragraf dipisah baris kosong • baris diawali “- ” menjadi poin • **teks** menjadi tebal" },
      { name: "videoUrl", label: "Tautan Video YouTube (opsional)", type: "url", value: v.videoUrl || "", placeholder: "https://www.youtube.com/watch?v=...", hint: "Video YouTube langsung diputar di halaman Materi." },
      { name: "tautan", label: "Tautan Dokumen / Sumber Lain (opsional)", type: "url", value: v.tautan || "", placeholder: "https://drive.google.com/...", hint: "Misalnya PDF atau slide di Google Drive (atur akses: siapa saja yang memiliki link)." },
      { name: "tautanLabel", label: "Teks Tombol Tautan (opsional)", value: v.tautanLabel || "", placeholder: "Contoh: Unduh Lembar Latihan" },
      { name: "status", label: "Status", type: "select", value: v.status || "terbit", options: STATUS_OPTIONS }
    ],
    confirmText: existing ? "Simpan Perubahan" : "Simpan Materi",
    validate: f => {
      if (f.judul.trim().length < 4) return "Judul minimal 4 karakter.";
      if (!f.ringkasan.trim() && !f.isi.trim() && !f.videoUrl.trim() && !f.tautan.trim()) return "Isi minimal salah satu: ringkasan, isi materi, video, atau tautan.";
      if (f.videoUrl.trim() && !safeUrl(f.videoUrl.trim())) return "Tautan video harus diawali https://";
      if (f.tautan.trim() && !safeUrl(f.tautan.trim())) return "Tautan dokumen harus diawali https://";
      if (f.isi.length > 20000) return "Isi materi terlalu panjang (maksimal 20.000 karakter).";
      return null;
    }
  });
  if (!values) return;
  try {
    const saved = await saveMateri(values, existing);
    toast(`Materi "${saved.judul}" ${saved.status === "terbit" ? "diterbitkan untuk siswa" : "disimpan sebagai draf"}.`, "success", "post_add");
    await refreshTeacherList(toast);
  } catch (e) {
    toast(`Materi gagal disimpan: ${e.message || e}`, "error");
  }
}

async function handleAction(action, id, toast) {
  const m = teacherItems.find(x => x.id === id);
  if (!m) return;
  try {
    if (action === "edit") return openMateriForm(m, toast);
    if (action === "toggle") {
      const next = m.status === "terbit" ? "draf" : "terbit";
      await saveMateri({ ...m, status: next }, m);
      toast(next === "terbit" ? `"${m.judul}" kini tampil untuk siswa.` : `"${m.judul}" disembunyikan dari siswa (draf).`, "success");
    } else if (action === "delete") {
      const ok = await openModal({
        title: "Hapus Materi?",
        icon: "delete_forever",
        message: `Materi "${m.judul}" akan dihapus permanen dan tidak lagi tampil untuk siswa.`,
        confirmText: "Hapus",
        danger: true
      });
      if (!ok) return;
      await deleteMateri(id);
      toast(`Materi "${m.judul}" dihapus.`, "info");
    }
    await refreshTeacherList(toast);
  } catch (e) {
    toast(`Aksi gagal: ${e.message || e}`, "error");
  }
}

/** Dipanggil dari Dashboard Guru. `toast` = showAppToast dari main.js. */
export async function initTeacherMateriManager(toast = () => {}) {
  if (!document.getElementById("teacher-materi-list")) return;
  const note = document.getElementById("teacher-materi-storage-note");
  if (note && !isConfigured) {
    note.textContent = "Mode lokal: materi hanya tersimpan dan terlihat di browser ini. Aktifkan Firebase agar materi tampil di perangkat semua siswa.";
    note.classList.remove("hidden");
  }
  const addBtn = document.getElementById("btn-teacher-add-materi");
  if (addBtn) addBtn.addEventListener("click", () => openMateriForm(null, toast));
  await refreshTeacherList(toast);
}

// Halaman Materi: muat otomatis
if (document.getElementById("materi-guru-list")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderStudentMateri);
  else renderStudentMateri();
}
