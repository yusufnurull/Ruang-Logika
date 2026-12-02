import{$ as e,A as t,B as n,C as r,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,N as p,O as m,P as h,Q as g,R as _,S as v,T as y,U as b,V as x,W as S,X as ee,Y as te,Z as ne,_ as re,at as ie,b as ae,c as oe,ct as se,d as ce,et as le,f as ue,g as de,h as fe,i as C,it as pe,k as me,l as he,lt as ge,m as _e,ot as ve,rt as w,u as ye,v as be,x as xe,y as Se,z as Ce}from"./auth-Cab5Tlp2.js";import{a as we,g as Te,i as Ee,o as T,t as E}from"./main-JnymDMLg.js";import{a as D,i as O,n as k,o as De,r as A,t as Oe}from"./materi-guru-d5N1TYi9.js";function ke(){return x()||{uid:i,namaLengkap:`Tamu (Belum Masuk)`,email:`-`,role:`siswa`,kelas:`Mode Latihan`}}async function Ae(e){let t=ke(),n=Number(e.score)||0,r={id:te(`quiz`),userId:t.uid,namaLengkap:t.namaLengkap,email:t.email,kelas:t.kelas||``,quizId:e.quizId||`kuis-stack-queue`,quizTitle:e.quizTitle||`Evaluasi Konsep Stack & Queue`,score:n,totalQuestions:Number(e.totalQuestions)||0,correctCount:Number(e.correctCount)||0,wrongCount:Number(e.wrongCount)||0,answers:e.answers||{},timeSpentSeconds:Number(e.timeSpentSeconds)||0,passed:n>=75,createdAt:g()};if(me(r),t.uid!==`tamu`&&y)try{let e=await Se(r);if(e.ok)return{success:!0,mode:`firestore`,docId:e.docId}}catch(e){return console.error(`Gagal menyimpan ke Firestore:`,e),{success:!0,mode:`local-fallback`,docId:r.id,error:e.message}}return{success:!0,mode:t.uid===`tamu`?`guest`:`local`,docId:r.id}}async function je(){return v()}async function Me(e){let t=x();return t&&t.uid===e&&await v(),n().filter(t=>t.userId===e).sort((e,t)=>String(t.createdAt).localeCompare(String(e.createdAt)))}function j(e){return!(!e||!e.sample&&!e.imported||e.firebase)}async function M(){let e=n().filter(e=>e.userId&&e.userId!==`tamu`),t=e;if(y)try{let n=await ce();if(n){let r=new Set(b().filter(j).map(e=>e.uid)),i=new Set(n.map(e=>e.id));t=[...n,...e.filter(e=>r.has(e.userId)&&!i.has(e.id))]}}catch(e){console.warn(`Gagal mengambil nilai kuis dari Firestore:`,e)}return t.sort((e,t)=>String(t.createdAt).localeCompare(String(e.createdAt)))}async function N(){if(y)try{let e=await ue();if(e)return ve(e),b().filter(e=>e.firebase||j(e))}catch(e){console.warn(`Gagal mengambil daftar pengguna dari Firestore:`,e)}return b()}async function Ne(){let e=d();if(!y)return e;try{let t=await ye();if(!t)return e;let n=new Set(b().filter(j).map(e=>e.uid));return Object.keys(e).forEach(t=>{n.has(t)||delete e[t]}),{...e,...t}}catch(t){return console.warn(`Gagal mengambil learning_progress dari Firestore:`,t),e}}function P(e){return String(e||`RL`).split(/\s+/).filter(Boolean).slice(0,2).map(e=>e[0]).join(``).toUpperCase()||`RL`}function Pe(e,t){let n=0,r=`${e}|${t}`;for(let e=0;e<r.length;e++)n=n*31+r.charCodeAt(e)>>>0;return`RL-${new Date(t).getFullYear()}-${n.toString(36).toUpperCase().padStart(6,`0`).slice(0,6)}`}function F(e){let t=(Number(e)||0)>=75;return{passed:t,cls:t?`bg-emerald-100 text-emerald-800`:`bg-rose-100 text-rose-800`}}async function Fe(){let e=C([`siswa`,`admin`]);if(!e)return;Z();let t=e.uid;await v();let n=T(Ce(t),t),r=await Me(t);document.querySelectorAll(`.user-display-name`).forEach(t=>{t.textContent=e.namaLengkap});let i=document.getElementById(`student-topbar-kelas`);i&&(i.textContent=e.role===`admin`?`Pratinjau Admin`:e.kelas||`Siswa Terdaftar`);let o=document.getElementById(`student-role-badge`);o&&(o.textContent=e.role===`admin`?`Mode Pratinjau Admin`:`Siswa Aktif • ${e.kelas||`Kelas X`}`);let s=document.getElementById(`student-avatar-initials`);s&&(s.textContent=P(e.namaLengkap));let c=n.quiz,l=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=t)};l(`student-stat-highest`,c.finalScore===null?`-`:`${c.finalScore}`),l(`student-stat-average`,`${c.corePassed}/${c.coreTotal}`),l(`student-stat-quizzes`,`${r.length} Sesi`),l(`student-stat-xp`,`+${n.xp} XP`);let u=document.getElementById(`student-history-tbody`);u&&(u.innerHTML=r.length===0?`<tr><td colspan="5" class="py-8 text-center text-slate-400 font-mono text-xs">Belum ada riwayat kuis yang tersimpan. <a href="kuis.html" class="text-secondary font-bold underline">Kerjakan kuis pertamamu!</a></td></tr>`:r.map((e,t)=>{let n=F(e.score);return`
          <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
            <td class="py-3.5 px-4 font-mono font-bold text-[#17324D]">${t+1}</td>
            <td class="py-3.5 px-4 font-medium text-slate-800">${p(e.quizTitle||`Evaluasi Stack & Queue`)}</td>
            <td class="py-3.5 px-4 font-mono text-slate-500">${p(A(e.createdAt))}</td>
            <td class="py-3.5 px-4">
              <span class="inline-flex items-center gap-1 font-mono font-bold text-sm ${n.passed?`text-emerald-700`:`text-rose-600`}">
                ${Number(e.score)||0}<span class="text-[10px] text-slate-400">/ 100</span>
              </span>
            </td>
            <td class="py-3.5 px-4">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${n.cls}">
                <span class="material-symbols-outlined text-xs">${n.passed?`check_circle`:`cancel`}</span>
                ${n.passed?`Kompeten`:`Perlu Remediasi`}
              </span>
            </td>
          </tr>`}).join(``));let d=document.getElementById(`student-competency-list`);if(d){let e=n.modules[1],t=n.modules[2],r=n.labDone===n.labTotal&&n.lkpdSubmitted;d.innerHTML=[{label:`Konsep Stack (LIFO)`,done:e.complete,value:`${e.percent}% Paham`,link:`materi.html#stack-konsep`},{label:`Konsep Queue (FIFO)`,done:t.complete,value:`${t.percent}% Paham`,link:`materi.html#queue-konsep`},{label:`Simulasi Virtual Lab`,done:r,value:r?`Selesai`:`${n.labDone}/${n.labTotal} Misi${n.lkpdSubmitted?` • LKPD ✓`:``}`,link:`laboratorium.html`},{label:`Studi Kasus Antrean & Undo`,done:n.casesSolved===n.casesTotal,value:n.casesSolved===n.casesTotal?`Tuntas`:`${n.casesSolved}/${n.casesTotal} Kasus`,link:`tantangan.html`}].map(e=>`
      <a href="${e.link}" class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between text-xs hover:border-secondary transition">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined ${e.done?`text-secondary`:`text-outline`} text-base">${e.done?`check_circle`:`pending`}</span>
          <span class="font-medium text-primary">${p(e.label)}</span>
        </div>
        <span class="font-label-md text-[10px] ${e.done?`text-secondary`:`text-on-surface-variant`} font-bold">${p(e.value)}</span>
      </a>`).join(``)}let f=document.getElementById(`student-bookmarks`);if(f){let e=n.progress.bookmarks||[];f.innerHTML=e.length?e.map(e=>{let t=n.pos.find(t=>t.id===Number(e));return t?`
          <a href="peta-belajar.html#pos-${t.id}" class="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between gap-2 hover:border-secondary transition">
            <span class="flex flex-col min-w-0">
              <span class="font-label-md text-[10px] text-secondary font-bold">${p(t.badge.split(`•`)[0].trim())}</span>
              <span class="font-medium text-primary truncate">${p(t.title)}</span>
            </span>
            <span class="font-label-md text-[10px] font-bold shrink-0 ${t.complete?`text-secondary`:`text-on-surface-variant`}">${t.complete?`✓ Selesai`:`${t.percent}%`}</span>
          </a>`:``}).join(``):`<span class="text-on-surface-variant font-body-sm">Belum ada catatan. Klik <strong>Simpan ke Buku Catatan</strong> pada detail pos di Peta Belajar.</span>`}I(e);let m=c.passed,h=document.getElementById(`cert-printable`),g=document.getElementById(`cert-locked`),_=document.getElementById(`btn-print-cert`);h&&h.classList.toggle(`hidden`,!m),g&&(g.classList.toggle(`hidden`,m),g.classList.toggle(`flex`,!m));let y=document.getElementById(`cert-locked-text`);if(y&&!m){let e=Object.values(c.perTest).filter(e=>e.core&&!e.passed).map(e=>`Uji ${e.no}`);y.textContent=c.coreTaken?`Uji inti tuntas ${c.corePassed} dari ${c.coreTotal}. Capai skor minimal 75 pada ${e.join(`, `)} untuk menerbitkan sertifikat digital kompetensi.`:`Kerjakan keempat uji kompetensi inti dan capai skor minimal 75 pada setiap uji untuk menerbitkan sertifikat digital kompetensimu.`}m&&c.completedAt&&(l(`cert-detail`,`Nilai Akhir: ${c.finalScore}/100 • Tanggal Terbit: ${A(c.completedAt).split(`,`)[0]}`),l(`cert-verify-text`,`Terverifikasi Sistem • ${Pe(t,c.completedAt)}`)),_&&(_.disabled=!m,_.classList.toggle(`opacity-50`,!m),_.classList.toggle(`cursor-not-allowed`,!m),_.title=m?`Cetak atau simpan sertifikat sebagai PDF`:`Sertifikat terbuka setelah semua uji inti ≥ 75`,_.onclick=()=>{if(!m)return;document.body.classList.add(`rl-print-cert`);let e=()=>{document.body.classList.remove(`rl-print-cert`),window.removeEventListener(`afterprint`,e)};window.addEventListener(`afterprint`,e),window.print(),setTimeout(e,1500)});let b=document.getElementById(`btn-export-report`);b&&(b.onclick=()=>{let n=String(e.namaLengkap||`siswa`).toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``);k(`laporan-ruang-logika-${n}.json`,JSON.stringify(a(t),null,2)),E(`Laporan belajar diunduh. Serahkan berkas ini kepada guru untuk diimpor ke Buku Nilai.`,`success`,`download`)})}function I(e){let t=document.getElementById(`student-notifications`);if(!t)return;let n=new URLSearchParams(window.location.search).get(`denied`),r=_(e.uid).filter(e=>!e.read),i=[];n&&i.push(`
      <div class="p-4 rounded-2xl bg-tertiary-fixed/40 border border-tertiary-fixed-dim/60 flex items-start gap-3 text-xs">
        <span class="material-symbols-outlined text-on-tertiary-fixed text-xl">lock_person</span>
        <div class="flex flex-col gap-0.5">
          <span class="font-headline-md font-bold text-primary">Akses dibatasi</span>
          <span class="text-on-surface-variant">Halaman <strong>${p(n)}</strong> hanya untuk peran guru/admin. Kamu diarahkan ke dashboard siswa.</span>
        </div>
      </div>`),e.role===`admin`&&i.push(`
      <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-start gap-3 text-xs">
        <span class="material-symbols-outlined text-purple-700 text-xl">visibility</span>
        <div class="flex flex-col gap-0.5">
          <span class="font-headline-md font-bold text-primary">Mode Pratinjau Admin</span>
          <span class="text-on-surface-variant">Kamu melihat tampilan dashboard siswa menggunakan progres akun admin. <a href="dashboard-admin.html" class="text-secondary font-bold underline">Kembali ke Dashboard Admin</a></span>
        </div>
      </div>`),r.forEach(e=>{i.push(`
      <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center gap-3 text-xs" data-notif="${p(e.id)}">
        <span class="material-symbols-outlined text-rose-600 text-xl">campaign</span>
        <div class="flex flex-col gap-0.5 flex-1">
          <span class="font-headline-md font-bold text-primary">Pesan dari ${p(e.fromName||`Guru`)} • ${p(A(e.createdAt))}</span>
          <span class="text-on-surface-variant leading-relaxed">${p(e.message)}</span>
        </div>
        <div class="flex gap-2 shrink-0">
          <a href="kuis.html" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 transition">Kerjakan Remedial</a>
          <button type="button" data-notif-read="${p(e.id)}" class="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface font-semibold hover:bg-surface-container-highest transition cursor-pointer">Tandai Dibaca</button>
        </div>
      </div>`)}),t.innerHTML=i.join(``),t.classList.toggle(`hidden`,i.length===0),t.classList.toggle(`flex`,i.length>0),t.querySelectorAll(`[data-notif-read]`).forEach(t=>{t.addEventListener(`click`,()=>{ee(t.dataset.notifRead),fe(t.dataset.notifRead),I(e)})})}var L={records:[],users:[],progressMap:{},search:``,status:`all`,kelas:`all`};async function Ie(){let e=C([`guru`,`admin`]);if(!e)return;document.querySelectorAll(`.user-display-name`).forEach(t=>{t.textContent=e.namaLengkap});let t=document.getElementById(`teacher-source-label`);t&&(t.textContent=y?`data Cloud Firestore`:`riwayat belajar yang tersimpan di perangkat ini`);let n=document.getElementById(`gradebook-source-text`);n&&(n.textContent=y?`Data nilai hasil kuis dan tantangan yang disinkronkan otomatis dari Cloud Firestore.`:`Data nilai kuis siswa yang belajar di perangkat ini, ditambah laporan siswa yang diimpor guru.`),Z(),Q(),W();let r=document.getElementById(`gradebook-search`);r&&r.addEventListener(`input`,()=>{L.search=r.value.trim().toLowerCase(),V()});let i=document.getElementById(`gradebook-filter-status`);i&&i.addEventListener(`change`,()=>{L.status=i.value,V()});let a=document.getElementById(`gradebook-filter-kelas`);a&&a.addEventListener(`change`,()=>{L.kelas=a.value,V()});let o=document.getElementById(`btn-gradebook-csv`);o&&o.addEventListener(`click`,Ue);let s=document.getElementById(`btn-import-report`);s&&s.addEventListener(`click`,We),Re(),Oe(E),await R()}async function R(){let[e,t,n]=await Promise.all([M(),N(),Ne(),re()]);L.records=e,L.users=t.filter(e=>e.role===`siswa`),L.progressMap=n;let r=Object.fromEntries(t.map(e=>[e.uid,e]));L.records.forEach(e=>{!e.kelas&&r[e.userId]&&(e.kelas=r[e.userId].kelas)});let i=document.getElementById(`gradebook-filter-kelas`);i&&(i.innerHTML=`<option value="all">Semua Kelas</option>`+Array.from(new Set([...L.users.map(e=>e.kelas),...L.records.map(e=>e.kelas)].filter(Boolean))).sort().map(e=>`<option value="${p(e)}" ${L.kelas===e?`selected`:``}>${p(e)}</option>`).join(``)),Le(),V(),Ge(),H()}function z(){let e={};L.records.forEach(t=>{let n=t.userId||t.email||t.namaLengkap;(e[n]=e[n]||[]).push(t)});let t={};return Object.entries(e).forEach(([e,n])=>{let r=Te(n);r.finalScore!==null&&(t[e]={score:r.finalScore,passed:r.passed,summary:r,record:{...r.last,score:r.finalScore}})}),t}function Le(){let e=Object.values(z()),t=e.length?Math.round(e.reduce((e,t)=>e+t.score,0)/e.length):0,n=e.filter(e=>e.passed).length,r=e.length-n,i=new Set([...L.users.map(e=>e.uid),...e.map(e=>e.record.userId)]).size,a=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=t)};a(`stat-class-avg`,e.length?`${t}`:`-`),a(`stat-total-students`,`${i} Siswa`),a(`stat-pass-rate`,e.length?`${Math.round(n/e.length*100)}%`:`0%`),a(`stat-remediation-count`,`${r} Siswa`)}function Re(){let e=document.getElementById(`card-class-avg`),t=document.getElementById(`card-pass-rate`),n=document.getElementById(`card-remediation-count`),r=document.getElementById(`card-total-students`);r&&r.addEventListener(`click`,ze),e&&e.addEventListener(`click`,Be),t&&t.addEventListener(`click`,Ve),n&&n.addEventListener(`click`,He)}function ze(){let e=z(),t=new Map;L.users.forEach(e=>t.set(e.uid,{uid:e.uid,nama:e.namaLengkap,kelas:e.kelas,email:e.email,sample:e.sample})),Object.values(e).forEach(e=>{let n=e.record;n.userId&&!t.has(n.userId)&&t.set(n.userId,{uid:n.userId,nama:n.namaLengkap,kelas:n.kelas,email:n.email,sample:n.sample})});let n=Array.from(t.values()).sort((e,t)=>String(e.kelas||``).localeCompare(String(t.kelas||``))||String(e.nama||``).localeCompare(String(t.nama||``)));if(!n.length){O({title:`Daftar Siswa Terdata`,icon:`groups`,message:`Belum ada akun siswa yang terdaftar.`,confirmText:`Tutup`,cancelText:null});return}let r=Array.from(new Set(n.map(e=>e.kelas).filter(Boolean))).sort(),i=n.map(t=>{let n=e[t.uid],r=L.progressMap[t.uid],i=r?T(r,t.uid):null,a=n?n.passed?`<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">Tuntas • ${n.score}</span>`:`<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800">Belum tuntas • ${n.score}</span>`:`<span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold bg-surface-container-high text-on-surface-variant">Belum ikut uji</span>`,o=[n?`Uji inti ${n.summary.corePassed}/${n.summary.coreTotal}`:`Uji inti 0/4`,`Materi ${i?i.materiDone:0}/5`].join(` • `);return`
      <div data-student-row data-kelas="${p(t.kelas||``)}" data-name="${p(String(t.nama||``).toLowerCase())}" class="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-9 h-9 rounded-full bg-primary-container text-on-primary-container font-bold text-xs flex items-center justify-center shrink-0">${p(P(t.nama))}</span>
          <div class="flex flex-col min-w-0">
            <span class="font-headline-md text-sm font-bold text-primary truncate">${p(t.nama||`Siswa`)}${t.sample?` <span class="font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">CONTOH</span>`:``}</span>
            <span class="font-label-md text-[11px] text-on-surface-variant truncate">${p(t.kelas||`-`)}${t.email?` • ${p(t.email)}`:``}</span>
          </div>
        </div>
        <div class="flex flex-col items-end gap-1 shrink-0">
          ${a}
          <span class="font-label-md text-[10px] text-on-surface-variant">${o}</span>
        </div>
      </div>`}).join(``),a=`
    <div class="flex flex-col gap-3 text-xs">
      <div class="flex flex-col sm:flex-row gap-2">
        <input id="student-list-search" type="search" placeholder="Cari nama siswa..." class="flex-1 px-3 py-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-sm focus:ring-2 focus:ring-secondary/30 focus:border-secondary"/>
        ${r.length>1?`<select id="student-list-kelas" class="px-3 py-2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-sm">
          <option value="">Semua Kelas</option>${r.map(e=>`<option value="${p(e)}">${p(e)}</option>`).join(``)}
        </select>`:``}
      </div>
      <span id="student-list-count" class="font-label-md text-[11px] text-on-surface-variant">${n.length} siswa</span>
      <div id="student-list-rows" class="flex flex-col gap-2 max-h-[55vh] overflow-y-auto pr-1">${i}</div>
    </div>`;O({title:`Daftar Siswa Terdata (${n.length})`,icon:`groups`,wide:!0,bodyHtml:a,confirmText:`Tutup`,cancelText:null}),setTimeout(()=>{let e=document.getElementById(`student-list-search`),t=document.getElementById(`student-list-kelas`),r=document.getElementById(`student-list-count`),i=()=>{let i=(e?e.value:``).trim().toLowerCase(),a=t?t.value:``,o=0;document.querySelectorAll(`#student-list-rows [data-student-row]`).forEach(e=>{let t=(!i||e.dataset.name.includes(i))&&(!a||e.dataset.kelas===a);e.classList.toggle(`hidden`,!t),t&&o++}),r&&(r.textContent=`${o} dari ${n.length} siswa`)};e&&(e.addEventListener(`input`,i),e.addEventListener(`keydown`,e=>{e.key===`Enter`&&e.preventDefault()}),e.focus()),t&&t.addEventListener(`change`,i)},0)}function Be(){let e=Object.values(z());if(!e.length){O({title:`Distribusi Nilai Kelas`,icon:`bar_chart`,message:`Belum ada siswa yang memiliki skor Uji Kompetensi untuk divisualisasikan.`,confirmText:`Tutup`,cancelText:null});return}let t=e.map(e=>e.score),n=Math.round(t.reduce((e,t)=>e+t,0)/t.length),r=Math.max(...t),i=Math.min(...t),a=[{label:`90 – 100 (Sangat Baik)`,min:90,max:100,barCls:`bg-secondary`,badgeCls:`bg-secondary-container text-on-secondary-container`},{label:`75 – 89 (Tuntas / Baik)`,min:75,max:89,barCls:`bg-emerald-500`,badgeCls:`bg-emerald-100 text-emerald-800`},{label:`60 – 74 (Hampir Tuntas)`,min:60,max:74,barCls:`bg-amber-500`,badgeCls:`bg-amber-100 text-amber-900`},{label:`< 60 (Perlu Bimbingan)`,min:0,max:59,barCls:`bg-rose-500`,badgeCls:`bg-rose-100 text-rose-800`}].map(e=>{let n=t.filter(t=>t>=e.min&&t<=e.max).length,r=Math.round(n/t.length*100);return`
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-primary">${p(e.label)}</span>
          <span class="font-code-block text-[11px] px-2 py-0.5 rounded-full font-bold ${e.badgeCls}">${n} siswa (${r}%)</span>
        </div>
        <div class="w-full h-3 bg-surface-container rounded-full overflow-hidden">
          <div class="h-full ${e.barCls} rounded-full transition-all duration-500" style="width: ${r}%;"></div>
        </div>
      </div>`}).join(``),o=we.filter(e=>e.core).map(t=>{let n=e.map(e=>e.summary.perTest[t.id]?.best).filter(e=>e!=null),r=n.length?Math.round(n.reduce((e,t)=>e+t,0)/n.length):0,i=r>=75;return`
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between text-[11px] gap-2">
          <span class="font-medium text-on-surface truncate">Uji ${t.no}: ${p(t.title)}</span>
          <span class="font-code-block font-bold shrink-0 ${n.length?i?`text-secondary`:`text-rose-600`:`text-slate-400`}">${n.length?`${r}/100`:`-`}</span>
        </div>
        <div class="w-full h-2 bg-surface-container rounded-full overflow-hidden">
          <div class="h-full ${i?`bg-secondary`:`bg-rose-500`} rounded-full" style="width: ${r}%;"></div>
        </div>
      </div>`}).join(``),s=`
    <div class="flex flex-col gap-4 text-xs">
      <div class="grid grid-cols-3 gap-2.5 text-center">
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span class="font-label-md text-[10px] text-on-surface-variant block">Rata-Rata</span>
          <span class="font-code-block text-xl font-extrabold text-primary">${n}</span>
        </div>
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span class="font-label-md text-[10px] text-on-surface-variant block">Tertinggi</span>
          <span class="font-code-block text-xl font-extrabold text-secondary">${r}</span>
        </div>
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
          <span class="font-label-md text-[10px] text-on-surface-variant block">Terendah</span>
          <span class="font-code-block text-xl font-extrabold text-rose-600">${i}</span>
        </div>
      </div>

      <div class="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-3">
        <span class="font-headline-md text-xs font-bold text-primary uppercase tracking-wider">Diagram Distribusi Rentang Nilai (${t.length} Siswa)</span>
        ${a}
      </div>

      <div class="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-2.5">
        <span class="font-headline-md text-xs font-bold text-primary uppercase tracking-wider">Capaian Rata-Rata per Sub-Materi (KKM 75)</span>
        ${o}
      </div>
    </div>`;O({title:`Visualisasi Distribusi Nilai Kelas`,icon:`bar_chart`,bodyHtml:s,confirmText:`Tutup`,cancelText:null,wide:!0})}function Ve(){let e=z(),t=Object.values(e),n=t.filter(e=>e.passed).sort((e,t)=>t.score-e.score),r=t.filter(e=>!e.passed).sort((e,t)=>e.score-t.score),i=new Set(t.map(e=>e.record.userId)),a=L.users.filter(e=>!i.has(e.uid)),o=(e,t)=>`
    <div class="p-2.5 rounded-xl bg-surface-container-lowest border ${t?`border-secondary/30`:`border-rose-200`} flex items-center justify-between gap-2">
      <div class="flex flex-col min-w-0">
        <span class="font-headline-md text-xs font-bold text-primary truncate">${p(e.record.namaLengkap||`Siswa`)}</span>
        <span class="font-label-md text-[10px] text-on-surface-variant">${p(e.record.kelas||`-`)} • ${e.summary.corePassed}/${e.summary.coreTotal} Uji Inti</span>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="font-code-block text-xs font-bold ${t?`text-secondary`:`text-rose-600`}">${e.score}/100</span>
        <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full font-bold ${t?`bg-emerald-100 text-emerald-800`:`bg-rose-100 text-rose-800`}">${t?`Tuntas`:`Belum Tuntas`}</span>
      </div>
    </div>`,s=`
    <div class="flex flex-col gap-4 text-xs">
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-label-md text-[11px] font-bold">✓ Tuntas: ${n.length} Siswa</span>
        <span class="px-3 py-1 rounded-full bg-rose-100 text-rose-800 font-label-md text-[11px] font-bold">! Belum Tuntas: ${r.length} Siswa</span>
        ${a.length?`<span class="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-md text-[11px] font-bold">Belum Mengikuti Uji: ${a.length}</span>`:``}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 flex flex-col gap-2">
          <span class="font-headline-md text-xs font-bold text-emerald-900 flex items-center gap-1.5">
            <span class="material-symbols-outlined text-base text-emerald-700">verified</span>
            <span>Siswa Tuntas (4/4 Uji Inti ≥ 75)</span>
          </span>
          <div class="flex flex-col gap-2 max-h-64 overflow-y-auto">
            ${n.length?n.map(e=>o(e,!0)).join(``):`<span class="text-on-surface-variant text-[11px]">Belum ada siswa yang menuntaskan seluruh uji inti.</span>`}
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200 flex flex-col gap-2">
          <span class="font-headline-md text-xs font-bold text-rose-900 flex items-center gap-1.5">
            <span class="material-symbols-outlined text-base text-rose-600">pending_actions</span>
            <span>Siswa Belum Tuntas</span>
          </span>
          <div class="flex flex-col gap-2 max-h-64 overflow-y-auto">
            ${r.length?r.map(e=>o(e,!1)).join(``):`<span class="text-emerald-700 font-semibold text-[11px]">Semua siswa yang dinilai sudah tuntas!</span>`}
            ${a.map(e=>`
              <div class="p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 flex items-center justify-between gap-2">
                <div class="flex flex-col min-w-0">
                  <span class="font-headline-md text-xs font-bold text-primary truncate">${p(e.namaLengkap)}</span>
                  <span class="font-label-md text-[10px] text-on-surface-variant">${p(e.kelas||`-`)} • 0/4 Uji Inti</span>
                </div>
                <span class="font-label-md text-[10px] px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-bold shrink-0">Belum Uji</span>
              </div>`).join(``)}
          </div>
        </div>
      </div>
    </div>`;O({title:`Daftar Ketuntasan Siswa (Tuntas vs Belum Tuntas)`,icon:`task_alt`,bodyHtml:s,confirmText:`Tutup`,cancelText:null,wide:!0})}function He(){let e=Object.values(z()).filter(e=>!e.passed);if(!e.length){O({title:`Detail Siswa Perlu Remedial`,icon:`verified`,message:L.records.length?`Seluruh siswa yang sudah mengikuti evaluasi telah tuntas mencapai KKM 75 pada semua sub-materi inti!`:`Belum ada data hasil evaluasi siswa.`,confirmText:`Tutup`,cancelText:null});return}let t=`<div class="flex flex-col gap-3 text-xs max-h-[60vh] overflow-y-auto pr-1">${e.map(e=>{let t=e.record,n=e.summary,r=Ee.map(e=>n.perTest[e]),i=r.filter(e=>e.attempts>0&&!e.passed),a=r.filter(e=>e.attempts===0);return`
      <div class="p-4 rounded-xl bg-rose-50/70 border border-rose-200 flex flex-col gap-2.5">
        <div class="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <div class="font-headline-md text-sm font-bold text-primary">${p(t.namaLengkap||`Siswa`)}</div>
            <div class="font-label-md text-[10px] text-on-surface-variant">${p(t.kelas||`-`)} • Nilai Akhir: <strong class="text-rose-700">${e.score}/100</strong> • Tuntas: ${n.corePassed}/${n.coreTotal} Sub-Materi</div>
          </div>
          <button type="button" data-modal-remedial="${p(t.userId)}" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-headline-md text-[11px] font-bold transition cursor-pointer shrink-0">
            Kirim Pesan Remedial
          </button>
        </div>

        ${i.length?`
          <div class="flex flex-col gap-1">
            <span class="font-label-md text-[10px] font-bold uppercase text-rose-800">Sub-Materi Gagal Dicapai (Skor &lt; 75):</span>
            <div class="flex flex-wrap gap-1.5">
              ${i.map(e=>`<span class="font-label-md text-[11px] px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-semibold">Uji ${e.no}: ${p(e.title)} (Skor: ${e.best})</span>`).join(``)}
            </div>
          </div>`:``}

        ${a.length?`
          <div class="flex flex-col gap-1">
            <span class="font-label-md text-[10px] font-bold uppercase text-amber-800">Sub-Materi Belum Dikerjakan:</span>
            <div class="flex flex-wrap gap-1.5">
              ${a.map(e=>`<span class="font-label-md text-[11px] px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 font-semibold">Uji ${e.no}: ${p(e.title)}</span>`).join(``)}
            </div>
          </div>`:``}
      </div>`}).join(``)}</div>`,n=O({title:`Detail Siswa Belum Tuntas & Sub-Materi Remedial (${e.length} Siswa)`,icon:`warning`,bodyHtml:t,confirmText:`Tutup`,cancelText:null,wide:!0});return requestAnimationFrame(()=>{document.querySelectorAll(`[data-modal-remedial]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.modalRemedial,n=e.closest(`[role='dialog']`);n&&n.querySelector(`form`)?.dispatchEvent(new Event(`submit`,{cancelable:!0})),setTimeout(()=>U(t),50)})})}),n}function B(){return L.records.filter(e=>{let t=(Number(e.score)||0)>=75;return!(L.status===`tuntas`&&!t||L.status===`remedial`&&t||L.kelas!==`all`&&e.kelas!==L.kelas||L.search&&!`${e.namaLengkap||``} ${e.email||``}`.toLowerCase().includes(L.search))})}function V(){let e=document.getElementById(`teacher-gradebook-tbody`),t=B(),n=document.getElementById(`gradebook-count`);n&&(n.textContent=`${t.length} dari ${L.records.length} hasil evaluasi ditampilkan`+(L.records.some(e=>e.sample)?` • baris bertanda CONTOH adalah data contoh kelas`:``)),e&&(e.innerHTML=t.length===0?`<tr><td colspan="7" class="py-8 text-center text-slate-400 font-mono text-xs">${L.records.length?`Tidak ada data yang cocok dengan pencarian/filter.`:`Belum ada siswa yang mengerjakan kuis. Nilai akan muncul otomatis setelah siswa menyelesaikan kuis, atau impor laporan siswa.`}</td></tr>`:t.map((e,t)=>{let n=F(e.score);return`
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3 px-4 font-mono font-bold text-slate-400">${t+1}</td>
        <td class="py-3 px-4 font-bold text-[#17324D]">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg bg-teal-100 text-[#22A699] flex items-center justify-center font-bold text-xs uppercase shrink-0">${p((e.namaLengkap||`S`).charAt(0))}</div>
            <div class="flex flex-col">
              <span>${p(e.namaLengkap||`Siswa`)}${e.sample?` <span class="ml-1 font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">CONTOH</span>`:``}</span>
              <span class="font-label-md text-[10px] text-slate-400 font-normal">${p(e.kelas||`-`)}</span>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 font-mono text-slate-500">${p(e.email||`-`)}</td>
        <td class="py-3 px-4 font-medium text-slate-700">${p(e.quizTitle||`Evaluasi Stack & Queue`)}</td>
        <td class="py-3 px-4 font-mono text-slate-500">${p(A(e.createdAt))}</td>
        <td class="py-3 px-4"><span class="font-mono font-bold text-sm ${n.passed?`text-emerald-700`:`text-rose-600`}">${Number(e.score)||0}</span></td>
        <td class="py-3 px-4">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${n.cls}">${n.passed?`Tuntas`:`Remedial`}</span>
        </td>
      </tr>`}).join(``))}function Ue(){let e=B();if(!e.length){E(`Tidak ada data nilai untuk diunduh.`,`warning`);return}let t=De([[`No`,`Nama Siswa`,`Kelas`,`Email`,`Topik Uji`,`Tanggal`,`Skor`,`Benar`,`Total Soal`,`Durasi (detik)`,`Status`],...e.map((e,t)=>[t+1,e.namaLengkap,e.kelas||``,e.email,e.quizTitle,A(e.createdAt),e.score,e.correctCount,e.totalQuestions,e.timeSpentSeconds,(Number(e.score)||0)>=75?`Tuntas`:`Remedial`])]),n=new Date().toISOString().slice(0,10);k(`buku-nilai-ruang-logika-${n}.csv`,`﻿`+t,`text/csv`),E(`${e.length} baris nilai diunduh sebagai CSV (dapat dibuka di Excel).`,`success`,`download`)}async function We(){try{let e=await D();if(!e)return;if(e.type===`ruang-logika-backup`){let t=o(e);E(`Cadangan diimpor: ${t.users} akun, ${t.quiz} nilai kuis.`,`success`,`upload_file`)}else{let t=u(e);E(`Laporan ${t.nama} diimpor (${t.records} nilai kuis).`,`success`,`upload_file`)}await R()}catch(e){E(e.message||`Berkas tidak dapat diimpor.`,`error`)}}function Ge(){let e=document.getElementById(`teacher-activity-tbody`);if(!e)return;let t=z(),n=L.users;n.length?(e.innerHTML=n.map(e=>{let n=L.progressMap[e.uid]||null,r=n?T(n,e.uid):null,i=t[e.uid]?t[e.uid].score:null,a=t[e.uid]?t[e.uid].summary:null,o=!!(n&&n.lkpd&&n.lkpd.submittedAt);return`
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3 px-4 font-bold text-[#17324D]">${p(e.namaLengkap)}${e.sample?` <span class="font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">CONTOH</span>`:``}</td>
        <td class="py-3 px-4 text-slate-500">${p(e.kelas||`-`)}</td>
        <td class="py-3 px-4 font-mono">${r?`${r.materiDone}/${r.materiTotal}`:`0/5`}</td>
        <td class="py-3 px-4 font-mono">${r?`${r.labDone}/${r.labTotal}`:`0/8`}</td>
        <td class="py-3 px-4 font-mono">${r?`${r.casesSolved}/4 <span class="text-slate-400">(${r.challengeSuccessRate}%)</span>`:`0/4`}</td>
        <td class="py-3 px-4">${o?`<button type="button" data-view-lkpd="${p(e.uid)}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold hover:bg-emerald-200 cursor-pointer"><span class="material-symbols-outlined text-xs">visibility</span>Lihat</button>`:`<span class="text-slate-400 text-[10px] font-bold">Belum</span>`}</td>
        <td class="py-3 px-4 font-mono font-bold ${i===null?`text-slate-400`:a.passed?`text-emerald-700`:a.failed.length?`text-rose-600`:`text-amber-700`}">${i===null?`-`:`${i} <span class="text-slate-400 font-normal">(${a.corePassed}/${a.coreTotal})</span>`}</td>
        <td class="py-3 px-4 font-mono text-secondary font-bold">${r?r.xp:0}</td>
      </tr>`}).join(``),e.querySelectorAll(`[data-view-lkpd]`).forEach(e=>e.addEventListener(`click`,()=>qe(e.dataset.viewLkpd)))):e.innerHTML=`<tr><td colspan="8" class="py-8 text-center text-slate-400 font-mono text-xs">Belum ada akun siswa terdaftar.</td></tr>`}var Ke={q1:`Apa yang terjadi saat PUSH elemen ke-6 pada stack penuh, dan mengapa?`,q2:`Setelah PUSH beberapa data lalu POP sekali, data mana yang keluar? (LIFO)`,q3:`Setelah ENQUEUE beberapa data lalu DEQUEUE sekali, data mana yang keluar dan di mana FRONT? (FIFO)`,q4:`Perbedaan pintu masuk/keluar Stack dan Queue beserta contoh penerapannya.`};function qe(e){let t=L.users.find(t=>t.uid===e),n=L.progressMap[e];if(!t||!n)return;let r=n.lkpd&&n.lkpd.answers||{},i=`
    <div class="flex flex-col gap-2.5 text-xs">
      <span class="font-label-md text-[11px] text-on-surface-variant">Dikirim: ${p(A(n.lkpd.submittedAt))}</span>
      ${Object.entries(Ke).map(([e,t],n)=>`
        <div class="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-col gap-1">
          <span class="font-headline-md font-bold text-primary">${n+1}. ${p(t)}</span>
          <span class="text-on-surface leading-relaxed">${p(r[e]||`-`)}</span>
        </div>`).join(``)}
    </div>`;O({title:`LKPD Virtual: ${t.namaLengkap}`,icon:`edit_note`,bodyHtml:i,confirmText:`Tutup`,cancelText:null,wide:!0})}function H(){let e=document.getElementById(`teacher-remediation-list`);if(!e)return;let t=Object.values(z()).filter(e=>e.summary.failed.length>0).map(e=>({...e.record,failedTests:e.summary.failed}));if(!t.length){e.innerHTML=`<div class="p-4 text-xs text-slate-400 font-mono text-center">${L.records.length?`Seluruh siswa telah tuntas mencapai KKM!`:`Belum ada data nilai siswa.`}</div>`;return}let n=new Set(_().filter(e=>!e.read).map(e=>e.toUid));e.innerHTML=t.map(e=>{let t=L.progressMap[e.userId];t&&T(t,e.userId);let r=e.failedTests.map(e=>`Uji ${e.no} (${e.best})`).join(`, `),i=n.has(e.userId);return`
      <div class="p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between gap-2 text-xs">
        <div class="min-w-0">
          <div class="font-bold text-[#17324D] truncate">${p(e.namaLengkap)}</div>
          <div class="text-[10px] text-slate-500 font-mono">Nilai akhir: ${Number(e.score)||0}/100 • Belum tuntas: ${p(r)}</div>
        </div>
        <button type="button" data-remedial="${p(e.userId)}" class="px-2.5 py-1 rounded-lg ${i?`bg-emerald-600 hover:bg-emerald-700`:`bg-rose-600 hover:bg-rose-700`} text-white font-bold text-[10px] transition-all shrink-0 cursor-pointer">
          ${i?`Terkirim ✓`:`Kirim Remedial`}
        </button>
      </div>`}).join(``),e.querySelectorAll(`[data-remedial]`).forEach(e=>e.addEventListener(`click`,()=>U(e.dataset.remedial)))}async function U(e){let t=Object.values(z()).find(t=>t.record.userId===e);if(!t)return;let n=x(),r=await O({title:`Kirim Remedial ke ${t.record.namaLengkap}`,icon:`campaign`,message:`Pesan ini akan muncul di Dashboard Siswa saat siswa masuk ke akunnya.`,fields:[{name:`message`,label:`Pesan Remedial`,type:`textarea`,rows:4,required:!0,value:`Halo ${t.record.namaLengkap}, ${t.summary.failed.map(e=>`Uji Kompetensi ${e.no} (${e.title}) skormu ${e.best}`).join(`; `)} — belum mencapai KKM 75. Pelajari ulang materinya, lalu kerjakan ulang uji tersebut di menu Kuis & Evaluasi. Semangat!`}],confirmText:`Kirim Pesan`});if(!r)return;let i=m({toUid:e,toName:t.record.namaLengkap,fromName:n?n.namaLengkap:`Guru`,message:r.message,type:`remedial`});y&&!await be(i)?(E(`Pesan tersimpan di perangkat ini, tetapi gagal dikirim ke cloud. Periksa koneksi lalu coba lagi.`,`warning`),H()):(E(`Pesan remedial terkirim ke ${t.record.namaLengkap}.`,`success`,`campaign`),H())}function W(){let e=new URLSearchParams(window.location.search).get(`denied`);e&&E(`Halaman ${e} tidak tersedia untuk peranmu. Kamu diarahkan ke dashboard yang sesuai.`,`warning`,`lock_person`)}var G={users:[],search:``,role:`all`};async function Je(){let e=C([`admin`]);if(!e)return;document.querySelectorAll(`.user-display-name`).forEach(t=>{t.textContent=e.namaLengkap}),Z(),Q(),W();let t=document.getElementById(`admin-db-status`);t&&(t.innerHTML=y?`<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold"><span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Firebase Terkoneksi Aktif</span>`:`<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold"><span class="w-2 h-2 rounded-full bg-amber-500"></span> Mode Penyimpanan Lokal</span>`);let n=document.getElementById(`admin-users-desc`);n&&!y&&(n.innerHTML=`Daftar akun siswa, pengajar, dan administrator yang tersimpan di penyimpanan lokal Ruang Logika (setara koleksi <code>users</code>).`);let r=document.getElementById(`admin-user-search`);r&&r.addEventListener(`input`,()=>{G.search=r.value.trim().toLowerCase(),q()});let i=document.getElementById(`admin-user-filter-role`);i&&i.addEventListener(`change`,()=>{G.role=i.value,q()});let a=document.getElementById(`btn-admin-add-user`);a&&a.addEventListener(`click`,Xe),Ze(),await K()}async function K(){G.users=await N();let e=await M(),t=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=t)};if(t(`admin-stat-total-users`,`${G.users.length} Akun`),t(`admin-stat-total-quizzes`,`${e.length} Dokumen`),y){t(`admin-latency-label`,`Latensi Cloud Firestore`);try{let e=await de();t(`admin-latency`,e===null?`-`:`${e} ms`)}catch{t(`admin-latency`,`Gagal`)}}else{t(`admin-latency-label`,`Latensi Penyimpanan Lokal`);let e=ne();t(`admin-latency`,e===null?`-`:`${e.toFixed(2)} ms`)}t(`admin-rules-status`,`RBAC Aktif`),t(`admin-users-collection-badge`,`${G.users.length} dokumen`),t(`admin-progress-collection-badge`,`${e.length} dokumen`),t(`admin-storage-mode`,y?`Firebase + Lokal`:`Lokal (Browser)`),t(`admin-storage-size`,`${(ie()/1024).toFixed(1)} KB`);let n=S();t(`admin-sample-status`,n?`Termuat`:`Tidak ada`),t(`btn-admin-sample-text`,n?`Hapus Data Contoh Kelas`:`Muat Data Contoh Kelas`),q()}function q(){let e=document.getElementById(`admin-users-tbody`);if(!e)return;let t=x(),n=G.users.filter(e=>!(G.role!==`all`&&e.role!==G.role||G.search&&!`${e.namaLengkap} ${e.email}`.toLowerCase().includes(G.search))).sort((e,t)=>String(e.namaLengkap||``).localeCompare(String(t.namaLengkap||``),`id`,{sensitivity:`base`}));n.length?(e.innerHTML=n.map((e,n)=>{let r=e.role===`admin`?`bg-purple-100 text-purple-800 border-purple-200`:e.role===`guru`?`bg-blue-100 text-blue-800 border-blue-200`:`bg-teal-100 text-teal-800 border-teal-200`,i=e.status!==`nonaktif`,a=t&&t.uid===e.uid,o=[e.demo?`DEMO`:``,e.sample?`CONTOH`:``,e.imported?`IMPOR`:``,a?`ANDA`:``].filter(Boolean).map(e=>`<span class="font-label-md text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">${e}</span>`).join(` `);return`
      <tr class="border-b border-slate-100 hover:bg-slate-50 transition-colors text-xs">
        <td class="py-3.5 px-4 font-mono font-bold text-slate-400">${n+1}</td>
        <td class="py-3.5 px-4 font-bold text-[#17324D]">
          <div class="flex flex-col gap-0.5">
            <span>${p(e.namaLengkap)} ${o}</span>
            <span class="font-label-md text-[10px] text-slate-400 font-normal">${p(e.kelas||`-`)}</span>
          </div>
        </td>
        <td class="py-3.5 px-4 font-mono text-slate-600">${p(e.email)}</td>
        <td class="py-3.5 px-4">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${r} uppercase tracking-wider font-mono">${p(e.role)}</span>
        </td>
        <td class="py-3.5 px-4 font-mono text-slate-500">${p(A(e.createdAt))}</td>
        <td class="py-3.5 px-4">
          <div class="flex flex-col gap-0.5">
            <span class="inline-flex items-center gap-1 ${i?`text-emerald-700`:`text-rose-600`} font-bold">
              <span class="w-2 h-2 rounded-full ${i?`bg-emerald-500`:`bg-rose-500`}"></span> ${i?`Aktif`:`Nonaktif`}
            </span>
            <span class="font-label-md text-[10px] text-slate-400">${e.lastLogin?`Login: ${p(A(e.lastLogin))}`:`Belum pernah login`}</span>
          </div>
        </td>
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-1">
            <button type="button" data-user-action="edit" data-uid="${p(e.uid)}" title="Ubah data" class="p-1.5 rounded-lg hover:bg-surface-container-high text-primary cursor-pointer"><span class="material-symbols-outlined text-base">edit</span></button>
            <button type="button" data-user-action="password" data-uid="${p(e.uid)}" title="Reset kata sandi" class="p-1.5 rounded-lg hover:bg-surface-container-high text-primary cursor-pointer"><span class="material-symbols-outlined text-base">key</span></button>
            ${a?``:`
            <button type="button" data-user-action="toggle" data-uid="${p(e.uid)}" title="${i?`Nonaktifkan`:`Aktifkan`}" class="p-1.5 rounded-lg hover:bg-surface-container-high ${i?`text-amber-700`:`text-emerald-700`} cursor-pointer"><span class="material-symbols-outlined text-base">${i?`block`:`check_circle`}</span></button>
            <button type="button" data-user-action="delete" data-uid="${p(e.uid)}" title="Hapus akun" class="p-1.5 rounded-lg hover:bg-error-container/40 text-error cursor-pointer"><span class="material-symbols-outlined text-base">delete</span></button>`}
          </div>
        </td>
      </tr>`}).join(``),e.querySelectorAll(`[data-user-action]`).forEach(e=>{e.addEventListener(`click`,()=>Ye(e.dataset.userAction,e.dataset.uid))})):e.innerHTML=`<tr><td colspan="7" class="py-8 text-center text-slate-400 font-mono text-xs">Tidak ada pengguna yang cocok.</td></tr>`}var J=[`Kelas X-1`,`Kelas X-2`,`Kelas X-3`,`Kelas X-4`,`Kelas X-5`,`Kelas X-6`,`Kelas X-7`,`Kelas X-8`].map(e=>({value:e,label:e})),Y=[{value:`siswa`,label:`Siswa`},{value:`guru`,label:`Guru`},{value:`admin`,label:`Admin`}];async function X(e,t){if(e.firebase)try{await r(e.uid,t)}catch(e){return console.warn(`Gagal memperbarui pengguna di Firestore:`,e),E(`Gagal menyimpan ke Firebase: ${e.message||e}`,`error`),!1}return se(e.uid,t),!0}async function Ye(e,t){let n=c(t);if(n){if(e===`edit`){let e=await O({title:`Ubah Data: ${n.namaLengkap}`,icon:`manage_accounts`,fields:[{name:`namaLengkap`,label:`Nama Lengkap`,value:n.namaLengkap,required:!0},{name:`role`,label:`Peran`,type:`select`,value:n.role,options:Y},{name:`kelas`,label:`Kelas (untuk siswa)`,type:`select`,value:n.kelas,options:J.some(e=>e.value===n.kelas)?J:[{value:n.kelas||``,label:n.kelas||`-`},...J]}],validate:e=>{let n=x();return n&&n.uid===t&&e.role!==`admin`?`Kamu tidak dapat menurunkan peran akunmu sendiri.`:e.namaLengkap.trim().length<3?`Nama minimal 3 karakter.`:null}});if(!e)return;let r={namaLengkap:e.namaLengkap.trim(),role:e.role,kelas:e.role===`siswa`?e.kelas:e.role===`guru`?`Guru Informatika`:`Administrator Lab`};if(!await X(n,r))return;E(`Data ${r.namaLengkap} diperbarui.`,`success`)}else if(e===`password`){if(n.firebase){if(!await O({title:`Reset Kata Sandi: ${n.namaLengkap}`,icon:`key`,message:`Firebase akan mengirim tautan untuk membuat kata sandi baru ke ${n.email}. Pemilik akun membuka email tersebut lalu menetapkan sandinya sendiri.`,confirmText:`Kirim Email Reset`}))return;try{await xe(n.email),E(`Tautan reset kata sandi dikirim ke ${n.email}.`,`success`,`mail`)}catch(e){E(`Gagal mengirim email reset: ${e.message||e}`,`error`)}return}let e=await O({title:`Reset Kata Sandi: ${n.namaLengkap}`,icon:`key`,message:`Tetapkan kata sandi baru lalu sampaikan kepada pemilik akun.`,fields:[{name:`pass`,label:`Kata Sandi Baru`,type:`password`,required:!0,hint:`Minimal 6 karakter`},{name:`confirm`,label:`Ulangi Kata Sandi`,type:`password`,required:!0}],validate:e=>e.pass.length<6?`Kata sandi minimal 6 karakter.`:e.pass===e.confirm?null:`Konfirmasi kata sandi tidak sama.`,confirmText:`Simpan Sandi Baru`});if(!e)return;let r=await pe(t,e.pass);E(r.success?`Kata sandi ${n.namaLengkap} berhasil direset.`:r.error,r.success?`success`:`error`)}else if(e===`toggle`){let e=n.status===`nonaktif`?`aktif`:`nonaktif`;if(!await X(n,{status:e}))return;E(`Akun ${n.namaLengkap} ${e===`aktif`?`diaktifkan kembali`:`dinonaktifkan (tidak dapat login)`}.`,e===`aktif`?`success`:`warning`)}else if(e===`delete`){if(!await O({title:`Hapus Akun ${n.namaLengkap}?`,icon:`delete_forever`,message:n.firebase?`Profil, progres belajar, nilai kuis, dan pesan milik pengguna ini akan dihapus permanen dari Firestore dan tidak dapat dipulihkan. Email loginnya masih tercatat di Firebase Console › Authentication; hapus juga di sana bila email itu ingin dipakai mendaftar ulang.`:`Akun, progres belajar, dan seluruh nilai kuis milik pengguna ini akan dihapus permanen dari penyimpanan dan tidak dapat dipulihkan.`,confirmText:`Hapus Permanen`,danger:!0}))return;if(n.firebase)try{await he(t)}catch(e){E(`Gagal menghapus di Firebase: ${e.message||e}`,`error`);return}f(t),E(`Akun ${n.namaLengkap} telah dihapus.`,`info`)}await K()}}async function Xe(){let e=await O({title:`Tambah Pengguna Baru`,icon:`person_add`,fields:[{name:`namaLengkap`,label:`Nama Lengkap`,required:!0},{name:`email`,label:`Email`,type:`email`,required:!0},{name:`role`,label:`Peran`,type:`select`,value:`siswa`,options:Y},{name:`kelas`,label:`Kelas (untuk siswa)`,type:`select`,value:`Kelas X-1`,options:J},{name:`password`,label:`Kata Sandi Awal`,type:`password`,required:!0,hint:`Minimal 6 karakter. Sampaikan kepada pemilik akun.`}],validate:e=>e.password.length<6?`Kata sandi minimal 6 karakter.`:null,confirmText:`Buat Akun`});if(!e)return;let n;if(y)try{let t=await oe(e);ge(t),n={success:!0,user:t}}catch(e){n={success:!1,error:e.code===`auth/email-already-in-use`?`Email ini telah terdaftar.`:e.code===`auth/invalid-email`?`Format email tidak valid.`:e.message||String(e)}}else n=await t(e);n.success?(E(`Akun ${n.user.namaLengkap} (${n.user.role}) berhasil dibuat.`,`success`,`person_add`),await K()):E(n.error,`error`)}function Ze(){let t=s(),n=document.getElementById(`admin-code-guru`),r=document.getElementById(`admin-code-admin`);n&&(n.value=t.accessCodes.guru),r&&(r.value=t.accessCodes.admin),y&&_e().then(e=>{e?(n&&e.guru&&(n.value=e.guru),r&&e.admin&&(r.value=e.admin),w({accessCodes:{guru:e.guru,admin:e.admin}})):E(`Kode akses masih bawaan (GURU-RL-2026 / ADMIN-RL-2026). Segera ganti dan simpan kode baru di menu Status Penyimpanan.`,`warning`,`key`)}).catch(e=>console.warn(`Gagal memuat kode akses dari Firestore:`,e));let i=document.getElementById(`btn-admin-save-codes`);i&&i.addEventListener(`click`,async()=>{let e=(n.value||``).trim().toUpperCase(),t=(r.value||``).trim().toUpperCase();if(e.length<4||t.length<4)E(`Kode akses minimal 4 karakter.`,`warning`);else if(e===t)E(`Kode guru dan kode admin harus berbeda.`,`warning`);else{if(y)try{await ae({guru:e,admin:t})}catch(e){E(`Gagal menyimpan kode ke Firebase: ${e.message||e}`,`error`);return}w({accessCodes:{guru:e,admin:t}}),n.value=e,r.value=t,E(`Kode akses pendaftaran guru & admin disimpan.`,`success`,`key`)}});let a=document.getElementById(`btn-admin-sample`);a&&a.addEventListener(`click`,async()=>{if(S()){let t=e();E(`${t} akun data contoh beserta nilainya dihapus.`,`info`)}else{let e=l();E(`${e} siswa contoh dengan nilai & progres dimuat (ditandai CONTOH).`,`success`,`group_add`)}await K()});let c=document.getElementById(`btn-admin-export`);c&&c.addEventListener(`click`,()=>{let e=new Date().toISOString().slice(0,10);k(`cadangan-ruang-logika-${e}.json`,JSON.stringify(h(),null,2)),E(`Cadangan seluruh data diunduh. Simpan berkas ini dengan aman.`,`success`,`download`)});let d=document.getElementById(`btn-admin-import`);d&&d.addEventListener(`click`,async()=>{try{let e=await D();if(!e)return;if(e.type===`ruang-logika-backup`){let t=o(e);E(`Cadangan diimpor: ${t.users} akun, ${t.quiz} nilai kuis.`,`success`,`upload_file`)}else{let t=u(e);E(`Laporan ${t.nama} diimpor (${t.records} nilai kuis).`,`success`,`upload_file`)}await K()}catch(e){E(e.message||`Berkas tidak dapat diimpor.`,`error`)}});let f=document.getElementById(`btn-admin-reset`);f&&f.addEventListener(`click`,async()=>{await O({title:`Reset Seluruh Data Ruang Logika?`,icon:`delete_forever`,message:`Semua akun (kecuali akun demo yang dibuat ulang), progres belajar, nilai kuis, LKPD, dan pesan akan dihapus permanen dari browser ini. Unduh cadangan terlebih dahulu bila diperlukan.`,fields:[{name:`confirm`,label:`Ketik "RESET" untuk melanjutkan`,required:!0}],validate:e=>e.confirm.trim().toUpperCase()===`RESET`?null:`Ketik "RESET" dengan benar.`,confirmText:`Hapus Semua Data`,danger:!0})&&(le(),window.location.href=`login.html`)})}function Z(){let e=document.getElementById(`btn-toggle-sidebar`),t=document.getElementById(`dashboard-sidebar`),n=document.getElementById(`sidebar-overlay`);e&&t&&e.addEventListener(`click`,()=>{t.classList.toggle(`-translate-x-full`),n&&n.classList.toggle(`hidden`)}),n&&t&&n.addEventListener(`click`,()=>{t.classList.add(`-translate-x-full`),n.classList.add(`hidden`)})}function Q(){let e=document.querySelectorAll(`.sidebar-tab-btn`),t=document.querySelectorAll(`.tab-pane`);if(e.length===0||t.length===0)return;function n(n){if(!n)return;let r=n.replace(/^#/,``),i=document.getElementById(r);if(!i)return;t.forEach(e=>{e.classList.add(`hidden`),e.classList.remove(`active-tab`),e.style.display=`none`}),i.classList.remove(`hidden`),i.classList.add(`active-tab`),i.style.display=`flex`,e.forEach(e=>{let t=e.getAttribute(`data-tab-target`)||(e.getAttribute(`href`)?e.getAttribute(`href`).replace(/^#/,``):``);if(t===r||r===`tab-dashboard`&&(t===`tab-dashboard`||t===`dashboard`)){e.classList.add(`active`,`bg-primary-container`,`text-on-primary-container`,`font-bold`,`shadow-sm`),e.classList.remove(`text-on-surface-variant`,`font-semibold`);let t=e.querySelector(`.material-symbols-outlined`);t&&(t.className=`material-symbols-outlined text-lg text-secondary`)}else{e.classList.remove(`active`,`bg-primary-container`,`text-on-primary-container`,`font-bold`,`shadow-sm`),e.classList.add(`text-on-surface-variant`,`font-semibold`);let t=e.querySelector(`.material-symbols-outlined`);t&&(t.className=`material-symbols-outlined text-lg text-on-surface-variant`)}});let a=document.getElementById(`dashboard-sidebar`),o=document.getElementById(`sidebar-overlay`);a&&!a.classList.contains(`-translate-x-full`)&&window.innerWidth<1024&&(a.classList.add(`-translate-x-full`),o&&o.classList.add(`hidden`));let s=document.querySelector(`main`);s&&s.scrollTo({top:0,behavior:`smooth`})}e.forEach(e=>{e.addEventListener(`click`,t=>{let r=e.getAttribute(`data-tab-target`)||(e.getAttribute(`href`)?e.getAttribute(`href`).replace(/^#/,``):``);r&&r!==`logout`&&!e.classList.contains(`btn-logout-action`)&&(t.preventDefault(),n(r),window.history&&window.history.pushState&&window.history.pushState(null,null,`#${r}`))})}),document.querySelectorAll(`[data-tab-target]:not(.sidebar-tab-btn)`).forEach(e=>{e.addEventListener(`click`,t=>{let r=e.getAttribute(`data-tab-target`);r&&(t.preventDefault(),n(r),window.history&&window.history.pushState&&window.history.pushState(null,null,`#${r}`))})});let r=window.location.hash?window.location.hash.replace(/^#/,``):``;r&&document.getElementById(r)?n(r):n(`tab-dashboard`),window.addEventListener(`hashchange`,()=>{let e=window.location.hash?window.location.hash.replace(/^#/,``):``;e&&document.getElementById(e)&&n(e)})}function $(){document.getElementById(`student-dashboard-root`)&&Fe(),document.getElementById(`teacher-dashboard-root`)&&Ie(),document.getElementById(`admin-dashboard-root`)&&Je()}document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,$):$();export{je as n,Ae as t};