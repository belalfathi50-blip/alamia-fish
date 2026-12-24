// أدوات عامة + الحفظ
export const $=i=>document.getElementById(i),
esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
r2=x=>Math.round((+x+Number.EPSILON)*100)/100||0,r3=x=>Math.round(+x*1000)/1000||0,
lat=s=>String(s??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776),
num=s=>{s=lat(s).replace(/٫/g,'.').replace(/[,٬\s]/g,'');return s===''||!isFinite(s)?null:+s},
iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),
today=()=>iso(new Date()),
dt=s=>{const[a,b,c]=String(s).split('-');return new Date(+a,b-1,+c||1)},
addDays=(s,k)=>{const d=dt(s);d.setDate(d.getDate()+k);return iso(d)},
uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),
str=x=>x==null?'':String(x),
sum=(a,f)=>a.reduce((x,y)=>x+(+f(y)||0),0);
const nf=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}),nq=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:3}),ni=new Intl.NumberFormat('ar-EG',{useGrouping:false});
export const n=x=>nf.format(r2(x)).replace('؜',''),qf=x=>nq.format(r3(x)).replace('؜',''),no=x=>ni.format(x),
fd=(s,o)=>new Intl.DateTimeFormat('ar-EG-u-ca-gregory',o||{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(dt(s)),
ds=s=>fd(s,{day:'numeric',month:'long'}),dn=s=>fd(s,{day:'numeric',month:'numeric',year:'numeric'}),
tm=t=>new Intl.DateTimeFormat('ar-EG-u-ca-gregory',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}).format(new Date(t)),
norm=s=>lat(s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ْـ٬]/g,'').toLowerCase().trim();

// R: كل السجلات بالـ id. ver بيزيد مع كل تغيير علشان الحسابات المحفوظة مؤقتًا تتجدد
export const S={R:{},ver:0};
export const all=k=>Object.values(S.R).filter(r=>r.k===k).sort((a,b)=>(a.d||'').localeCompare(b.d||'')||a.at-b.at);

// نسختين على الجهاز (localStorage و IndexedDB)، وبنفتح الأحدث
export function makeDisk(KEY,slot){return{ts:0,q:Promise.resolve(),
 ls(){try{const R=JSON.parse(localStorage.getItem(KEY));return R&&{ts:+localStorage.getItem(KEY+'-ts')||1,R}}catch(e){return null}},
 db(){return this.d??=new Promise((ok,no)=>{const o=indexedDB.open('alamia',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onsuccess=()=>ok(o.result);o.onerror=()=>no(o.error);setTimeout(()=>no(new Error('timeout')),3000)})},
 async idb(v){const d=await this.db();return new Promise((ok,no)=>{const t=d.transaction('kv',v?'readwrite':'readonly',v?{durability:'strict'}:{}),s=t.objectStore('kv'),q=v?s.put(v,slot):s.get(slot);t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})},
 async read(){const a=this.ls();let b=null;try{b=await this.idb()}catch(e){}return{best:!a?b:!b?a:b.ts>a.ts?b:a,a,b}},
 async write(m){let ok=0;try{localStorage.setItem(KEY,JSON.stringify(m.R));localStorage.setItem(KEY+'-ts',m.ts);ok++}catch(e){}
  const w=this.q.then(()=>this.idb(m)).then(()=>ok++);this.q=w.catch(()=>{});await this.q;if(!ok)throw new Error('save')}}}
const mine=makeDisk('alamia-v2','data2'),view=makeDisk('alamia-view','view');
export let disk=mine,ro=false;export const hooks={saved(){},wiped(){}};
export const old=makeDisk('alamia-v1','data');

// وضع المشاهدة: حسابات صاحب الشغل بتتحفظ في مكان لوحدها، وحسابات الجهاز نفسه ما بتتلمسش. fresh بيفضّي نسخة المشاهدة
export async function setView(v,fresh){if(fresh)await view.write({ts:view.ts=Date.now(),R:{}}).catch(()=>{});
 ro=v;disk=v?view:mine;const b=(await disk.read()).best;S.R=b?.R||{};disk.ts=b?.ts||0;S.ver++;document.body.classList.toggle('ro',v)}
// سجلات جاية من الأونلاين: تتحفظ كلها أو ما يتحفظش حاجة، ومن غير ما تتكتب في سجل المراجعة
export async function merge(up,del){sync();const back={};for(const r of up){back[r.id]=S.R[r.id];S.R[r.id]=r}for(const id of del){back[id]=S.R[id];delete S.R[id]}return commit(back)}

// لو صفحة تانية حفظت حاجة أحدث، ناخدها الأول
export function sync(){const m=disk.ls();if(m&&m.ts>disk.ts){disk.ts=m.ts;S.R=m.R;S.ver++;return true}return false}
// مسح كل حاجة والبداية من الأول، ومعاها بيانات النسخة القديمة. بترجع دالة التراجع، أو null لو ما اتحفظش
export async function wipe(){if(ro)return null;sync();const R=S.R,o=(await old.read()).best,put=async(x,y,w)=>{const ts=Math.max(Date.now(),disk.ts+1);await disk.write({ts,R:x});disk.ts=ts;S.R=x;S.ver++;if(w)hooks.wiped();if(o)await old.write({ts:ts,R:y}).catch(()=>{})};
 const l={id:uid(),k:'l',at:Date.now(),act:'مسح كل الحسابات والبداية من الأول',ref:''};
 try{await put({[l.id]:l},{},1);hooks.saved();return()=>put({...R,[l.id]:l},o?.R||{}).then(()=>hooks.saved())}catch(e){return null}}
// عملية واحدة: كل السجلات تتحفظ مع بعض أو ما يتحفظش حاجة. وكل عملية بتتكتب في سجل المراجعة
export async function tx(recs,act,ref){if(ro)return false;sync();const back={};
 const L=act?[{id:uid(),k:'l',at:Date.now(),act,ref:ref||''}]:[];
 for(const r of[...recs,...L]){back[r.id]=S.R[r.id];S.R[r.id]=r}
 const ok=await commit(back);if(ok)hooks.saved();return ok}
async function commit(back){
 S.ver++;const ts=disk.ts;disk.ts=Math.max(Date.now(),disk.ts+1);
 try{await disk.write({ts:disk.ts,R:JSON.parse(JSON.stringify(S.R))});return true}
 catch(e){for(const id in back)if(back[id])S.R[id]=back[id];else delete S.R[id];disk.ts=ts;S.ver++;return false}}
