// التشغيل والتنقل
import{$,S,disk,old,sync,tx,all,n,tm,today,addDays,esc}from'./core.js';
import*as L from'./ledger.js';import*as D from'./docs.js';import*as V from'./views.js';import*as Fm from'./forms.js';import*as Lk from'./lock.js';import*as Cl from'./cloud.js';import{ro}from'./core.js';import{mic}from'./voice.js';import'./calc.js';
export const ui={per:'m',from:addDays(today(),-30),to:today(),q:'',ct:'',fst:'',s:'',sk:'',more:10,voids:false};
export let note='';let ready=false,born=0,tt;const VER='٢٩';
export function toast(m,undo,lab,ms=6000){clearTimeout(tt);const t=$('toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent=lab||'تراجع';b.onclick=()=>{t.hidden=true;undo()};t.append(b)}t.hidden=false;tt=setTimeout(()=>t.hidden=true,ms)}
export const status=()=>`حالة الحفظ: مفتوح من ${navigator.standalone||matchMedia('(display-mode:standalone)').matches?'التطبيق':'المتصفح'}، ومحفوظ ${n(L.live('c').length)} عميل و${n(L.live('v').length)} فاتورة.<br>آخر حفظ: ${disk.ts>1?tm(disk.ts):'لسه مفيش'}. أول فتح من هنا: ${born?tm(born):'مش بيتحفظ'}. (نسخة ${VER})`;
const route=()=>decodeURIComponent(location.hash.slice(1)||'home').split('/');
export function go(h){if(location.hash==='#'+h)draw();else location.hash=h}
export function draw(){if(!ready||Lk.locked)return;const[p,id]=route(),[t,sub,body,back]=V.page(p,id);
 $('head').innerHTML=`<div class="top">${back?`<a class="back btn" href="#${esc(back)}">رجوع</a>`:''}<span style="display:flex;gap:8px;margin-inline-start:auto"><button class="back btn" data-x="mic">مايك</button>${p==='find'?'':'<a class="back btn" href="#find">بحث</a>'}</span></div>${t?`<h1>${t}</h1>`:''}${sub}`;
 $('main').innerHTML=(note&&!ro?`<div class="warn">${note}</div>`:'')+V.cloudBar()+body;
 document.querySelectorAll('nav a').forEach(a=>{const k=a.hash.slice(1),m={m:'c',st:S.R[id]?.k==='s'?'sup':'c',log:'set',alerts:'home',find:'home',add:'pd'}[p]||p,on=k===m||(k==='more'&&['stock','sup','exp','pd','close','set'].includes(m));on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})}
addEventListener('hashchange',()=>{ui.more=10;draw();scrollTo(0,0)});
function warn(){const ua=navigator.userAgent,ios=/iPhone|iPad/.test(ua);const w=priv=>{note=priv?'<b>إنت فاتح تصفح خاص (Private).</b> أي عميل تضيفه هيتمسح لما تقفل. افتح الموقع من Safari عادي.':ios&&!navigator.standalone?'<b>قبل ما تسجل أي عميل:</b> افتح الموقع في Safari، دوس زرار المشاركة، واختار «إضافة إلى الشاشة الرئيسية». وبعدها افتحه من الأيقونة بس، علشان الحسابات ما تضيعش.':'';if(note)draw()};
 if(ios&&navigator.storage?.getDirectory)navigator.storage.getDirectory().then(()=>w(),()=>w(true));else w()}
// ديون بتتضاف لوحدها مرة واحدة على كل جهاز. الموجود أو الممسوح قبل كده ما بيرجعش
const SEED='eyJkIjoiMjAyNi0xMi0yMyIsInAiOltbInBkLTEyMjMtMSIsItit2KfYqtmFIixbMTYwMF1dLFsicGQtMTIyMy0yIiwi2KjZhNin2YQiLFszNTAwLDQ1MF1dLFsicGQtMTIyMy0zIiwi2KfZiti02Kkg2YbYrNmFIixbMjUwXV1dfQ';
async function seed(x){try{if(localStorage.getItem('alamia-seed-1'))return;if(!x.best&&await disk.idb())return}catch(e){return} // لو قراءة الحسابات فشلت ما نكتبش فوقها
 const N=(V.addRecs(SEED)||[]).filter(p=>!p.old);if(!N.length||await tx(N.flatMap(p=>p.recs),'إضافة ديون شخصية',N.map(p=>p.name).join('، ')))try{localStorage.setItem('alamia-seed-1','1')}catch(e){}}
async function boot(){const x=await disk.read();
 if(x.best){S.R=x.best.R;disk.ts=x.best.ts;S.ver++;if(!x.a||!x.b||x.a.ts!==x.b.ts)await disk.write(x.best).catch(()=>{})}
 else{const o=(await old.read()).best;if(o&&Object.keys(o.R).length){const m=L.migrate(o.R);if(!await tx(m,'نقل الحسابات من النسخة القديمة',''))m.forEach(r=>S.R[r.id]=r)}}
 await seed(x);await Cl.boot();
 try{born=+localStorage.getItem('alamia-v1-born')||Date.now();localStorage.setItem('alamia-v1-born',born)}catch(e){born=0}
 ready=true;Lk.init(draw,()=>{toast('اتفتح، وكلمة السر القديمة اتشالت. اعمل واحدة جديدة');go('set')});draw();Cl.init(()=>{const a=document.activeElement;if(!$('dlg').open&&!(a?.matches('input,select,textarea')&&$('main').contains(a)))draw()});navigator.storage?.persist?.().catch(()=>{});warn();for(const w of[400,600,800])document.fonts?.load(w+' 28px Alexandria','سمك').catch(()=>{});
 const again=()=>{if(sync()&&!$('dlg').open)draw()};addEventListener('storage',again);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')again()});
 if(location.protocol==='https:')navigator.serviceWorker?.register('sw.js').catch(()=>{})}
async function exp(){const j=JSON.stringify(Object.values(S.R)),f=new File([j],'alamia-'+today()+'.json',{type:'application/json'});if(D.MOB&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return toast('النسخة اتحفظت')}catch(e){if(e.name==='AbortError')return}}D.save(f,'حسابات-العالمية-'+today()+'.json');toast('النسخة نزلت في التنزيلات')}
function imp(){if(ro)return;const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{let a;try{a=JSON.parse(await i.files[0].text());const N=x=>typeof x==='number'&&isFinite(x),ln=r=>Array.isArray(r.lines)&&r.lines.every(l=>l&&typeof l.i==='string'&&N(l.p)&&N(l.q)),D8=r=>/^\d{4}-\d\d-\d\d$/.test(r.d),ok={c:r=>r.name,s:r=>r.name,p:r=>r.name,q:r=>D8(r)&&N(r.amt)&&L.PT[r.type],r:r=>r.name,v:r=>D8(r)&&ln(r),b:r=>D8(r)&&ln(r),m:r=>D8(r)&&N(r.amt)&&L.TYPES[r.type],y:r=>D8(r)&&N(r.amt),e:r=>D8(r)&&N(r.amt),w:r=>D8(r)&&N(r.q),l:r=>N(r.at),x:()=>true};if(!Array.isArray(a)||!a.length||!a.every(r=>r&&typeof r.id==='string'&&ok[r.k]?.(r)))throw 0}catch(e){return toast('الملف ده مش نسخة من الحسابات')}
  if(a.some(r=>r.k==='v'&&!r.no))a=L.migrate(Object.fromEntries(a.map(r=>[r.id,r])));toast(await tx(a,'رجوع نسخة احتياطية','')?'النسخة رجعت':'ما اتحفظش، جرب تاني');draw()};i.click()}
const X={mic,out:()=>{if(confirm(ro?'تخرج من حسابات أحمد على الجهاز ده؟':'توقف الحفظ الأونلاين على الجهاز ده؟ الحسابات هتفضل على الجهاز.'))Cl.logout()},csync:()=>Cl.tick().then(()=>toast(Cl.err||'اتحدّث')),cpdf:k=>{const d=k?today():V.cday();return D.sharePdf(V.closing(d),'تقفيلة-'+d)},cprint:()=>D.print(V.closing(V.cday())),addp:async c=>{sync();const N=(V.addRecs(c)||[]).filter(x=>!x.old);if(!N.length)return draw();const ok=await tx(N.flatMap(x=>x.recs),'إضافة ديون شخصية من لينك',N.map(x=>x.name).join('، '));if(ok)go('pd');toast(ok?'اتضافوا':'ما اتحفظش، جرب تاني')},per:k=>{ui.per=k;draw()},ct:k=>{ui.ct=k;draw()},sk:k=>{ui.sk=k;draw()},fst:k=>{ui.fst=k;if(route()[0]!=='v'){ui.per='a';go('v')}else draw()},more:()=>{ui.more+=10;draw()},voids:()=>{ui.voids=!ui.voids;draw()},exp,imp,
 pdf:i=>D.sharePdf(D.vdoc(S.R[i]),'فاتورة-'+S.R[i].no,()=>D.markSent(S.R[i],'PDF').then(draw)),print:i=>D.print(D.vdoc(S.R[i])),mpdf:i=>D.sharePdf(D.mdoc(S.R[i]),'إيصال-'+S.R[i].no,()=>D.markSent(S.R[i],'PDF').then(draw)),
 spdf:i=>D.sharePdf(D.sdoc(S.R[i],...V.rng()),'كشف-حساب-'+today()),sprint:i=>D.print(D.sdoc(S.R[i],...V.rng())),rpdf:k=>D.sharePdf(V.report(k),'تقرير-'+today()),rprint:k=>D.print(V.report(k))};
document.addEventListener('click',e=>{const t=e.target,later=(r,ch)=>setTimeout(()=>D.markSent(r,ch).then(draw),400);let a;
 if(a=t.closest('[data-grp]')){const v=S.R[a.dataset.grp];D.toGroup(S.R[v.t],D.msg(v));return later(v,'الجروب')}
 if(a=t.closest('[data-sent]')){const r=S.R[a.dataset.sent];D.going(S.R[r.t],r.k==='v'?D.msg(r):D.mmsg(r));return later(r,'واتساب')}
 if(a=t.closest('[data-mail]'))return later(S.R[a.dataset.mail],'إيميل');
 if(a=t.closest('[data-clwa]')){const m=V.closeMsg(a.dataset.clwa);a.href=D.waLink(V.boss,m);D.copy(m).then(ok=>{if(ok)toast('التقفيلة اتنسخت كمان. لو الرسالة ما ظهرتش كاملة، الصقها في الشات')});return D.going(V.boss,m)}
 if(a=t.closest('[data-stwa]')){const c=S.R[a.dataset.stwa];return D.going(c,D.smsg(c,...V.rng()))}
 const b=t.closest('button');if(!b||!ready||b.closest('dialog'))return;
 if(b.id==='add')Fm.open('v',route()[0]==='c'?route()[1]:undefined);else if(b.dataset.f)Fm.open(...b.dataset.f.split(':'));else if(b.dataset.x){const[k,v]=b.dataset.x.split(':');X[k](v)}});
const tip=e=>{const h=e.target.closest?.('.hit');if(!h)return;const s=h.closest('.ch');s.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));h.classList.add('on');s.querySelector('.tip').textContent=h.dataset.tip};for(const k of['pointerover','click','focusin'])document.addEventListener(k,tip);
document.addEventListener('input',e=>{const i=e.target;if(i.id==='q'){ui.q=i.value;$('g').innerHTML=V.cgrid()}else if(i.id==='s'){ui.s=i.value;$('res2').innerHTML=V.results()}});
document.addEventListener('change',e=>{const r=e.target.dataset?.r;if(r){ui[r]=e.target.value;draw()}});
boot();
