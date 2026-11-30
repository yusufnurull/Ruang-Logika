import{N as e}from"./auth-ChFcka-r.js";import{a as t,g as n,o as r}from"./main-C4rMu_Zx.js";var i=`all`,a=null,o={fondasi:{icon:`psychology`,text:`Materi Fondasi`},stack:{icon:`layers`,text:`Laboratorium Terbuka`},queue:{icon:`queue`,text:`Simulasi Antrean`},evaluasi:{icon:`flag`,text:`Evaluasi Akhir`}};function s(e){return e.badge.split(`•`)[0].trim()}function c(e,t){return`Buka setelah ${e.prereq.map(e=>s(t.pos[e-1]).replace(`POS `,`Pos `)).join(` & `)} tuntas`}function l(t,n){let r=`data-pos-id="${t.id}" data-category="${t.category}"`,i=e(t.title),o=e(t.desc),s=e(t.badge).toUpperCase(),l=a===t.id?` outline outline-2 outline-offset-2 outline-secondary/50`:``;return t.status===`selesai`?`
      <div ${r} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-secondary transition-all cursor-pointer group${l}">
        <div class="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0 shadow-sm font-bold mt-1 group-hover:scale-105 transition-transform">
          <span class="material-symbols-outlined text-xl">check</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">${s}</span>
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold">SELESAI • ${t.id===7&&n.quiz.finalScore!==null?`Nilai ${n.quiz.finalScore}`:`${t.done}/${t.total}`}</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors">${i}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${o}</p>
          <div class="flex items-center gap-4 mt-2.5 text-xs font-label-md text-on-surface-variant flex-wrap">
            <span class="flex items-center gap-1 text-secondary font-semibold">
              <span class="material-symbols-outlined text-sm">military_tech</span> Lencana: ${e(t.lencana)}
            </span>
            <span class="text-secondary font-semibold">✨ ${t.xpReward} XP Diperoleh</span>
          </div>
        </div>
      </div>`:t.status===`aktif`?`
      <div ${r} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-lowest border-2 border-secondary shadow-md hover:shadow-lg transition-all cursor-pointer group ring-4 ring-secondary/15${l}">
        <div class="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0 shadow-md font-bold mt-1 group-hover:scale-105 transition-transform">
          <span class="material-symbols-outlined text-xl" style="font-variation-settings: 'FILL' 1;">play_arrow</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-secondary uppercase font-bold tracking-wider">${s}</span>
            <span class="font-label-md text-[10px] px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold">SEDANG DIPELAJARI • ${t.percent}%</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors flex items-center gap-1.5">
            ${i}
            <span class="material-symbols-outlined text-secondary text-base">play_circle</span>
          </h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${o}</p>
          <div class="w-full bg-surface-container h-1.5 rounded-full overflow-hidden mt-3">
            <div class="h-full bg-secondary rounded-full transition-all duration-500" style="width: ${t.percent}%;"></div>
          </div>
          <div class="flex items-center justify-between text-xs font-label-md text-on-surface-variant mt-1">
            <span>Progres Pos</span>
            <span class="font-bold text-secondary">${t.done} dari ${t.total} Langkah</span>
          </div>
        </div>
      </div>`:t.status===`tersedia`?`
      <div ${r} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-secondary transition-all cursor-pointer group${l}">
        <div class="w-10 h-10 rounded-full bg-surface-container text-secondary flex items-center justify-center shrink-0 shadow-sm font-bold mt-1 border border-secondary/30">
          <span class="material-symbols-outlined text-xl">${t.icon}</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-secondary uppercase font-bold tracking-wider">${s}</span>
            <span class="font-label-md text-[10px] px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold">SIAP DIAKSES${t.done?` • ${t.done}/${t.total}`:``}</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors">${i}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${o}</p>
          <div class="flex items-center gap-4 mt-2.5 text-xs font-label-md text-on-surface-variant">
            <span class="text-tertiary-container font-semibold">🎁 Hadiah: ${t.xpReward} XP</span>
            <span>${e(t.time)}</span>
          </div>
        </div>
      </div>`:`
    <div ${r} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/30 opacity-80 cursor-pointer group${l}">
      <div class="w-10 h-10 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0 font-bold mt-1">
        <span class="material-symbols-outlined text-xl">${t.id===7?`flag`:`lock`}</span>
      </div>
      <div class="flex flex-col flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="font-label-md text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">${s}</span>
          <span class="font-label-md text-[10px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">${t.done?`TERKUNCI • ${t.done}/${t.total}`:`TERKUNCI`}</span>
        </div>
        <h3 class="font-headline-md text-base font-bold text-on-surface mt-0.5">${i}</h3>
        <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${o}</p>
        <span class="font-label-md text-[11px] text-outline mt-2 flex items-center gap-1">
          <span class="material-symbols-outlined text-xs">lock</span> ${e(c(t,n))}
        </span>
      </div>
    </div>`}function u(t){let n=t.overall,r=document.getElementById(`peta-donut-path`);r&&r.setAttribute(`stroke-dasharray`,`${n}, 100`);let i=document.getElementById(`peta-donut-text`);i&&(i.textContent=`${n}%`);let a=document.getElementById(`peta-level-title`);a&&(a.innerHTML=`Level ${t.level.level}: ${e(t.level.title)} <span class="material-symbols-outlined text-xs text-tertiary-fixed-dim" style="font-variation-settings: 'FILL' 1;">stars</span>`);let o=document.getElementById(`peta-pos-count`);o&&(o.textContent=`${t.posDone} dari 7 Pos Telah Dikuasai`);let s=document.getElementById(`peta-xp`);s&&(s.textContent=`${t.xp} XP`);let c=document.getElementById(`peta-badges`);c&&(c.textContent=`${t.badges.length} Lencana`)}function d(e){let t=document.getElementById(`nodes-journey-container`);t&&(t.innerHTML=`<div class="absolute left-7 sm:left-10 top-6 bottom-6 w-0.5 bg-gradient-to-b from-secondary via-secondary to-outline-variant/40 -z-0"></div>`+e.pos.map(t=>l(t,e)).join(``),t.querySelectorAll(`[data-pos-id]`).forEach(e=>{e.addEventListener(`click`,()=>m(Number(e.dataset.posId),!0))}),f())}function f(){let e={all:null,stack:[`stack`],queue:[`queue`],evaluasi:[`evaluasi`]}[i]||null,t=0;return document.querySelectorAll(`#nodes-journey-container [data-pos-id]`).forEach(n=>{let r=!e||e.includes(n.dataset.category);n.classList.toggle(`hidden`,!r),r&&t++}),t}function p(e){let t=r(e),n=document.getElementById(`station-bookmark-icon`),i=document.getElementById(`station-bookmark-text`),a=document.getElementById(`station-bookmark-btn`);n&&(n.textContent=t?`bookmark_added`:`bookmark_add`),i&&(i.textContent=t?`Tersimpan di Buku Catatan (klik untuk hapus)`:`Simpan ke Buku Catatan`),a&&(a.classList.toggle(`text-secondary`,t),a.classList.toggle(`border-secondary/50`,t),a.classList.toggle(`text-on-surface-variant`,!t))}function m(n,r=!1){let i=t(),c=i.pos.find(e=>e.id===Number(n));if(!c)return;a=c.id;let l={selesai:`SELESAI`,aktif:`SEDANG BERJALAN`,tersedia:`SIAP DIAKSES`,terkunci:`TERKUNCI`}[c.status];document.getElementById(`station-badge`).textContent=`${s(c)} • ${l}`,document.getElementById(`station-code`).textContent=c.code,document.getElementById(`station-title`).textContent=c.title,document.getElementById(`station-desc`).textContent=c.detail,document.getElementById(`station-time`).textContent=c.time,document.getElementById(`station-xp`).textContent=c.status===`selesai`?`✅ +${c.xpReward} XP Diraih`:`⚡ +${c.xpReward} XP`;let u=document.getElementById(`station-img-badge`);if(u){let t=o[c.category]||o.stack;u.innerHTML=`<span class="material-symbols-outlined text-sm text-secondary">${t.icon}</span> ${e(c.status===`terkunci`?`Pos Terkunci`:t.text)}`}let d=document.getElementById(`station-cta-link`),f=document.getElementById(`station-cta-text`);if(c.status===`terkunci`){let e=c.prereq.map(e=>i.pos[e-1]).find(e=>!e.complete)||i.pos[c.prereq[0]-1];d.href=e.link,f.textContent=`Selesaikan ${s(e).replace(`POS `,`Pos `)} Dulu`}else if(c.status===`selesai`)d.href=c.link,f.textContent=c.id===7?`Ulangi Kuis Komprehensif`:`Tinjau Ulang: ${c.linkText}`;else{let e=c.items.find(e=>!e.done);d.href=c.link,f.textContent=e&&c.done>0?`${c.linkText} (lanjut)`:c.linkText}let m=document.getElementById(`station-outcomes`);m.innerHTML=c.outcomes.map(t=>`
    <li class="flex items-start gap-2">
      <span class="material-symbols-outlined text-secondary text-sm mt-0.5">check_circle</span>
      <span>${e(t)}</span>
    </li>
  `).join(``);let h=document.getElementById(`station-steps`);h&&(h.innerHTML=c.items.map(t=>`
      <li class="flex items-start gap-2 ${t.done?`text-primary font-semibold`:``}">
        <span class="material-symbols-outlined text-sm mt-0.5 ${t.done?`text-secondary`:`text-outline`}" ${t.done?`style="font-variation-settings: 'FILL' 1;"`:``}>${t.done?`task_alt`:`radio_button_unchecked`}</span>
        <span>${e(t.label)}</span>
      </li>
    `).join(``));let g=document.getElementById(`station-steps-count`);if(g&&(g.textContent=`${c.done}/${c.total}`),p(c.id),document.querySelectorAll(`#nodes-journey-container [data-pos-id]`).forEach(e=>{let t=Number(e.dataset.posId)===c.id;e.classList.toggle(`outline`,t),e.classList.toggle(`outline-2`,t),e.classList.toggle(`outline-offset-2`,t),e.classList.toggle(`outline-secondary/50`,t)}),r){if(window.innerWidth<1024){let e=document.getElementById(`station-detail-dock`);e&&e.scrollIntoView({behavior:`smooth`,block:`start`})}history.replaceState&&history.replaceState(null,``,`#pos-${c.id}`)}}function h(){if(!a)return;let e=n(a);p(a);let r=t().pos.find(e=>e.id===a);window.showAppToast&&window.showAppToast(e?`"${r.title}" disimpan ke Buku Catatan (lihat di Dashboard Siswa).`:`"${r.title}" dihapus dari Buku Catatan.`,e?`success`:`info`,e?`bookmark_added`:`bookmark_remove`)}function g(){document.querySelectorAll(`.filter-map-btn`).forEach(e=>{e.addEventListener(`click`,()=>{document.querySelectorAll(`.filter-map-btn`).forEach(e=>{e.className=`filter-map-btn px-4 py-2 rounded-lg font-headline-md text-xs font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high transition`}),e.className=`filter-map-btn px-4 py-2 rounded-lg font-headline-md text-xs font-bold bg-primary text-on-primary shadow-xs transition`,i=e.dataset.filter||`all`;let t=f();window.showAppToast&&window.showAppToast(`Filter diterapkan: ${e.textContent.trim()} • ${t} pos ditampilkan`,`info`)})})}function _(){let e=t();return u(e),d(e),e}function v(){let e=_();g();let t=(window.location.hash||``).match(/^#pos-(\d)$/);m(t?Number(t[1]):e.active?e.active.id:7),window.addEventListener(`rl:progress`,()=>{_(),a&&m(a)})}window.selectNode=e=>m(e,!0),window.handleBookmarkStation=h,v();