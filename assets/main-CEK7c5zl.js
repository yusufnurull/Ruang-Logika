import{N as e,q as t}from"./auth-CbMZ6jCl.js";import{d as n,s as r}from"./main-p6Cynx-H.js";var i=1e3,a={1:{code:`Modul 01`,icon:`psychology`,iconBox:`bg-secondary/10 text-secondary`,title:`Konsep Algoritma &amp; Berpikir Komputasional`,desc:`Pondasi dekomposisi masalah, pengenalan pola berulang, abstraksi fakta, serta perancangan diagram alir terstruktur.`,reviewLink:`materi.html#bk-pilar`},2:{code:`Modul 02`,icon:`layers`,iconBox:`bg-tertiary-fixed/20 text-on-tertiary-container`,title:`Struktur Data Linear: Stack (LIFO) &amp; Aplikasi`,desc:`Prinsip tumpukan Last In First Out, mekanisme Push &amp; Pop memory, fungsi Peek, serta simulasi fitur Undo-Redo aplikasi.`,reviewLink:`materi.html#stack-konsep`},3:{code:`Modul 03`,icon:`queue`,iconBox:`bg-primary-container/10 text-primary`,title:`Struktur Data Linear: Queue (FIFO) &amp; Antrean`,desc:`Konsep First In First Out, operasi Enqueue &amp; Dequeue, buffering pemutar media video, hingga antrean printer sekolah.`,reviewLink:`materi.html#queue-konsep`},4:{code:`Modul 04`,icon:`account_tree`,iconBox:`bg-surface-container text-on-surface-variant`,title:`Tree &amp; Graph: Struktur Hierarki &amp; Jejaring`,desc:`Hierarki folder komputer (Root, Node, Leaf) dan simulasi graf rute tercepat pengiriman paket pada peta digital.`,reviewLink:`materi.html#pengayaan`}};function o(e,t,n,r,i,a=`text-secondary font-bold`){return`
    <div class="pt-3 mt-3 border-t border-outline-variant/30 flex flex-col gap-2">
      <div class="flex items-center justify-between font-label-md text-xs">
        <span class="text-on-surface-variant font-medium">${r}</span>
        <span class="${a}">${i}</span>
      </div>
      ${n}
      ${t}
    </div>`}function s(e,t){return`
    <div class="flex items-center justify-between">
      ${t}
      <span class="font-label-md text-xs text-on-surface-variant font-mono">${e.code}</span>
    </div>
    <div class="w-10 h-10 rounded-xl ${e.iconBox} flex items-center justify-center mb-1">
      <span class="material-symbols-outlined text-xl">${e.icon}</span>
    </div>`}function c(t,n){let r=a[t.id],i=t.topics.find(e=>!e.done),c=i?t.topics.indexOf(i)+1:t.total,l=i?i.link:r.reviewLink;if(t.locked)return`
      <div class="bg-surface-container-lowest/70 rounded-xl p-4 shadow-sm flex flex-col justify-between opacity-85 border border-outline-variant/30">
        <div class="flex flex-col gap-2.5">
          ${s({...r,iconBox:`bg-surface-container text-on-surface-variant`},`
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">lock</span>
              <span>Terkunci</span>
            </span>`)}
          <h3 class="font-headline-md text-base font-bold text-on-surface leading-snug">${r.title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${r.desc}</p>
        </div>
        <div class="pt-3 mt-3 border-t border-outline-variant/30 flex flex-col gap-2">
          <div class="flex items-center justify-between font-label-md text-xs text-on-surface-variant">
            <span>Syarat: Selesaikan Modul 2 &amp; 3</span>
            <span class="material-symbols-outlined text-sm">lock</span>
          </div>
          <button class="mt-1 w-full py-1.5 bg-surface-container text-on-surface-variant/50 rounded-lg font-headline-md text-xs font-semibold text-center cursor-not-allowed" disabled>
            Belum Terbuka
          </button>
        </div>
      </div>`;if(t.complete)return`
      <div class="bg-surface-container-lowest rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-outline-variant/30">
        <div class="flex flex-col gap-2.5">
          ${s(r,`
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">check_circle</span>
              <span>Selesai 100%</span>
            </span>`)}
          <h3 class="font-headline-md text-base font-bold text-primary leading-snug group-hover:text-secondary transition-colors">${r.title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${r.desc}</p>
        </div>
        ${o(r,`<a class="mt-1 w-full py-1.5 bg-surface-container text-primary hover:bg-surface-container-high rounded-lg font-headline-md text-xs font-semibold text-center transition" href="${r.reviewLink}">Tinjau Ulang Materi</a>`,`<div class="w-full h-1.5 bg-secondary/20 rounded-full overflow-hidden"><div class="w-full h-full bg-secondary rounded-full"></div></div>`,`Topik ${t.done} dari ${t.total} Selesai`,`${t.done}/${t.total} Topik`)}
      </div>`;if(n)return`
      <div class="bg-surface-container-lowest rounded-xl p-4 shadow-md ring-2 ring-secondary/30 flex flex-col justify-between group relative overflow-hidden">
        <div class="absolute top-0 right-0 bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-bl-lg shadow-xs">
          Fokus Utama
        </div>
        <div class="flex flex-col gap-2.5">
          ${s(r,t.done>0?`
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-container font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs animate-spin">sync</span>
              <span>Sedang Belajar ${t.percent}%</span>
            </span>`:`
            <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-container font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-xs">play_circle</span>
              <span>Siap Dimulai (0%)</span>
            </span>`)}
          <h3 class="font-headline-md text-base font-bold text-primary leading-snug group-hover:text-secondary transition-colors">${r.title}</h3>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${r.desc}</p>
        </div>
        ${o(r,`<a class="mt-1 w-full py-1.5 bg-secondary text-on-secondary hover:bg-secondary/90 rounded-lg font-headline-md text-xs font-bold text-center shadow-sm transition" href="${l}" title="Berikutnya: ${e(i?i.label:``)}">${t.done>0?`Lanjutkan Belajar (Topik ${c})`:`Mulai Modul ${t.id}`}</a>`,`<div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden"><div class="h-full bg-secondary rounded-full transition-all duration-700" style="width: ${t.percent}%;"></div></div>`,`${t.done} dari ${t.total} Topik Selesai`,`${t.percent}% Selesai`)}
      </div>`;let u=t.done>0;return`
    <div class="bg-surface-container-lowest rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-outline-variant/30">
      <div class="flex flex-col gap-2.5">
        ${s(r,`
          <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full ${u?`bg-tertiary-fixed/30 text-on-tertiary-container`:`bg-surface-container text-on-surface-variant`} font-bold flex items-center gap-1">
            <span class="material-symbols-outlined text-xs">${u?`sync`:`schedule`}</span>
            <span>${u?`Sedang Belajar ${t.percent}%`:`Siap Dimulai (0%)`}</span>
          </span>`)}
        <h3 class="font-headline-md text-base font-bold text-primary leading-snug group-hover:text-secondary transition-colors">${r.title}</h3>
        <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">${r.desc}</p>
      </div>
      ${o(r,`<a class="mt-1 w-full py-1.5 bg-surface-container-high text-on-surface-variant hover:text-primary rounded-lg font-headline-md text-xs font-semibold text-center transition" href="${l}">${u?`Lanjutkan Modul ${t.id}`:`Mulai Modul ${t.id}`}</a>`,`<div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden"><div class="h-full bg-secondary rounded-full" style="width: ${t.percent}%;"></div></div>`,`${t.done} dari ${t.total} Topik Selesai`,`${t.percent}%`,u?`text-secondary font-bold`:`text-on-surface-variant font-bold`)}
    </div>`}function l(){let e=r(),t=document.getElementById(`home-streak-chip`);t&&(t.textContent=e.streak>0?`Streak ${e.streak} Hari 🔥`:`Mulai Streak Hari Ini 🔥`);let a=document.getElementById(`home-next-step`);a&&(a.textContent=n(e).text);let o=Math.min(e.weeklyXp,i),s=Math.round(o/i*100),l=document.getElementById(`home-weekly-text`);l&&(l.textContent=`${e.weeklyXp.toLocaleString(`id-ID`)} / 1.000 XP (${s}%)`);let u=document.getElementById(`home-weekly-bar`);u&&(u.style.width=`${s}%`);let d=document.getElementById(`home-modules-grid`);if(d){let t=e.modules.find(e=>!e.locked&&!e.complete);d.innerHTML=e.modules.map(e=>c(e,t&&t.id===e.id)).join(``)}}function u(){document.querySelectorAll(`[data-href]`).forEach(e=>{e.classList.add(`cursor-pointer`,`hover:bg-primary-container/80`,`transition`),e.setAttribute(`role`,`link`),e.setAttribute(`tabindex`,`0`);let n=()=>{window.location.href=t(e.getAttribute(`data-href`))};e.addEventListener(`click`,n),e.addEventListener(`keydown`,e=>{e.key===`Enter`&&n()})})}l(),u(),window.addEventListener(`rl:progress`,l);