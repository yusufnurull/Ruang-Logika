/**
 * RUANG LOGIKA — Laboratorium Simulasi Interaktif (js/lab.js)
 * Algoritma Struktur Data Linear: Stack (LIFO) & Queue (FIFO)
 * Murni Vanilla JavaScript DOM Manipulation
 * Pengembang: Yusuf Nurul Huda
 */

import { recordLabOp } from "./progress.js";
import { escapeHtml } from "./store.js";
import { openModal } from "./ui.js";

// Konfigurasi & State Mesin Laboratorium
export const LabEngine = {
  currentMode: "stack", // "stack" | "queue"
  currentSubmateri: "stack", // "stack" | "queue" | "komparasi"
  maxCapacity: 5,       // Maksimal 5 elemen virtual
  stackData: ["Data A", "Data B", "Data C"],
  queueData: ["Antrean 1", "Antrean 2", "Antrean 3"],
  animSpeedMs: 400,
  busy: false,          // true selama animasi POP/DEQUEUE berlangsung
  
  sampleVocabulary: [
    "Token-Auth", "Nilai_X", "Node-Alpha", "Proses-OS", "Payload-42",
    "Kueri-SQL", "Fungsi-Rec", "Objek-DOM", "Paket-Data", "Buffer-Mem"
  ]
};

const SUBMATERI_HINTS = {
  stack: "Fokus: Stack (LIFO)",
  queue: "Fokus: Queue (FIFO)",
  komparasi: "Fokus: Perbandingan Stack & Queue"
};

// Inisialisasi saat file dimuat
document.addEventListener("DOMContentLoaded", () => {
  initLabEventListeners();
  applyAnimSpeed();
  renderLabState();
  appendTerminalLog(`Sistem Laboratorium Interaktif diinisialisasi. Mode awal: STACK (LIFO). Kapasitas: ${LabEngine.maxCapacity} elemen.`, "text-secondary-fixed");

  // Buka langsung sub-materi/mode dari parameter URL (misal dari Peta Belajar Pos 03 atau Pos 06)
  const params = new URLSearchParams(window.location.search);
  const subParam = params.get("submateri");
  const modeParam = params.get("mode");
  if (subParam && SUBMATERI_HINTS[subParam]) {
    setLabSubmateri(subParam);
  } else if (modeParam === "queue") {
    setLabSubmateri("queue");
  } else {
    setLabSubmateri("stack");
  }
});

/**
 * Sinkronkan durasi animasi CSS dengan slider Kecepatan Animasi
 */
function applyAnimSpeed() {
  document.documentElement.style.setProperty("--rl-anim-ms", `${LabEngine.animSpeedMs}ms`);
}

/**
 * Jalankan animasi kelas CSS pada elemen lalu panggil callback setelah selesai
 */
function animateThen(el, className, callback) {
  if (!el) {
    callback();
    return;
  }
  LabEngine.busy = true;
  el.classList.add(className);
  setTimeout(() => {
    LabEngine.busy = false;
    callback();
  }, LabEngine.animSpeedMs);
}

function playEnterAnimation(el, className) {
  if (!el) return;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), LabEngine.animSpeedMs + 50);
}

/**
 * 1. INISIALISASI EVENT LISTENERS KONTROL
 */
function initLabEventListeners() {
  // Dropdown Sub-Materi & Tombol Petunjuk Lab
  const subSelect = document.getElementById("lab-submateri-select");
  if (subSelect) {
    subSelect.addEventListener("change", (e) => setLabSubmateri(e.target.value));
  }
  const btnGuide = document.getElementById("btn-lab-guide");
  if (btnGuide) {
    btnGuide.addEventListener("click", openLabGuideModal);
  }

  // Mode Switcher Buttons
  const btnModeStack = document.getElementById("btn-mode-stack");
  const btnModeQueue = document.getElementById("btn-mode-queue");

  if (btnModeStack) {
    btnModeStack.addEventListener("click", () => {
      if (LabEngine.currentSubmateri === "komparasi") switchLabMode("stack");
      else setLabSubmateri("stack");
    });
  }
  if (btnModeQueue) {
    btnModeQueue.addEventListener("click", () => {
      if (LabEngine.currentSubmateri === "komparasi") switchLabMode("queue");
      else setLabSubmateri("queue");
    });
  }

  // Stack Action Buttons
  const btnPush = document.getElementById("btn-stack-push");
  const btnPop = document.getElementById("btn-stack-pop");
  const btnPeek = document.getElementById("btn-stack-peek");

  if (btnPush) btnPush.addEventListener("click", handleStackPush);
  if (btnPop) btnPop.addEventListener("click", handleStackPop);
  if (btnPeek) btnPeek.addEventListener("click", handleStackPeek);

  // Queue Action Buttons
  const btnEnqueue = document.getElementById("btn-queue-enqueue");
  const btnDequeue = document.getElementById("btn-queue-dequeue");
  const btnFrontRear = document.getElementById("btn-queue-check");

  if (btnEnqueue) btnEnqueue.addEventListener("click", handleQueueEnqueue);
  if (btnDequeue) btnDequeue.addEventListener("click", handleQueueDequeue);
  if (btnFrontRear) btnFrontRear.addEventListener("click", handleQueueFrontRearCheck);

  // Common Action Buttons
  const btnReset = document.getElementById("btn-reset-lab");
  const btnRandom = document.getElementById("btn-random-input");
  const btnClearLogs = document.getElementById("btn-clear-logs");
  const speedSlider = document.getElementById("anim-speed-slider");

  if (btnReset) btnReset.addEventListener("click", handleResetStructure);
  if (btnRandom) btnRandom.addEventListener("click", generateRandomInput);
  if (btnClearLogs) btnClearLogs.addEventListener("click", clearTerminalLogs);
  if (speedSlider) {
    speedSlider.addEventListener("input", (e) => {
      LabEngine.animSpeedMs = parseInt(e.target.value, 10);
      applyAnimSpeed();
      const speedLabel = document.getElementById("speed-label");
      if (speedLabel) {
        if (LabEngine.animSpeedMs <= 250) speedLabel.textContent = `CEPAT (${LabEngine.animSpeedMs}ms)`;
        else if (LabEngine.animSpeedMs >= 600) speedLabel.textContent = `LAMBAT (${LabEngine.animSpeedMs}ms)`;
        else speedLabel.textContent = `NORMAL (${LabEngine.animSpeedMs}ms)`;
      }
    });
  }

  // Enter key di input text
  const nodeInput = document.getElementById("node-input");
  if (nodeInput) {
    nodeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (LabEngine.currentMode === "stack") handleStackPush();
        else handleQueueEnqueue();
      }
    });
  }
}

/**
 * 2. PERALIHAN SUB-MATERI & MODE SIMULATOR (Stack vs Queue)
 */
export function setLabSubmateri(submateri) {
  const val = SUBMATERI_HINTS[submateri] ? submateri : "stack";
  LabEngine.currentSubmateri = val;

  const subSelect = document.getElementById("lab-submateri-select");
  if (subSelect && subSelect.value !== val) subSelect.value = val;

  const hintEl = document.getElementById("lab-submateri-hint");
  if (hintEl) hintEl.textContent = SUBMATERI_HINTS[val];

  if (val === "stack" && LabEngine.currentMode !== "stack") {
    switchLabMode("stack");
  } else if (val === "queue" && LabEngine.currentMode !== "queue") {
    switchLabMode("queue");
  }

  window.dispatchEvent(new CustomEvent("rl:lab-submateri", { detail: { submateri: val } }));
}

function openLabGuideModal() {
  const bodyHtml = `
    <div class="flex flex-col gap-3 text-xs text-on-surface leading-relaxed">
      <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-2.5">
        <span class="w-6 h-6 rounded-full bg-secondary text-on-secondary font-bold flex items-center justify-center shrink-0">1</span>
        <div>
          <strong class="text-primary block">Pilih Sub-Materi di Bagian Atas</strong>
          <span class="text-on-surface-variant">Gunakan dropdown <em>Pilih Sub-Materi Lab</em> untuk memilih praktik Stack (LIFO), Queue (FIFO), atau Perbandingan. Misi Praktikum dan LKPD Virtual akan menyesuaikan secara otomatis.</span>
        </div>
      </div>
      <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-2.5">
        <span class="w-6 h-6 rounded-full bg-secondary text-on-secondary font-bold flex items-center justify-center shrink-0">2</span>
        <div>
          <strong class="text-primary block">Jalankan Operasi Simulator (Maksimal 5 Slot)</strong>
          <span class="text-on-surface-variant">Masukkan nilai pada kolom <em>Nilai / Elemen Data</em> (atau klik ikon dadu untuk nilai acak), lalu tekan <strong>PUSH / POP / PEEK</strong> (Stack) atau <strong>ENQUEUE / DEQUEUE / CHECK</strong> (Queue).</span>
        </div>
      </div>
      <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-2.5">
        <span class="w-6 h-6 rounded-full bg-secondary text-on-secondary font-bold flex items-center justify-center shrink-0">3</span>
        <div>
          <strong class="text-primary block">Amati Pointer, Scaffolding &amp; Terminal Log</strong>
          <span class="text-on-surface-variant">Perhatikan pergerakan pointer <strong>TOP</strong> (Stack) dan <strong>FRONT / REAR</strong> (Queue), baca penjelasan logika real-time di bawah canvas, dan cek jejak eksekusi pada Terminal Log.</span>
        </div>
      </div>
      <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-2.5">
        <span class="w-6 h-6 rounded-full bg-secondary text-on-secondary font-bold flex items-center justify-center shrink-0">4</span>
        <div>
          <strong class="text-primary block">Tuntaskan Misi Praktikum &amp; Kirim LKPD Virtual</strong>
          <span class="text-on-surface-variant">Setiap misi praktikum di atas canvas akan tercentang otomatis (+10 XP). Setelah syarat observasi terpenuhi, tuliskan hasil pengamatan pada LKPD Virtual dan klik <strong>Kirim LKPD ke Guru</strong>.</span>
        </div>
      </div>
    </div>
  `;
  openModal({
    title: "Petunjuk / Cara Penggunaan Lab Interaktif",
    icon: "help",
    bodyHtml,
    confirmText: "Mengerti, Mulai Praktikum",
    cancelText: null,
    wide: true
  });
}

export function switchLabMode(mode) {
  if (LabEngine.currentMode === mode || LabEngine.busy) return;
  LabEngine.currentMode = mode;

  const btnStack = document.getElementById("btn-mode-stack");
  const btnQueue = document.getElementById("btn-mode-queue");
  const stackActions = document.getElementById("stack-actions-group");
  const queueActions = document.getElementById("queue-actions-group");
  const stackCanvas = document.getElementById("stack-canvas-view");
  const queueCanvas = document.getElementById("queue-canvas-view");
  const badgeIndicator = document.getElementById("mode-badge-indicator");
  const canvasTypeTag = document.getElementById("canvas-type-tag");
  const canvasRuleTag = document.getElementById("canvas-rule-tag");
  const canvasDescText = document.getElementById("canvas-instruction-text");
  const resetBtnLabel = document.getElementById("reset-button-label");

  if (mode === "stack") {
    btnStack.className = "flex items-center gap-2 px-3.5 py-2 rounded-lg font-headline-md text-xs sm:text-sm bg-primary text-on-primary transition-all shadow-sm cursor-pointer";
    btnQueue.className = "flex items-center gap-2 px-3.5 py-2 rounded-lg font-headline-md text-xs sm:text-sm text-on-surface-variant hover:text-on-surface transition-all cursor-pointer";
    stackActions.classList.remove("hidden");
    queueActions.classList.add("hidden");
    stackCanvas.classList.remove("hidden");
    queueCanvas.classList.add("hidden");

    badgeIndicator.textContent = "STACK READY";
    badgeIndicator.className = "font-label-md text-[10px] sm:text-xs px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-bold";
    canvasTypeTag.textContent = "TUMPUKAN VERTIKAL (STACK)";
    canvasRuleTag.textContent = "Prinsip LIFO: Last In, First Out";
    canvasDescText.textContent = "Elemen terakhir yang dimasukkan (PUSH) akan menjadi elemen pertama yang diambil (POP).";
    resetBtnLabel.textContent = "Reset Wadah Stack";

    appendTerminalLog("Beralih ke Simulator Stack (LIFO). Pointer vertikal TOP diaktifkan.", "text-tertiary-fixed font-bold");
  } else {
    btnQueue.className = "flex items-center gap-2 px-3.5 py-2 rounded-lg font-headline-md text-xs sm:text-sm bg-primary text-on-primary transition-all shadow-sm cursor-pointer";
    btnStack.className = "flex items-center gap-2 px-3.5 py-2 rounded-lg font-headline-md text-xs sm:text-sm text-on-surface-variant hover:text-on-surface transition-all cursor-pointer";
    stackActions.classList.add("hidden");
    queueActions.classList.remove("hidden");
    stackCanvas.classList.add("hidden");
    queueCanvas.classList.remove("hidden");

    badgeIndicator.textContent = "QUEUE READY";
    badgeIndicator.className = "font-label-md text-[10px] sm:text-xs px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold";
    canvasTypeTag.textContent = "LINTASAN ANTREAN (QUEUE)";
    canvasRuleTag.textContent = "Prinsip FIFO: First In, First Out";
    canvasDescText.textContent = "Elemen pertama yang masuk (ENQUEUE) akan menjadi elemen pertama yang keluar (DEQUEUE).";
    resetBtnLabel.textContent = "Reset Wadah Queue";

    appendTerminalLog("Beralih ke Simulator Queue (FIFO). Pointer horizontal FRONT & REAR diaktifkan.", "text-tertiary-fixed font-bold");
  }

  updateRealtimeExplanation(
    "switch", 
    mode, 
    mode === "stack" 
      ? "Karakteristik LIFO aktif: Akses data hanya melalui 1 pintu di posisi puncak (TOP)."
      : "Karakteristik FIFO aktif: Akses data melalui 2 pintu (Masuk dari REAR, Keluar dari FRONT)."
  );

  renderLabState();
}

/**
 * 3. LOGIKA OPERASI STACK (LIFO)
 */
export function handleStackPush() {
  if (LabEngine.busy) return;
  const currentCount = LabEngine.stackData.length;

  // Cek Stack Overflow
  if (currentCount >= LabEngine.maxCapacity) {
    appendTerminalLog(`[OVERFLOW] Gagal PUSH: Stack sudah penuh (${currentCount}/${LabEngine.maxCapacity} elemen)! Lakukan POP terlebih dahulu.`, "text-error-container font-bold");
    triggerWarningShake("stack-canvas-view");
    updateRealtimeExplanation(
      "overflow", 
      "", 
      `Kapasitas maksimum ${LabEngine.maxCapacity} slot telah tercapai. Lakukan POP terlebih dahulu untuk mengosongkan memori.`
    );
    if (window.showAppToast) window.showAppToast("Stack Overflow! Kapasitas maksimal 5 elemen.", "error");
    recordLabOp("stack", "overflow");
    return;
  }

  const inputEl = document.getElementById("node-input");
  const value = inputEl.value.trim() || `Node-${currentCount + 1}`;

  // Tambah elemen ke struktur Stack
  LabEngine.stackData.push(value);
  const newIndex = LabEngine.stackData.length - 1;

  document.getElementById("stack-last-op").textContent = `PUSH('${value}')`;
  appendTerminalLog(`[PUSH] Sukses memasukkan '${value}' ke puncak tumpukan. Ukuran sekarang: ${LabEngine.stackData.length}/${LabEngine.maxCapacity}. TOP menunjuk ke Indeks [${newIndex}].`, "text-secondary-fixed");

  // Real-time Scaffolding Explanation
  updateRealtimeExplanation(
    "push", 
    value, 
    `Operasi PUSH meletakkan data baru '${value}' tepat di atas penunjuk TOP (Indeks [${newIndex}]). Elemen ini menjadi yang teratas dan akan pertama kali keluar jika dilakukan POP.`
  );

  if (window.showAppToast) window.showAppToast(`PUSH('${value}') sukses masuk.`, "success");

  renderLabState();
  playEnterAnimation(document.getElementById("stack-top-node"), "rl-anim-push");
  recordLabOp("stack", "push");
  generateRandomInput();
}

export function handleStackPop() {
  if (LabEngine.busy) return;
  const currentCount = LabEngine.stackData.length;

  // Cek Stack Underflow
  if (currentCount === 0) {
    appendTerminalLog(`[UNDERFLOW] Gagal POP: Stack kosong melompong (0 elemen)! Tidak ada data yang dapat diambil.`, "text-error-container font-bold");
    triggerWarningShake("stack-canvas-view");
    updateRealtimeExplanation(
      "underflow", 
      "", 
      "Tumpukan saat ini kosong melompong (0 elemen). Tidak ada data di posisi TOP untuk dikeluarkan."
    );
    if (window.showAppToast) window.showAppToast("Stack Underflow! Tumpukan sudah kosong.", "error");
    recordLabOp("stack", "underflow");
    return;
  }

  // Animasikan elemen TOP terangkat keluar, lalu proses POP
  animateThen(document.getElementById("stack-top-node"), "rl-anim-pop", performStackPop);
}

function performStackPop() {
  // Ambil elemen teratas (LIFO)
  const popped = LabEngine.stackData.pop();
  const nextTopIndex = LabEngine.stackData.length - 1;

  document.getElementById("stack-last-op").textContent = `POP('${popped}')`;
  appendTerminalLog(`[POP] Sukses mengeluarkan data teratas '${popped}'. Pointer TOP kini berada di Indeks [${nextTopIndex >= 0 ? nextTopIndex : "KOSONG"}].`, "text-error font-semibold");

  // Real-time Scaffolding Explanation
  updateRealtimeExplanation(
    "pop", 
    popped, 
    `Operasi POP mengeluarkan data '${popped}' karena posisinya berada di paling atas. Penunjuk TOP kini bergeser turun ke indeks [${nextTopIndex >= 0 ? nextTopIndex : "KOSONG"}].`
  );

  if (window.showAppToast) window.showAppToast(`POP('${popped}') berhasil diambil.`, "info");

  renderLabState();
  recordLabOp("stack", "pop");
}

export function handleStackPeek() {
  const currentCount = LabEngine.stackData.length;

  if (currentCount === 0) {
    appendTerminalLog(`[PEEK] Stack saat ini kosong (NULL). Tidak ada elemen di puncak.`, "text-tertiary-fixed");
    updateRealtimeExplanation(
      "underflow", 
      "", 
      "Stack kosong, tidak ada elemen di puncak (TOP) yang dapat diintip."
    );
    if (window.showAppToast) window.showAppToast("Stack kosong, tidak ada elemen puncak.", "warning");
    return;
  }

  const topValue = LabEngine.stackData[currentCount - 1];
  appendTerminalLog(`[PEEK] Elemen teratas (TOP) saat ini adalah '${topValue}' pada Indeks [${currentCount - 1}] (Operasi baca tanpa menghapus).`, "text-tertiary-fixed font-bold");

  updateRealtimeExplanation(
    "peek", 
    topValue, 
    `Melihat nilai data '${topValue}' pada posisi TOP (Indeks [${currentCount - 1}]). Kapasitas tumpukan tetap utuh ${currentCount}/${LabEngine.maxCapacity}.`
  );

  // Visual pulse highlight pada top node
  const topNode = document.getElementById("stack-top-node");
  if (topNode) {
    topNode.classList.add("ring-4", "ring-tertiary-fixed-dim");
    setTimeout(() => {
      topNode.classList.remove("ring-4", "ring-tertiary-fixed-dim");
    }, 900);
  }

  if (window.showAppToast) window.showAppToast(`PEEK: Elemen puncak = "${topValue}"`, "info");
  recordLabOp("stack", "peek");
}

/**
 * 4. LOGIKA OPERASI QUEUE (FIFO)
 */
export function handleQueueEnqueue() {
  if (LabEngine.busy) return;
  const currentCount = LabEngine.queueData.length;

  // Cek Queue Overflow
  if (currentCount >= LabEngine.maxCapacity) {
    appendTerminalLog(`[OVERFLOW] Gagal ENQUEUE: Antrean sudah penuh (${currentCount}/${LabEngine.maxCapacity} elemen)! Lakukan DEQUEUE terlebih dahulu.`, "text-error-container font-bold");
    triggerWarningShake("queue-canvas-view");
    updateRealtimeExplanation(
      "overflow", 
      "", 
      `Antrean sudah mencapai batas maksimal ${LabEngine.maxCapacity} elemen. Layani elemen depan (DEQUEUE) terlebih dahulu.`
    );
    if (window.showAppToast) window.showAppToast("Queue Overflow! Antrean sudah mencapai batas 5.", "error");
    recordLabOp("queue", "overflow");
    return;
  }

  const inputEl = document.getElementById("node-input");
  const value = inputEl.value.trim() || `Pelanggan-${currentCount + 1}`;

  // Tambah elemen di posisi REAR (belakang antrean)
  LabEngine.queueData.push(value);
  const rearIndex = LabEngine.queueData.length - 1;

  appendTerminalLog(`[ENQUEUE] '${value}' masuk antrean di posisi REAR (Indeks [${rearIndex}]). Total antrean: ${LabEngine.queueData.length}/${LabEngine.maxCapacity}.`, "text-secondary-fixed");

  // Real-time Scaffolding Explanation
  updateRealtimeExplanation(
    "enqueue", 
    value, 
    `Data baru '${value}' masuk di ujung REAR (Indeks [${rearIndex}]). Harus menunggu berurutan sampai seluruh elemen di posisi depan (FRONT) selesai dilayani.`
  );

  if (window.showAppToast) window.showAppToast(`ENQUEUE('${value}') sukses di REAR.`, "success");

  renderLabState();
  const queueWrapper = document.getElementById("queue-slots-wrapper");
  if (queueWrapper) playEnterAnimation(queueWrapper.children[LabEngine.queueData.length - 1], "rl-anim-enqueue");
  recordLabOp("queue", "enqueue");
  generateRandomInput();
}

export function handleQueueDequeue() {
  if (LabEngine.busy) return;
  const currentCount = LabEngine.queueData.length;

  // Cek Queue Underflow
  if (currentCount === 0) {
    appendTerminalLog(`[UNDERFLOW] Gagal DEQUEUE: Antrean kosong (0 elemen)! Tidak ada orang / paket yang mengantre.`, "text-error-container font-bold");
    triggerWarningShake("queue-canvas-view");
    updateRealtimeExplanation(
      "underflow", 
      "", 
      "Antrean kosong (0 elemen). Tidak ada data di posisi FRONT yang dapat dikeluarkan."
    );
    if (window.showAppToast) window.showAppToast("Queue Underflow! Antrean kosong.", "error");
    recordLabOp("queue", "underflow");
    return;
  }

  // Animasikan elemen FRONT keluar ke kiri, lalu proses DEQUEUE
  const queueWrapper = document.getElementById("queue-slots-wrapper");
  animateThen(queueWrapper ? queueWrapper.children[0] : null, "rl-anim-dequeue", performQueueDequeue);
}

function performQueueDequeue() {
  // Hapus elemen paling depan (FIFO)
  const dequeued = LabEngine.queueData.shift();

  appendTerminalLog(`[DEQUEUE] Elemen terdepan '${dequeued}' selesai dilayani & keluar dari FRONT (Indeks [0]). Seluruh elemen antrean bergeser maju.`, "text-error font-semibold");

  // Real-time Scaffolding Explanation
  updateRealtimeExplanation(
    "dequeue", 
    dequeued, 
    `Elemen '${dequeued}' selesai dilayani dan keluar dari ujung FRONT (Indeks 0). Seluruh elemen berikutnya kini bergeser satu indeks maju ke depan.`
  );

  if (window.showAppToast) window.showAppToast(`DEQUEUE('${dequeued}') keluar dari FRONT.`, "info");

  renderLabState();
  recordLabOp("queue", "dequeue");
}

export function handleQueueFrontRearCheck() {
  const currentCount = LabEngine.queueData.length;

  if (currentCount === 0) {
    appendTerminalLog(`[CHECK] Antrean kosong (FRONT = NULL, REAR = NULL).`, "text-tertiary-fixed");
    updateRealtimeExplanation(
      "underflow", 
      "", 
      "Antrean sedang kosong (FRONT = NULL, REAR = NULL)."
    );
    return;
  }

  const frontVal = LabEngine.queueData[0];
  const rearVal = LabEngine.queueData[currentCount - 1];

  appendTerminalLog(`[CHECK] Posisi Antrean: FRONT (Indeks 0) = '${frontVal}' | REAR (Indeks ${currentCount - 1}) = '${rearVal}'.`, "text-tertiary-fixed font-bold");

  updateRealtimeExplanation(
    "queue-check", 
    frontVal, 
    rearVal
  );

  if (window.showAppToast) window.showAppToast(`FRONT: "${frontVal}" | REAR: "${rearVal}"`, "info");
  recordLabOp("queue", "check");
}

/**
 * 5. RESET DATA STRUKTUR
 */
export function handleResetStructure() {
  if (LabEngine.busy) return;
  const isStack = LabEngine.currentMode === "stack";
  if (isStack) {
    LabEngine.stackData = [];
    document.getElementById("stack-last-op").textContent = "RESET()";
    appendTerminalLog("[RESET] Wadah Stack dikosongkan total (0 elemen aktif). Memori bersih.", "text-on-primary-container");
    if (window.showAppToast) window.showAppToast("Wadah Stack berhasil di-reset.", "info");
  } else {
    LabEngine.queueData = [];
    appendTerminalLog("[RESET] Lintasan Antrean Queue dikosongkan total (0 elemen aktif).", "text-on-primary-container");
    if (window.showAppToast) window.showAppToast("Lintasan Queue berhasil di-reset.", "info");
  }

  updateRealtimeExplanation(
    "reset", 
    isStack ? "Stack (Tumpukan LIFO)" : "Queue (Antrean FIFO)", 
    "Seluruh alokasi slot memori virtual telah dibersihkan kembali ke ukuran 0/5."
  );

  renderLabState();
}

/**
 * Update Panel Penjelasan Logika Real-Time (Scaffolding Konseptual)
 * Memberikan bimbingan penjelasan konsep eksplisit bagi siswa SMA
 */
export function updateRealtimeExplanation(operation, elementName, detail = "") {
  const panel = document.getElementById("scaffolding-explanation-panel");
  const badge = document.getElementById("explanation-op-badge");
  const textEl = document.getElementById("explanation-text");
  const detailEl = document.getElementById("explanation-detail");
  const iconEl = document.getElementById("explanation-icon");

  if (!textEl || !detailEl) return;

  let mainText = "";
  let badgeText = "";
  let badgeClass = "font-label-md text-[10px] sm:text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ";
  let iconName = "info";

  switch (operation) {
    case "push":
      mainText = `Elemen [${elementName}] ditambahkan ke atas tumpukan (Stack - LIFO).`;
      badgeText = "PUSH BERHASIL";
      badgeClass += "bg-secondary-container text-on-secondary-container";
      iconName = "vertical_align_bottom";
      break;

    case "pop":
      mainText = `Elemen [${elementName}] dikeluarkan dari atas tumpukan karena menerapkan prinsip Last-In, First-Out (LIFO).`;
      badgeText = "POP SELESAI";
      badgeClass += "bg-error-container text-on-error-container";
      iconName = "vertical_align_top";
      break;

    case "peek":
      mainText = `Melihat elemen [${elementName}] di posisi puncak tanpa menghapusnya (Operasi PEEK).`;
      badgeText = "PEEK TOP ELEMEN";
      badgeClass += "bg-tertiary-fixed text-on-tertiary-fixed";
      iconName = "visibility";
      break;

    case "enqueue":
      mainText = `Elemen [${elementName}] masuk dari belakang antrean (Queue - FIFO).`;
      badgeText = "ENQUEUE REAR";
      badgeClass += "bg-secondary-container text-on-secondary-container";
      iconName = "login";
      break;

    case "dequeue":
      mainText = `Elemen [${elementName}] dikeluarkan dari depan antrean karena menerapkan prinsip First-In, First-Out (FIFO).`;
      badgeText = "DEQUEUE FRONT";
      badgeClass += "bg-error-container text-on-error-container";
      iconName = "logout";
      break;

    case "queue-check":
      mainText = `Memeriksa status antrean: FRONT = [${elementName}], REAR = [${detail}].`;
      badgeText = "INSPEKSI ANTREAN";
      badgeClass += "bg-tertiary-fixed text-on-tertiary-fixed";
      iconName = "sync_alt";
      detail = "FRONT siap diproses keluar berikutnya, sedangkan REAR menunjukkan data yang paling terakhir tiba.";
      break;

    case "overflow":
      mainText = `Peringatan [OVERFLOW]: Kapasitas memori penuh (Maksimal ${LabEngine.maxCapacity} elemen)!`;
      badgeText = "OVERFLOW DETECTED";
      badgeClass += "bg-error text-on-error";
      iconName = "warning";
      break;

    case "underflow":
      mainText = `Peringatan [UNDERFLOW]: Wadah kosong (0 elemen). Tidak ada data untuk dikeluarkan!`;
      badgeText = "UNDERFLOW DETECTED";
      badgeClass += "bg-error text-on-error";
      iconName = "block";
      break;

    case "reset":
      mainText = `Wadah ${elementName} telah dikosongkan total kembali ke kondisi awal (Size: 0/${LabEngine.maxCapacity}).`;
      badgeText = "RESET SELESAI";
      badgeClass += "bg-surface-container-high text-on-surface";
      iconName = "restart_alt";
      break;

    case "switch":
      mainText = elementName === "stack"
        ? "Beralih ke mode Stack: Prinsip LIFO (Last In, First Out) aktif dengan penunjuk TOP."
        : "Beralih ke mode Queue: Prinsip FIFO (First In, First Out) aktif dengan penunjuk FRONT & REAR.";
      badgeText = elementName === "stack" ? "MODE STACK (LIFO)" : "MODE QUEUE (FIFO)";
      badgeClass += elementName === "stack" ? "bg-primary text-on-primary" : "bg-tertiary-fixed text-on-tertiary-fixed";
      iconName = elementName === "stack" ? "layers" : "queue";
      break;

    default:
      mainText = detail;
      badgeText = "STATUS SISTEM";
      badgeClass += "bg-surface-container text-on-surface";
  }

  textEl.textContent = mainText;
  detailEl.textContent = detail;
  if (badge) {
    badge.textContent = badgeText;
    badge.className = badgeClass;
  }
  if (iconEl) {
    iconEl.textContent = iconName;
  }

  // Trigger brief highlight animation
  if (panel) {
    panel.classList.remove("explanation-highlight");
    void panel.offsetWidth; // trigger reflow
    panel.classList.add("explanation-highlight");
  }
}

/**
 * 6. RENDER STATE & MANIPULASI DOM VANILLA JS
 */
export function renderLabState() {
  const isStack = LabEngine.currentMode === "stack";
  const activeList = isStack ? LabEngine.stackData : LabEngine.queueData;
  const count = activeList.length;

  // Update Kartu Status Memori
  const statusSize = document.getElementById("status-size");
  const statusIndex = document.getElementById("status-index");
  const statusEmpty = document.getElementById("status-empty");
  const statusFull = document.getElementById("status-full");
  const statusHighlightLabel = document.getElementById("status-highlight-label");
  const statusHighlightVal = document.getElementById("status-highlight-val");
  const canvasCounter = document.getElementById("canvas-items-counter");

  if (statusSize) statusSize.textContent = `${count} / ${LabEngine.maxCapacity}`;
  if (canvasCounter) canvasCounter.textContent = `${count} Elemen Terpasang`;

  // isEmpty Status
  if (statusEmpty) {
    if (count === 0) {
      statusEmpty.textContent = "TRUE";
      statusEmpty.className = "font-label-md text-xs font-bold text-error bg-error-container px-2 py-0.5 rounded-md";
    } else {
      statusEmpty.textContent = "FALSE";
      statusEmpty.className = "font-label-md text-xs font-bold text-secondary bg-secondary-container px-2 py-0.5 rounded-md";
    }
  }

  // isFull Status
  if (statusFull) {
    if (count >= LabEngine.maxCapacity) {
      statusFull.textContent = "TRUE";
      statusFull.className = "font-label-md text-xs font-bold text-error bg-error-container px-2 py-0.5 rounded-md";
    } else {
      statusFull.textContent = "FALSE";
      statusFull.className = "font-label-md text-xs font-bold text-on-surface-variant bg-surface-variant px-2 py-0.5 rounded-md";
    }
  }

  // Indeks & Elemen Terpenting
  if (isStack) {
    if (statusIndex) statusIndex.textContent = count > 0 ? `[${count - 1}]` : "[-1]";
    if (statusHighlightLabel) statusHighlightLabel.textContent = "Elemen Teratas (TOP):";
    if (statusHighlightVal) statusHighlightVal.textContent = count > 0 ? activeList[count - 1] : "(Tumpukan Kosong)";
    renderStackDOM();
  } else {
    if (statusIndex) statusIndex.textContent = count > 0 ? `[0..${count - 1}]` : "[Kosong]";
    if (statusHighlightLabel) statusHighlightLabel.textContent = "Elemen Depan (FRONT):";
    if (statusHighlightVal) statusHighlightVal.textContent = count > 0 ? activeList[0] : "(Antrean Kosong)";
    renderQueueDOM();
  }
}

/**
 * Render DOM Stack Visualizer (Vertikal)
 */
function renderStackDOM() {
  const container = document.getElementById("stack-slots-wrapper");
  const ghostWrapper = document.getElementById("stack-ghost-wrapper");
  const pointerPill = document.getElementById("stack-pointer-pill");
  const addressTop = document.getElementById("stack-address-top");

  if (!container || !ghostWrapper) return;
  container.innerHTML = "";

  const count = LabEngine.stackData.length;

  LabEngine.stackData.forEach((val, idx) => {
    const isTop = idx === count - 1;
    const nodeEl = document.createElement("div");
    nodeEl.className = `w-full h-13 py-2 px-4 rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between transition-all duration-300 border border-outline-variant/30 ${isTop ? "ring-2 ring-secondary shadow-md" : ""}`;
    if (isTop) nodeEl.id = "stack-top-node";

    nodeEl.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="font-label-md text-xs px-2 py-0.5 rounded-md ${isTop ? "bg-secondary text-on-secondary font-bold" : "bg-surface-container text-on-surface-variant font-semibold"}">[${idx}]</span>
        <span class="font-headline-md text-sm font-bold text-primary truncate max-w-[130px] sm:max-w-[160px]">${escapeHtml(val)}</span>
      </div>
      <div class="flex items-center gap-1.5">
        ${isTop 
          ? `<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-extrabold animate-pulse">TOP NODE</span>` 
          : `<span class="font-label-md text-[10px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-mono">0x00${idx + 1}A</span>`}
      </div>
    `;
    container.appendChild(nodeEl);
  });

  // Render Ghost Slot kosong untuk slot sisa hingga max 5
  ghostWrapper.innerHTML = "";
  for (let i = count; i < LabEngine.maxCapacity; i++) {
    const ghost = document.createElement("div");
    ghost.className = "w-full h-12 rounded-xl border border-dashed border-outline-variant/60 flex items-center justify-center font-label-md text-xs text-on-surface-variant/60 select-none";
    ghost.textContent = `Slot [${i}] Kosong`;
    ghostWrapper.appendChild(ghost);
  }

  // Atur Posisi Indikator Panah TOP secara dinamis
  if (pointerPill) {
    if (count === 0) {
      pointerPill.style.opacity = "0";
      if (addressTop) addressTop.textContent = "Idx: NULL";
    } else {
      pointerPill.style.opacity = "1";
      // Offset per item (kurang lebih 56px per slot + gap)
      const bottomPos = 16 + ((count - 1) * 58);
      pointerPill.style.transitionDuration = `${LabEngine.animSpeedMs}ms`;
      pointerPill.style.bottom = `${bottomPos}px`;
      if (addressTop) addressTop.textContent = `Idx: ${count - 1}`;
    }
  }
}

/**
 * Render DOM Queue Visualizer (Horizontal)
 */
function renderQueueDOM() {
  const container = document.getElementById("queue-slots-wrapper");
  if (!container) return;
  container.innerHTML = "";

  const count = LabEngine.queueData.length;

  LabEngine.queueData.forEach((val, idx) => {
    const isFront = idx === 0;
    const isRear = idx === count - 1;

    let ringClass = "border border-outline-variant/30";
    if (isFront && isRear) {
      ringClass = "ring-2 ring-secondary shadow-md";
    } else if (isFront) {
      ringClass = "ring-2 ring-error/70 shadow-md";
    } else if (isRear) {
      ringClass = "ring-2 ring-secondary/70 shadow-md";
    }

    const nodeEl = document.createElement("div");
    nodeEl.className = `w-36 h-24 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between p-3 shrink-0 transition-all duration-300 ${ringClass}`;
    
    nodeEl.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="font-label-md text-[10px] px-1.5 py-0.5 rounded font-bold ${isFront ? 'bg-error text-on-error' : isRear ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-on-surface-variant'}">
          [${idx}] ${isFront ? 'FRONT' : isRear ? 'REAR' : ''}
        </span>
        <span class="font-label-md text-[9px] text-on-surface-variant font-mono">0x00${idx + 1}B</span>
      </div>
      <span class="font-headline-md text-xs font-bold text-primary truncate">${escapeHtml(val)}</span>
      <div class="flex items-center justify-between">
        <span class="font-label-md text-[9px] ${isFront ? 'text-error font-bold' : isRear ? 'text-secondary font-bold' : 'text-on-surface-variant font-medium'}">
          ${isFront ? 'Prioritas Keluar' : isRear ? 'Baru Masuk' : 'Dalam Antrean'}
        </span>
      </div>
    `;
    container.appendChild(nodeEl);
  });

  // Render Ghost Slot untuk sisa kapasitas hingga 5
  for (let i = count; i < LabEngine.maxCapacity; i++) {
    const ghost = document.createElement("div");
    ghost.className = "w-36 h-24 rounded-xl border border-dashed border-outline-variant/50 flex flex-col items-center justify-center p-3 opacity-40 shrink-0 select-none";
    ghost.innerHTML = `<span class="font-label-md text-xs text-on-surface-variant">[${i}] Kosong</span>`;
    container.appendChild(ghost);
  }
}

/**
 * 7. TERMINAL LOG ACTIVITY ENGINE
 */
function getTimestamp() {
  const d = new Date();
  return `[${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}]`;
}

export function appendTerminalLog(message, colorClass = "text-secondary-fixed") {
  const terminal = document.getElementById("terminal-stream");
  if (!terminal) return;

  const logRow = document.createElement("div");
  logRow.className = "flex items-start gap-2 leading-relaxed text-xs";
  logRow.innerHTML = `
    <span class="text-tertiary-fixed font-mono shrink-0 select-none">${getTimestamp()}</span>
    <span class="${colorClass}">${escapeHtml(message)}</span>
  `;

  terminal.appendChild(logRow);
  terminal.scrollTop = terminal.scrollHeight;
}

export function clearTerminalLogs() {
  const terminal = document.getElementById("terminal-stream");
  if (!terminal) return;

  terminal.innerHTML = `
    <div class="flex items-start gap-2 text-xs">
      <span class="text-tertiary-fixed font-mono">${getTimestamp()}</span>
      <span class="text-on-primary">Terminal dibersihkan. Memori siap menerima instruksi eksekusi baru.</span>
    </div>
  `;
}

/**
 * 8. UTILITIES (Acak Input & Shake Animation)
 */
export function generateRandomInput() {
  const inputEl = document.getElementById("node-input");
  if (!inputEl) return;
  const rand = LabEngine.sampleVocabulary[Math.floor(Math.random() * LabEngine.sampleVocabulary.length)];
  inputEl.value = rand;
}

function triggerWarningShake(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.classList.add("animate-pulse");
  setTimeout(() => el.classList.remove("animate-pulse"), 600);
}

// Pasang ke window scope untuk kompatibilitas inline onclick jika diperlukan
window.LabEngine = LabEngine;
window.handleStackPush = handleStackPush;
window.handleStackPop = handleStackPop;
window.handleStackPeek = handleStackPeek;
window.handleQueueEnqueue = handleQueueEnqueue;
window.handleQueueDequeue = handleQueueDequeue;
window.handleQueueFrontRearCheck = handleQueueFrontRearCheck;
window.handleResetStructure = handleResetStructure;
window.generateRandomInput = generateRandomInput;
window.clearTerminalLogs = clearTerminalLogs;
window.switchLabMode = switchLabMode;
