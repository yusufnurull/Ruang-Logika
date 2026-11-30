/**
 * RUANG LOGIKA — Modul Materi Interaktif (js/materi.js)
 * Tandai bab selesai dibaca, cek pemahaman 4 pilar Berpikir Komputasional,
 * daftar isi dengan progres & penanda bab aktif, serta pengayaan Tree & Graph.
 * Pengembang: Yusuf Nurul Huda
 */

import { computeState, markMateri, markCheck, BAB_LIST, POS_META } from "./progress.js";
import { getProgress, escapeHtml } from "./store.js";
import { formatDateTime } from "./ui.js";

const TOC_SECTIONS = ["pengantar", "stack-konsep", "queue-konsep", "komparasi", "ringkasan", "pengayaan"];

const SECTION_META = {
  bab1: { anchor: "pengantar", badge: "BAB 01 • FONDASI", title: "1. Pengantar Struktur Data & Berpikir Komputasional", desc: "Memahami struktur data linear dan 4 pilar berpikir komputasional." },
  bab2: { anchor: "stack-konsep", badge: "BAB 02 • STACK (LIFO)", title: "2. Konsep Stack (LIFO) & Operasi Pokok", desc: "Memahami prinsip Last-In First-Out, Push, Pop, Peek, dan penerapannya." },
  bab3: { anchor: "queue-konsep", badge: "BAB 03 • QUEUE (FIFO)", title: "3. Konsep Queue (FIFO) & Antrean", desc: "Memahami prinsip First-In First-Out, Enqueue, Dequeue, Front & Rear." },
  bab4: { anchor: "komparasi", badge: "BAB 04 • KOMPARASI", title: "4. Tabel Perbandingan Stack vs Queue", desc: "Perbandingan head-to-head karakteristik, akses, dan kasus penggunaan." },
  bab5: { anchor: "ringkasan", badge: "BAB 05 • PRAKTIK", title: "5. Kesimpulan & Langkah Praktik", desc: "Ringkasan materi dan panduan praktik ke Laboratorium, Tantangan, dan Kuis." },
  "materi-guru": { anchor: "materi-guru", badge: "DARI GURU", title: "Materi Tambahan dari Guru", desc: "Materi pengayaan dan catatan tambahan yang diterbitkan guru pengampu." },
  pengayaan: { anchor: "pengayaan", badge: "PENGAYAAN • MODUL 04", title: "Pengayaan: Tree & Graph", desc: "Struktur data non-linear hierarki folder (Tree) dan rute terpendek (Graph)." }
};

const POS_TO_BAB = {
  1: "bab1",
  2: "bab2",
  3: "bab2",
  4: "bab2",
  5: "bab3",
  6: "bab3",
  7: "bab4"
};

const ANCHOR_TO_BAB = {
  pengantar: "bab1",
  "bk-pilar": "bab1",
  "stack-konsep": "bab2",
  "stack-operasi": "bab2",
  "stack-analogi": "bab2",
  "queue-konsep": "bab3",
  "queue-operasi": "bab3",
  "queue-analogi": "bab3",
  komparasi: "bab4",
  ringkasan: "bab5",
  "materi-guru": "materi-guru",
  pengayaan: "pengayaan"
};

let activeSectionKey = "bab1";
let activePosId = null;

function orderedSections() {
  const guruSec = document.getElementById("materi-guru");
  const hasGuru = guruSec && guruSec.dataset.hasGuruMateri === "1";
  return hasGuru
    ? ["bab1", "bab2", "bab3", "bab4", "bab5", "materi-guru", "pengayaan"]
    : ["bab1", "bab2", "bab3", "bab4", "bab5", "pengayaan"];
}

function resolveInitialContext() {
  const params = new URLSearchParams(window.location.search);
  const posParam = params.get("pos");
  const babParam = params.get("bab");
  const hash = (window.location.hash || "").replace(/^#/, "");

  let posId = posParam && POS_TO_BAB[posParam] ? Number(posParam) : null;
  let sectionKey = null;

  if (babParam && SECTION_META[babParam]) {
    sectionKey = babParam;
  } else if (posId) {
    sectionKey = POS_TO_BAB[posId];
  } else if (hash && ANCHOR_TO_BAB[hash]) {
    sectionKey = ANCHOR_TO_BAB[hash];
  } else {
    const state = computeState();
    const active = state.active;
    if (active && POS_TO_BAB[active.id]) {
      posId = active.id;
      sectionKey = POS_TO_BAB[active.id];
    } else {
      sectionKey = "bab1";
    }
  }

  return { sectionKey, posId, scrollTargetId: hash || null };
}

function applyMateriFilter(sectionKey, { posId = null, scrollTargetId = null, updateUrl = false } = {}) {
  if (!SECTION_META[sectionKey]) sectionKey = "bab1";
  activeSectionKey = sectionKey;
  activePosId = posId;

  const sections = document.querySelectorAll("[data-bab-section]");
  sections.forEach(sec => {
    const key = sec.dataset.babSection;
    const isTarget = key === sectionKey;
    if (key === "materi-guru" && sec.dataset.hasGuruMateri !== "1") {
      sec.classList.add("hidden");
      sec.classList.remove("flex");
      return;
    }
    sec.classList.toggle("hidden", !isTarget);
    sec.classList.toggle("flex", isTarget);
  });

  // Update Context Banner
  const meta = SECTION_META[sectionKey];
  const badgeEl = document.getElementById("materi-context-badge");
  const titleEl = document.getElementById("materi-context-title");
  const descEl = document.getElementById("materi-context-desc");
  if (badgeEl) {
    badgeEl.textContent = posId && POS_META[posId]
      ? `${POS_META[posId].badge.split("•")[0].trim()} • ${meta.badge.split("•")[0].trim()}`
      : meta.badge;
  }
  if (titleEl) titleEl.textContent = meta.title;
  if (descEl) {
    descEl.textContent = posId && POS_META[posId]
      ? `Fokus Pos 0${posId}: ${POS_META[posId].title} — ${meta.desc}`
      : meta.desc;
  }

  // Highlight active TOC item
  const root = tocRoot();
  if (root) {
    root.querySelectorAll("nav a[href^='#']").forEach(a => {
      const target = a.getAttribute("href").replace(/^#/, "");
      const mapsTo = ANCHOR_TO_BAB[target];
      const isMainAnchor = SECTION_META[sectionKey] && SECTION_META[sectionKey].anchor === target;
      const isActive = mapsTo === sectionKey && (isMainAnchor || target === scrollTargetId);
      a.classList.toggle("bg-surface-container-high", isActive);
      a.classList.toggle("text-secondary", isActive);
      a.classList.toggle("font-bold", isActive);
    });
  }

  // Update Prev / Next Pager
  const order = orderedSections();
  const idx = order.indexOf(sectionKey);
  const prevBtn = document.getElementById("btn-materi-prev");
  const nextBtn = document.getElementById("btn-materi-next");
  const prevLabel = document.getElementById("materi-prev-label");
  const nextLabel = document.getElementById("materi-next-label");
  if (prevBtn) {
    const hasPrev = idx > 0;
    prevBtn.disabled = !hasPrev;
    prevBtn.classList.toggle("opacity-40", !hasPrev);
    prevBtn.classList.toggle("cursor-not-allowed", !hasPrev);
    if (prevLabel) prevLabel.textContent = hasPrev ? `Sebelumnya: ${SECTION_META[order[idx - 1]].title.split(" ")[0]} ${SECTION_META[order[idx - 1]].badge.split("•")[0].trim()}` : "Awal Modul";
    prevBtn.onclick = () => { if (hasPrev) applyMateriFilter(order[idx - 1], { updateUrl: true }); };
  }
  if (nextBtn) {
    const hasNext = idx >= 0 && idx < order.length - 1;
    nextBtn.disabled = !hasNext;
    nextBtn.classList.toggle("opacity-40", !hasNext);
    nextBtn.classList.toggle("cursor-not-allowed", !hasNext);
    if (nextLabel) nextLabel.textContent = hasNext ? `Lanjut: ${SECTION_META[order[idx + 1]].badge.split("•")[0].trim()}` : "Akhir Modul";
    nextBtn.onclick = () => { if (hasNext) applyMateriFilter(order[idx + 1], { updateUrl: true }); };
  }

  if (updateUrl && history.replaceState) {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("bab", sectionKey);
    if (posId) nextUrl.searchParams.set("pos", String(posId));
    else nextUrl.searchParams.delete("pos");
    nextUrl.hash = scrollTargetId ? `#${scrollTargetId}` : `#${meta.anchor}`;
    history.replaceState(null, "", nextUrl.toString());
  }

  if (scrollTargetId) {
    const el = document.getElementById(scrollTargetId);
    if (el) {
      requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function initTocFilterNavigation() {
  const root = tocRoot();
  if (!root) return;
  root.querySelectorAll("nav a[href^='#']").forEach(a => {
    a.addEventListener("click", (e) => {
      const target = a.getAttribute("href").replace(/^#/, "");
      const sectionKey = ANCHOR_TO_BAB[target];
      if (!sectionKey) return;
      e.preventDefault();
      applyMateriFilter(sectionKey, {
        scrollTargetId: target !== SECTION_META[sectionKey].anchor ? target : null,
        updateUrl: true
      });
    });
  });
}

// ==========================================================================
// 1. TANDAI BAB SELESAI DIBACA
// ==========================================================================
function renderBabButtons() {
  const p = getProgress();
  document.querySelectorAll("[data-mark-bab]").forEach(btn => {
    const bab = btn.dataset.markBab;
    const dark = btn.dataset.dark === "1";
    const doneAt = p.materi[bab];
    const status = document.querySelector(`[data-bab-status="${bab}"]`);
    if (doneAt) {
      btn.className = dark
        ? "px-4 py-2 rounded-lg bg-white/10 text-white border border-white/20 font-headline-md text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white/20"
        : "px-4 py-2 rounded-lg bg-secondary-container text-on-secondary-container border border-secondary/30 font-headline-md text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-95";
      btn.innerHTML = `<span class="material-symbols-outlined text-base" style="font-variation-settings: 'FILL' 1;">check_circle</span><span>Sudah Dibaca</span>`;
      btn.title = "Klik untuk membatalkan tanda selesai";
      if (status) {
        status.innerHTML = `<span class="material-symbols-outlined text-sm ${dark ? "text-tertiary-fixed-dim" : "text-secondary"}">verified</span><span>Bab ini tercatat selesai dibaca pada ${escapeHtml(formatDateTime(doneAt))}.</span>`;
      }
    } else {
      btn.className = dark
        ? "px-4 py-2 rounded-lg bg-tertiary-fixed-dim text-on-tertiary-fixed font-headline-md text-xs font-bold shadow-sm hover:brightness-105 transition flex items-center justify-center gap-1.5 cursor-pointer"
        : "px-4 py-2 rounded-lg bg-secondary text-on-secondary font-headline-md text-xs font-bold shadow-sm hover:bg-secondary/90 transition flex items-center justify-center gap-1.5 cursor-pointer";
      btn.innerHTML = `<span class="material-symbols-outlined text-base">task_alt</span><span>Tandai Selesai Dibaca</span>`;
      btn.title = "";
      if (status) {
        status.innerHTML = `<span class="material-symbols-outlined text-sm ${dark ? "text-tertiary-fixed-dim" : "text-secondary"}">menu_book</span><span>Sudah selesai membaca bab ini? Tandai agar progresmu tercatat.</span>`;
      }
    }
  });
}

function initBabButtons() {
  document.querySelectorAll("[data-mark-bab]").forEach(btn => {
    btn.addEventListener("click", () => {
      const bab = btn.dataset.markBab;
      const already = Boolean(getProgress().materi[bab]);
      if (already) {
        markMateri(bab, false);
        if (window.showAppToast) window.showAppToast("Tanda selesai dibatalkan. Bab dapat ditandai ulang kapan saja.", "info");
      } else {
        const xp = markMateri(bab, true);
        const label = (BAB_LIST.find(b => b.id === bab) || {}).label || bab;
        if (window.showAppToast) window.showAppToast(`Bab "${label}" selesai dibaca${xp ? ` • +${xp} XP` : ""}`, "success", "menu_book");
      }
    });
  });
}

// ==========================================================================
// 2. CEK PEMAHAMAN (PILAR BK & PENGAYAAN TREE)
// ==========================================================================
function setOptionStyle(btn, mode) {
  const base = "check-option text-left px-3 py-2 rounded-lg border text-[11px] sm:text-xs transition cursor-pointer";
  if (mode === "correct") {
    btn.className = `${base} border-secondary bg-secondary-container/30 ring-1 ring-secondary text-primary font-bold`;
  } else if (mode === "wrong") {
    btn.className = `${base} border-error/60 bg-error-container/40 text-error`;
  } else {
    btn.className = btn.dataset.idleClass || `${base} border-outline-variant/40 bg-surface-container-lowest hover:border-secondary/60 hover:bg-surface-container text-on-surface`;
  }
}

function showFeedback(card, ok, text) {
  const fb = card.querySelector("[data-check-feedback]");
  if (!fb) return;
  fb.className = `font-label-md text-[11px] px-2.5 py-1.5 rounded-lg leading-snug ${ok ? "bg-secondary-container/40 text-on-secondary-container" : "bg-error-container/50 text-error"}`;
  fb.textContent = text;
}

function renderCheckCard(card, solved) {
  const badge = card.querySelector("[data-check-badge]");
  if (solved) {
    card.querySelectorAll("[data-option]").forEach(btn => {
      setOptionStyle(btn, btn.dataset.option === card.dataset.correct ? "correct" : "idle");
    });
    showFeedback(card, true, `Tepat! ${card.dataset.why}`);
    if (badge) {
      badge.className = "font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-bold shrink-0";
      badge.textContent = "DIKUASAI ✓";
    }
  } else if (badge) {
    badge.className = "font-label-md text-[10px] px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-bold shrink-0";
    badge.textContent = "BELUM DICEK";
  }
}

function isPengayaanLocked() {
  return computeState().modules[3].locked;
}

function initChecks() {
  const p = getProgress();
  document.querySelectorAll("[data-check-card]").forEach(card => {
    const id = card.dataset.checkCard;
    card.querySelectorAll("[data-option]").forEach(btn => { btn.dataset.idleClass = btn.className; });
    renderCheckCard(card, Boolean(p.checks[id]));
    card.querySelectorAll("[data-option]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (id === "tree" && isPengayaanLocked()) return;
        const solved = Boolean(getProgress().checks[id]);
        const correct = btn.dataset.option === card.dataset.correct;
        if (correct) {
          renderCheckCard(card, true);
          if (!solved) {
            const xp = markCheck(id);
            if (window.showAppToast) window.showAppToast(`Jawaban tepat! Pemahamanmu tercatat${xp ? ` • +${xp} XP` : ""}`, "success", "psychology");
          }
        } else {
          card.querySelectorAll("[data-option]").forEach(b => {
            if (b === btn) setOptionStyle(b, "wrong");
            else if (!(solved && b.dataset.option === card.dataset.correct)) setOptionStyle(b, "idle");
          });
          showFeedback(card, false, `Belum tepat. Petunjuk: ${card.dataset.hint}`);
        }
      });
    });
  });
}

function renderPilarProgress() {
  const p = getProgress();
  const count = ["ct1", "ct2", "ct3", "ct4"].filter(c => p.checks[c]).length;
  const el = document.getElementById("bk-pilar-progress");
  if (el) {
    el.textContent = `${count}/4 Pilar Dikuasai`;
    el.className = `font-label-md text-[10px] px-2.5 py-0.5 rounded-full font-bold ${count === 4 ? "bg-secondary text-on-secondary" : "bg-secondary-container text-on-secondary-container"}`;
  }
}

// ==========================================================================
// 3. DAFTAR ISI: PROGRES, CENTANG BAB, DAN PENANDA BAB AKTIF
// ==========================================================================
function tocRoot() {
  const el = document.getElementById("materi-toc-progress-text");
  return el ? el.closest(".bg-surface-container-lowest") : null;
}

function renderToc() {
  const p = getProgress();
  const root = tocRoot();
  const done = BAB_LIST.filter(b => p.materi[b.id]).length;
  const text = document.getElementById("materi-toc-progress-text");
  const bar = document.getElementById("materi-toc-progress-bar");
  if (text) text.textContent = `${done}/${BAB_LIST.length} Bab`;
  if (bar) bar.style.width = `${Math.round((done / BAB_LIST.length) * 100)}%`;
  if (!root) return;

  BAB_LIST.forEach(b => {
    const link = root.querySelector(`a[href="#${b.anchor}"]`);
    if (!link) return;
    let icon = link.querySelector("[data-toc-check]");
    if (p.materi[b.id]) {
      if (!icon) {
        icon = document.createElement("span");
        icon.setAttribute("data-toc-check", "");
        icon.className = "material-symbols-outlined text-sm text-secondary ml-auto";
        icon.style.fontVariationSettings = "'FILL' 1";
        icon.textContent = "check_circle";
        link.appendChild(icon);
      }
    } else if (icon) {
      icon.remove();
    }
  });

  const pLink = root.querySelector('a[href="#pengayaan"]');
  if (pLink) {
    let icon = pLink.querySelector("[data-toc-lock]");
    const locked = isPengayaanLocked();
    if (!icon) {
      icon = document.createElement("span");
      icon.setAttribute("data-toc-lock", "");
      icon.className = "material-symbols-outlined text-sm ml-auto";
      pLink.appendChild(icon);
    }
    const doneAll = computeState().modules[3].complete;
    icon.textContent = locked ? "lock" : (doneAll ? "check_circle" : "lock_open");
    icon.className = `material-symbols-outlined text-sm ml-auto ${locked ? "text-outline" : "text-secondary"}`;
  }
}

function initScrollSpy() {
  const root = tocRoot();
  if (!root || !("IntersectionObserver" in window)) return;
  const links = {};
  TOC_SECTIONS.forEach(id => {
    const a = root.querySelector(`a[href="#${id}"]`);
    if (a) links[id] = a;
  });
  const setActive = id => {
    Object.entries(links).forEach(([key, a]) => {
      a.classList.toggle("bg-surface-container-high", key === id);
      a.classList.toggle("text-secondary", key === id);
    });
  };
  const visible = new Map();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    const best = [...visible.entries()].filter(([, r]) => r > 0).sort((a, b) => b[1] - a[1])[0];
    if (best) setActive(best[0]);
  }, { rootMargin: "-80px 0px -45% 0px", threshold: [0, 0.15, 0.4, 0.75] });
  TOC_SECTIONS.forEach(id => {
    const sec = document.getElementById(id);
    if (sec) observer.observe(sec);
  });
}

// ==========================================================================
// 4. PENGAYAAN: KUNCI MODUL 04 + SIMULASI GRAF RUTE TERPENDEK
// ==========================================================================
const G_NODES = {
  A: { x: 50, y: 135, label: "Sekolah", ly: 36 },
  B: { x: 185, y: 58, label: "Pasar", ly: -28 },
  C: { x: 165, y: 210, label: "Masjid", ly: 38 },
  D: { x: 295, y: 145, label: "Taman", ly: 36 },
  E: { x: 375, y: 62, label: "Kantor Pos", ly: -28 }
};
const G_EDGES = [["A", "B", 5], ["A", "C", 2], ["C", "B", 1], ["B", "D", 3], ["C", "D", 7], ["B", "E", 6], ["D", "E", 2]];
let route = ["A"];

function weight(a, b) {
  const e = G_EDGES.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return e ? e[2] : null;
}

function shortestDistance(start, goal) {
  const dist = {};
  const done = new Set();
  Object.keys(G_NODES).forEach(k => { dist[k] = Infinity; });
  dist[start] = 0;
  while (done.size < Object.keys(G_NODES).length) {
    const u = Object.keys(dist).filter(k => !done.has(k)).sort((a, b) => dist[a] - dist[b])[0];
    done.add(u);
    G_EDGES.forEach(([x, y, w]) => {
      const v = x === u ? y : (y === u ? x : null);
      if (v && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    });
  }
  return dist[goal];
}
const SHORTEST = shortestDistance("A", "E");

function routeTotal() {
  let t = 0;
  for (let i = 1; i < route.length; i++) t += weight(route[i - 1], route[i]);
  return t;
}

function onRoute(a, b) {
  for (let i = 1; i < route.length; i++) {
    if ((route[i - 1] === a && route[i] === b) || (route[i - 1] === b && route[i] === a)) return true;
  }
  return false;
}

function renderGraph() {
  const svg = document.getElementById("graph-route-svg");
  if (!svg) return;
  const last = route[route.length - 1];
  const finished = last === "E";
  let html = "";
  G_EDGES.forEach(([a, b, w]) => {
    const A = G_NODES[a], B = G_NODES[b];
    const active = onRoute(a, b);
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    html += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${active ? "#006a61" : "#c3c6ce"}" stroke-width="${active ? 5 : 2.5}" stroke-linecap="round"/>`;
    html += `<rect x="${mx - 17}" y="${my - 10}" width="34" height="20" rx="6" fill="${active ? "#82f6e7" : "#ffffff"}" stroke="${active ? "#006a61" : "#c3c6ce"}"/>`;
    html += `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#17324d">${w} km</text>`;
  });
  Object.entries(G_NODES).forEach(([id, n]) => {
    const inRoute = route.includes(id);
    const isLast = id === last;
    const clickable = !finished && (weight(last, id) !== null && !route.includes(id) || (isLast && route.length > 1));
    const fill = id === "E" ? "#f8bd45" : (inRoute ? "#006a61" : "#17324d");
    html += `<g data-node="${id}" style="cursor:${clickable ? "pointer" : "default"}">
      ${isLast ? `<circle cx="${n.x}" cy="${n.y}" r="25" fill="none" stroke="#22A699" stroke-width="3" stroke-dasharray="4 3"/>` : ""}
      ${clickable && !isLast ? `<circle cx="${n.x}" cy="${n.y}" r="24" fill="#82f6e7" opacity="0.35"/>` : ""}
      <circle cx="${n.x}" cy="${n.y}" r="18" fill="${fill}" stroke="#ffffff" stroke-width="3"/>
      <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800" fill="${id === "E" ? "#271900" : "#ffffff"}">${id}</text>
      <text x="${n.x}" y="${n.y + n.ly}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#17324d">${n.label}</text>
    </g>`;
  });
  svg.innerHTML = html;
  svg.querySelectorAll("[data-node]").forEach(g => g.addEventListener("click", () => onNodeClick(g.dataset.node)));

  const text = document.getElementById("graph-route-text");
  const total = document.getElementById("graph-route-total");
  if (text) text.textContent = route.map(id => G_NODES[id].label).join(" → ");
  if (total) total.textContent = `${routeTotal()} km`;

  const solved = Boolean(getProgress().checks.graph);
  const badge = document.getElementById("graph-check-badge");
  if (badge) {
    badge.className = `font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold ${solved ? "bg-secondary text-on-secondary" : "bg-surface-container text-on-surface-variant"}`;
    badge.textContent = solved ? "DIKUASAI ✓" : "BELUM SELESAI";
  }
}

function graphFeedback(ok, msg) {
  const fb = document.getElementById("graph-feedback");
  if (!fb) return;
  fb.className = `font-label-md text-[11px] px-2.5 py-1.5 rounded-lg leading-snug ${ok ? "bg-secondary-container/40 text-on-secondary-container" : "bg-tertiary-fixed/50 text-on-tertiary-fixed"}`;
  fb.textContent = msg;
}

function onNodeClick(id) {
  if (isPengayaanLocked()) return;
  const last = route[route.length - 1];
  if (last === "E") return;
  if (id === last && route.length > 1) {
    route.pop();
    renderGraph();
    return;
  }
  if (route.includes(id) || weight(last, id) === null) {
    graphFeedback(false, `${G_NODES[id].label} tidak terhubung langsung dengan ${G_NODES[last].label}, atau sudah dilewati. Pilih simpul yang tersambung garis.`);
    return;
  }
  route.push(id);
  if (id === "E") {
    const total = routeTotal();
    if (total === SHORTEST) {
      graphFeedback(true, `Hebat! Rute ${total} km adalah rute terpendek. Aplikasi peta digital memakai algoritma serupa (Dijkstra) untuk mencari jalur tercepat.`);
      if (!getProgress().checks.graph) {
        const xp = markCheck("graph");
        if (window.showAppToast) window.showAppToast(`Rute terpendek ditemukan${xp ? ` • +${xp} XP` : ""}`, "success", "local_shipping");
      }
    } else {
      graphFeedback(false, `Paket sampai di Kantor Pos dengan total ${total} km, tetapi masih ada rute yang lebih pendek. Klik "Ulangi Rute" dan coba lagi!`);
    }
  } else {
    const fb = document.getElementById("graph-feedback");
    if (fb) fb.classList.add("hidden");
  }
  renderGraph();
}

function initGraph() {
  const reset = document.getElementById("btn-graph-reset");
  if (reset) {
    reset.addEventListener("click", () => {
      route = ["A"];
      const fb = document.getElementById("graph-feedback");
      if (fb) fb.classList.add("hidden");
      renderGraph();
    });
  }
  renderGraph();
}

function renderPengayaanLock() {
  const state = computeState();
  const m4 = state.modules[3];
  const lock = document.getElementById("pengayaan-lock");
  const content = document.getElementById("pengayaan-content");
  const lockText = document.getElementById("pengayaan-lock-text");
  const prog = document.getElementById("pengayaan-progress");
  if (prog) {
    prog.textContent = `${m4.done}/${m4.total} Topik`;
    prog.className = `font-label-md text-[10px] px-2.5 py-0.5 rounded-full font-bold ${m4.complete ? "bg-secondary text-on-secondary" : "bg-surface-container text-on-surface-variant"}`;
  }
  if (lock) lock.classList.toggle("hidden", !m4.locked);
  if (content) {
    ["opacity-40", "pointer-events-none", "select-none", "blur-[1px]"].forEach(c => content.classList.toggle(c, m4.locked));
    content.setAttribute("aria-hidden", m4.locked ? "true" : "false");
  }
  if (lockText && m4.locked) {
    const m2 = state.modules[1], m3 = state.modules[2];
    lockText.textContent = `Selesaikan Modul 2 – Stack (${m2.done}/${m2.total} topik) dan Modul 3 – Queue (${m3.done}/${m3.total} topik) untuk membuka materi Tree & Graph.`;
  }
}

// ==========================================================================
// 5. INISIALISASI
// ==========================================================================
function renderAll() {
  renderBabButtons();
  renderPilarProgress();
  renderToc();
  renderPengayaanLock();
  renderGraph();
}

initBabButtons();
initChecks();
initGraph();
renderAll();
initTocFilterNavigation();
const initialContext = resolveInitialContext();
applyMateriFilter(initialContext.sectionKey, initialContext);
window.addEventListener("rl:materi-guru-ready", () => {
  applyMateriFilter(activeSectionKey, { posId: activePosId });
});
window.addEventListener("hashchange", () => {
  const ctx = resolveInitialContext();
  applyMateriFilter(ctx.sectionKey, ctx);
});
window.addEventListener("rl:progress", renderAll);
