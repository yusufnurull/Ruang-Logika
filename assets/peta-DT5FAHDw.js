import{N as e}from"./auth-Cab5Tlp2.js";import{o as t}from"./main-JnymDMLg.js";var n=`all`,r=null;function i(e){return e.badge.split(`•`)[0].trim()}function a(e,t){return`Buka setelah ${e.prereq.map(e=>i(t.pos[e-1]).replace(`POS `,`Pos `)).join(` & `)} tuntas`}function o(e){return`<span class="mt-3 inline-flex items-center gap-1 self-start font-headline-md text-xs font-bold text-secondary group-hover:gap-2 transition-all">${e.status===`selesai`?`Ulas lagi`:e.status===`aktif`&&e.done?`Lanjutkan`:`Mulai belajar`}<span class="material-symbols-outlined text-base">arrow_forward</span></span>`}function s(t,n){let i=`data-pos-id="${t.id}" data-category="${t.category}"`,s=e(t.title),c=e(t.desc),l=e(t.badge).toUpperCase(),u=r===t.id?` outline outline-2 outline-offset-2 outline-secondary/50`:``;return t.status===`selesai`?`
      <div ${i} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-secondary transition-all cursor-pointer group${u}">
        <div class="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center shrink-0 shadow-sm font-bold mt-1 group-hover:scale-105 transition-transform">
          <span class="material-symbols-outlined text-xl">check</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">${l}</span>
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold">SELESAI • ${t.id===7&&n.quiz.finalScore!==null?`Nilai ${n.quiz.finalScore}`:`${t.done}/${t.total}`}</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors">${s}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${c}</p>
          <div class="flex items-center gap-4 mt-2.5 text-xs font-label-md text-on-surface-variant flex-wrap">
            <span class="flex items-center gap-1 text-secondary font-semibold">
              <span class="material-symbols-outlined text-sm">military_tech</span> Lencana: ${e(t.lencana)}
            </span>
            <span class="text-secondary font-semibold">✨ ${t.xpReward} XP Diperoleh</span>
          </div>
          ${o(t)}
        </div>
      </div>`:t.status===`aktif`?`
      <div ${i} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-lowest border-2 border-secondary shadow-md hover:shadow-lg transition-all cursor-pointer group ring-4 ring-secondary/15${u}">
        <div class="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0 shadow-md font-bold mt-1 group-hover:scale-105 transition-transform">
          <span class="material-symbols-outlined text-xl" style="font-variation-settings: 'FILL' 1;">play_arrow</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-secondary uppercase font-bold tracking-wider">${l}</span>
            <span class="font-label-md text-[10px] px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold">SEDANG DIPELAJARI • ${t.percent}%</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors flex items-center gap-1.5">
            ${s}
            <span class="material-symbols-outlined text-secondary text-base">play_circle</span>
          </h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${c}</p>
          <div class="w-full bg-surface-container h-1.5 rounded-full overflow-hidden mt-3">
            <div class="h-full bg-secondary rounded-full transition-all duration-500" style="width: ${t.percent}%;"></div>
          </div>
          <div class="flex items-center justify-between text-xs font-label-md text-on-surface-variant mt-1">
            <span>Progres Pos</span>
            <span class="font-bold text-secondary">${t.done} dari ${t.total} Langkah</span>
          </div>
          ${o(t)}
        </div>
      </div>`:t.status===`tersedia`?`
      <div ${i} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 hover:border-secondary transition-all cursor-pointer group${u}">
        <div class="w-10 h-10 rounded-full bg-surface-container text-secondary flex items-center justify-center shrink-0 shadow-sm font-bold mt-1 border border-secondary/30">
          <span class="material-symbols-outlined text-xl">${t.icon}</span>
        </div>
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="font-label-md text-[10px] text-secondary uppercase font-bold tracking-wider">${l}</span>
            <span class="font-label-md text-[10px] px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold">SIAP DIAKSES${t.done?` • ${t.done}/${t.total}`:``}</span>
          </div>
          <h3 class="font-headline-md text-base font-bold text-primary mt-0.5 group-hover:text-secondary transition-colors">${s}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${c}</p>
          <div class="flex items-center gap-4 mt-2.5 text-xs font-label-md text-on-surface-variant">
            <span class="text-tertiary-container font-semibold">🎁 Hadiah: ${t.xpReward} XP</span>
            <span>${e(t.time)}</span>
          </div>
          ${o(t)}
        </div>
      </div>`:`
    <div ${i} class="roadmap-card relative z-10 flex items-start gap-4 p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/30 opacity-80 cursor-pointer group${u}">
      <div class="w-10 h-10 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0 font-bold mt-1">
        <span class="material-symbols-outlined text-xl">${t.id===7?`flag`:`lock`}</span>
      </div>
      <div class="flex flex-col flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="font-label-md text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">${l}</span>
          <span class="font-label-md text-[10px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">${t.done?`TERKUNCI • ${t.done}/${t.total}`:`TERKUNCI`}</span>
        </div>
        <h3 class="font-headline-md text-base font-bold text-on-surface mt-0.5">${s}</h3>
        <p class="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">${c}</p>
        <span class="font-label-md text-[11px] text-outline mt-2 flex items-center gap-1">
          <span class="material-symbols-outlined text-xs">lock</span> ${e(a(t,n))}
        </span>
      </div>
    </div>`}function c(t){let n=t.overall,r=document.getElementById(`peta-donut-path`);r&&r.setAttribute(`stroke-dasharray`,`${n}, 100`);let i=document.getElementById(`peta-donut-text`);i&&(i.textContent=`${n}%`);let a=document.getElementById(`peta-level-title`);a&&(a.innerHTML=`Level ${t.level.level}: ${e(t.level.title)} <span class="material-symbols-outlined text-xs text-tertiary-fixed-dim" style="font-variation-settings: 'FILL' 1;">stars</span>`);let o=document.getElementById(`peta-pos-count`);o&&(o.textContent=`${t.posDone} dari 7 Pos Telah Dikuasai`);let s=document.getElementById(`peta-xp`);s&&(s.textContent=`${t.xp} XP`);let c=document.getElementById(`peta-badges`);c&&(c.textContent=`${t.badges.length} Lencana`)}function l(e){let t=document.getElementById(`nodes-journey-container`);t&&(t.innerHTML=`<div class="absolute left-7 sm:left-10 top-6 bottom-6 w-0.5 bg-gradient-to-b from-secondary via-secondary to-outline-variant/40 -z-0"></div>`+e.pos.map(t=>s(t,e)).join(``),t.querySelectorAll(`[data-pos-id]`).forEach(e=>{e.setAttribute(`role`,`link`),e.setAttribute(`tabindex`,`0`),e.addEventListener(`click`,()=>m(Number(e.dataset.posId))),e.addEventListener(`keydown`,t=>{t.key===`Enter`&&m(Number(e.dataset.posId))})}),u())}function u(){let e={all:null,stack:[`stack`],queue:[`queue`],evaluasi:[`evaluasi`]}[n]||null,t=0;return document.querySelectorAll(`#nodes-journey-container [data-pos-id]`).forEach(n=>{let r=!e||e.includes(n.dataset.category);n.classList.toggle(`hidden`,!r),r&&t++}),t}function d(){}function f(){document.querySelectorAll(`.filter-map-btn`).forEach(e=>{e.addEventListener(`click`,()=>{document.querySelectorAll(`.filter-map-btn`).forEach(e=>{e.className=`filter-map-btn px-4 py-2 rounded-lg font-headline-md text-xs font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high transition`}),e.className=`filter-map-btn px-4 py-2 rounded-lg font-headline-md text-xs font-bold bg-primary text-on-primary shadow-xs transition`,n=e.dataset.filter||`all`;let t=u();window.showAppToast&&window.showAppToast(`Filter diterapkan: ${e.textContent.trim()} • ${t} pos ditampilkan`,`info`)})})}function p(){let e=t();return c(e),l(e),e}function m(e){let n=t(),r=n.pos.find(t=>t.id===e);r&&(r.status===`terkunci`?window.showAppToast&&window.showAppToast(`Pos ${String(r.id).padStart(2,`0`)} masih terkunci. ${a(r,n)}`,`warning`,`lock`):window.location.href=r.link)}function h(e){let t=document.querySelector(`[data-pos-id="${e}"]`);t&&(t.classList.add(`ring-2`,`ring-secondary`,`ring-offset-2`),setTimeout(()=>t.scrollIntoView({behavior:`smooth`,block:`center`}),150))}function g(){p(),f();let e=(window.location.hash||``).match(/^#pos-(\d)$/);e&&h(Number(e[1])),window.addEventListener(`rl:progress`,()=>p())}window.selectNode=e=>h(e),window.openPos=m,window.handleBookmarkStation=d,g();