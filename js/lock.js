// كلمة سر للتطبيق على الجهاز ده. محفوظ منها بصمة بس، ومش بتدخل في النسخة الاحتياطية.
// قفل للشاشة، مش تشفير: الحسابات نفسها بتفضل محفوظة على الجهاز زي ما هي
import{S,lat,esc,n}from'./core.js';
const K='alamia-lock',KT='alamia-lock-try',hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),norm=p=>lat(p).trim(),IDLE=3*60e3;
export let locked=false;let onOpen=()=>{},away=0;
export const get=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}};
async function mark(p,salt,it){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(norm(p)),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:it},k,256))}
export const check=async p=>{const l=get();return!l||await mark(p,l.salt,l.it)===l.h};
export async function setPw(p,hint){const salt=hex(crypto.getRandomValues(new Uint8Array(16))),it=200000;localStorage.setItem(K,JSON.stringify({salt,it,h:await mark(p,salt,it),hint}));localStorage.removeItem(KT)}
export const clear=()=>{localStorage.removeItem(K);localStorage.removeItem(KT)};
const tries=()=>{try{return JSON.parse(localStorage.getItem(KT))||{c:0,t:0}}catch(e){return{c:0,t:0}}},wait=()=>{const t=tries();return t.c>=5?Math.ceil((t.t+30e3-Date.now())/1000):0},
fail=()=>{const t=tries();localStorage.setItem(KT,JSON.stringify({c:t.c>=5?5:t.c+1,t:Date.now()}))};
let dlg;
function open(){locked=false;localStorage.removeItem(KT);document.body.classList.remove('lk');dlg.close();dlg.innerHTML='';onOpen()}
export function lock(){if(!get()||locked)return;locked=true;document.getElementById('vd')?.close();document.body.classList.add('lk');
 if(!dlg){dlg=document.createElement('dialog');dlg.id='lock';dlg.setAttribute('aria-label','كلمة السر');document.body.append(dlg);dlg.addEventListener('cancel',e=>e.preventDefault());dlg.addEventListener('close',()=>{if(locked)dlg.showModal()})}
 const h=get().hint;
 dlg.innerHTML=`<form autocomplete="off"><h2>العالمية للأسماك</h2><label>كلمة السر<input class="in" type="password" id="lkp" autocomplete="current-password"></label><p class="red" id="lke" role="alert" style="margin:0" hidden></p><button class="btn">افتح</button><details class="ext"><summary>نسيت كلمة السر؟</summary><div>${h?`<p style="margin:0">التلميح: <b>${esc(h)}</b></p>`:''}<p class="mut" style="margin:0">تقدر تفتح بآخر ملف «احفظ نسخة» من الحسابات دي. الملف بيثبت إنك صاحبها بس، ومش بيغير فيها حاجة.</p><label>ملف النسخة<input class="in" type="file" id="lkf" accept=".json,application/json"></label></div></details></form>`;
 const err=m=>{const x=dlg.querySelector('#lke');x.textContent=m;x.hidden=false},inp=dlg.querySelector('#lkp');let busy=false;
 dlg.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;const w=wait();if(w>0)return err(`جربت كتير. استنى ${n(w)} ثانية`);busy=true;let ok=false;try{ok=await check(inp.value)}catch(x){}busy=false;if(ok)return open();fail();inp.value='';err('كلمة السر غلط');inp.focus()});
 // لازم الملف يكون فيه أغلب العملاء والموردين اللي على الجهاز
 dlg.querySelector('#lkf').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;let a;try{a=JSON.parse(await f.text())}catch(x){}
  const mine=Object.values(S.R).filter(r=>'cs'.includes(r.k)),ids=new Set(Array.isArray(a)?a.map(r=>r?.id):[]),hit=mine.filter(r=>ids.has(r.id)).length;
  if(!mine.length||hit*2<mine.length||!hit){e.target.value='';return err('الملف ده مش نسخة من الحسابات اللي هنا')}clear();open();forgot()});
 dlg.showModal();inp.focus()}
let forgot=()=>{};
export function init(opened,reset){onOpen=opened;forgot=reset;lock();
 // يقفل لوحده لو سبت التطبيق ٣ دقايق
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')away=Date.now();else if(away&&Date.now()-away>IDLE)lock()})}
