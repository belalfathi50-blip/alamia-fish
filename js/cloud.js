// الحفظ الأونلاين (Firebase من غير مكتبات). الجهاز هو الأساس، والتطبيق شغال من غير نت.
// صاحب الحسابات: بيرفع وينزل. حساب المشاهدة: بينزل بس، وفي مكان منفصل عن أي حسابات على جهازه
import{S,disk,hooks,sync,merge,setView,ro}from'./core.js';
import CFG from'./cloud-config.js';
export const on=!!CFG;
const K='alamia-cloud',KB='alamia-cloud-b',AUTH=CFG?.auth||'https://identitytoolkit.googleapis.com/v1',TOK=CFG?.token||'https://securetoken.googleapis.com/v1',
FS=CFG?.fs||'https://firestore.googleapis.com/v1',ROOT=`projects/${CFG?.projectId}/databases/(default)/documents/shops/alamia`;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
// st: {uid,mail,rt,role,cur:{t,name},ok,wipe}. base: بصمة كل سجل زي ما هو أونلاين، و'x' للممسوح
export const state=()=>on?get(K):null;
export const signed=()=>!!state()?.rt;
// لو خرج أو غيّر الحساب والتحديث شغال: نقف، علشان حسابات أحمد ما تنزلش على حسابات الجهاز نفسه
const same=st=>{const s=state();return!!s?.rt&&s.uid===st.uid&&s.role===st.role&&ro===(s.role==='view')},upd=(st,x)=>{if(state()?.uid===st.uid)put(K,{...state(),...x})};
let tok='',exp=0,first=true,run=null,again=false,tm=0,changed=()=>{};export let err='';
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return((b>>>0).toString(36)+(a>>>0).toString(36))};
const E=(code,status)=>Object.assign(new Error(code),{code,status});
async function call(url,body,h={}){let r;const c=new AbortController(),t=setTimeout(()=>c.abort(),25e3);
 try{r=await fetch(url,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'content-type':typeof body==='string'?'application/x-www-form-urlencoded':'application/json'}),...h},body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body),signal:c.signal,cache:'no-store'});
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=(Array.isArray(j)?j[0]:j)?.error;throw E(e?.status==='PERMISSION_DENIED'?'DENIED':e?.message||'HTTP',r.status)}return j}
 catch(e){throw e.code&&e.status?e:E('NET',0)}finally{clearTimeout(t)}}
async function token(st){if(tok&&Date.now()<exp)return tok;const j=await call(`${TOK}/token?key=${CFG.apiKey}`,`grant_type=refresh_token&refresh_token=${encodeURIComponent(st.rt)}`);
 tok=j.id_token;exp=Date.now()+(+j.expires_in-120)*1000;if(j.refresh_token&&j.refresh_token!==st.rt)upd(st,{rt:j.refresh_token});return tok}
const fs=async(st,path,body)=>{const h={authorization:'Bearer '+await token(st)};return call(`${FS}/${path}`,body,h)};

export const MSG={NET:'مفيش نت. جرب تاني لما النت يرجع',INVALID_LOGIN_CREDENTIALS:'الإيميل أو الباسورد غلط',INVALID_PASSWORD:'الإيميل أو الباسورد غلط',EMAIL_NOT_FOUND:'الإيميل أو الباسورد غلط',INVALID_EMAIL:'اكتب الإيميل صح',USER_DISABLED:'الحساب ده موقوف',DENIED:'الحساب ده مالوش صلاحية يشوف الحسابات'};
export const say=e=>MSG[e.code]||(/^TOO_MANY/.test(e.code)?'جربت كتير. استنى شوية وجرب تاني':e.code==='SAVE'?'مساحة الجهاز مش كفاية للحفظ':'الحفظ الأونلاين مش شغال دلوقتي، هيجرب تاني لوحده');
// بيرجع الدور من غير ما يغير حاجة على الجهاز، علشان الشاشة تسأل قبل الرفع
export async function login(mail,pass){const j=await call(`${AUTH}/accounts:signInWithPassword?key=${CFG.apiKey}`,{email:mail.trim(),password:pass,returnSecureToken:true});
 const s={uid:j.localId,mail:mail.trim(),rt:j.refreshToken};tok=j.idToken;exp=Date.now()+(+j.expiresIn-120)*1000;
 try{await fs(s,ROOT+'/own/me');s.role='own'}catch(e){if(e.status===404)s.role='own';else if(e.code==='DENIED'){await fs(s,ROOT+':runQuery',query(null,1));s.role='view'}else throw e}
 return s}
export async function start(s){const o=state();
 // نفس الحساب رجع دخل: نكمل من مكانه علشان تعديلاته وهو خارج تترفع
 if(o?.uid===s.uid&&o.role===s.role&&s.role==='own')put(K,{...o,...s});else{put(K,s);put(KB,{})}
 first=true;err='';if(s.role==='view')await setView(true,true);changed();return tick()}
export async function reset(mail){try{await call(`${AUTH}/accounts:sendOobCode?key=${CFG.apiKey}`,{requestType:'PASSWORD_RESET',email:mail.trim()})}catch(e){if(e.code!=='EMAIL_NOT_FOUND')throw e}}
export async function logout(){const st=state();tok='';err='';if(!st)return;if(st.role==='view'){localStorage.removeItem(K);localStorage.removeItem(KB);await setView(false,true)}else{const{rt,...x}=st;put(K,x)}changed()}

const query=(cur,limit)=>({structuredQuery:{from:[{collectionId:'r'}],orderBy:[{field:{fieldPath:'t'}},{field:{fieldPath:'__name__'}}],limit,...(cur?{startAt:{values:[{timestampValue:cur.t},{referenceValue:cur.name}],before:false}}:{})}});
async function pull(st,B){let cur=st.cur||null,ch=0;
 // أول مرة بعد الفتح نرجع دقيقة لورا، احتياطي لو سجلين اتكتبوا في نفس اللحظة من جهازين
 if(first&&cur)cur={t:new Date(Date.parse(cur.t)-6e4).toISOString(),name:ROOT+'/r/0'};
 for(;;){const a=(await fs(st,ROOT+':runQuery',query(cur,300))).filter(x=>x.document).map(x=>x.document);if(!a.length)break;
  if(!same(st))throw E('OUT',1);sync();const up=[],del=[],nb={};
  for(const d of a){const id=decodeURIComponent(d.name.split('/').pop()),f=d.fields,x=f.x?.booleanValue,s=f.j.stringValue,h=x?'x':hash(s),L=S.R[id],lh=L?hash(JSON.stringify(L)):'x';
   if(lh===h){nb[id]=h;continue}
   // اتعدل هنا ولسه ما اترفعش: تعديل الجهاز ده يكسب وهيترفع بعد كده
   if(st.role==='own'&&B[id]&&lh!==B[id])continue;
   nb[id]=h;if(x)del.push(id);else up.push(JSON.parse(s))}
  if((up.length||del.length)){if(!await merge(up,del))throw E('SAVE',1);ch=1}
  Object.assign(B,nb);const z=a.at(-1);cur={t:z.fields.t.timestampValue,name:z.name};if(!same(st))throw E('OUT',1);put(KB,B);upd(st,{cur});if(a.length<300)break}
 first=false;return ch}
async function push(st,B){const W=[];
 for(const id in S.R){const j=JSON.stringify(S.R[id]),h=hash(j);if(B[id]!==h)W.push([id,h,{j:{stringValue:j}}])}
 // المسح بيترفع بس لو صاحب الحسابات داس «امسح كل الحسابات» بنفسه، وبيفضل أونلاين متعلّم ممسوح
 const wipe=st.wipe;if(wipe)for(const id in B)if(B[id]!=='x'&&!S.R[id])W.push([id,'x',{x:{booleanValue:true}},1]);
 for(let i=0;i<W.length;i+=200){if(!same(st))throw E('OUT',1);const c=W.slice(i,i+200);
  await fs(st,`projects/${CFG.projectId}/databases/(default)/documents:commit`,{writes:c.map(([id,,fields,x])=>({update:{name:`${ROOT}/r/${id}`,fields},...(x?{updateMask:{fieldPaths:['x']}}:{}),updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]}))});
  for(const[id,h]of c)B[id]=h;put(KB,B)}
 if(wipe){const s=state();if(s.wipe===wipe)put(K,{...s,wipe:0})}}
async function once(){let st=state();if(!st?.rt)return;let B=get(KB)||{};sync();
 // سجلات كانت هنا وضاعت من غير مسح مقصود: الجهاز فقد بياناته، فنرجّع كله من الأونلاين
 if(!st.wipe&&Object.keys(B).some(id=>B[id]!=='x'&&!S.R[id])){B={};st={...st,cur:null};put(KB,B);put(K,st)}
 const ch=await pull(st,B);if(st.role==='own')await push({...state()},B);
 if(same(st))upd(st,{ok:Date.now()});return ch}
// دورة واحدة في المرة، حتى لو التطبيق مفتوح في صفحتين
export function tick(){if(!signed())return Promise.resolve();if(run){again=true;return run}
 const go=()=>once();run=(navigator.locks?navigator.locks.request(K,go):go()).then(()=>err='',async e=>{if(e.code==='OUT')return;err=say(e);
  if(['TOKEN_EXPIRED','USER_DISABLED','USER_NOT_FOUND','INVALID_REFRESH_TOKEN','DENIED'].includes(e.code)){const v=ro;await logout();err=v?'المشاهدة اتقفلت. لازم تدخل بالحساب تاني':'الحفظ الأونلاين وقف. ادخل بالحساب تاني'}})
  .finally(()=>{run=null;changed();if(again){again=false;soon()}});return run}
export const soon=(ms=1200)=>{clearTimeout(tm);tm=setTimeout(tick,ms)};
export async function boot(){if(on&&state()?.role==='view'&&signed())await setView(true)}
export function init(f){if(!on)return;changed=f;hooks.saved=()=>{if(signed())soon()};hooks.wiped=()=>{const s=state();if(s&&!ro)put(K,{...s,wipe:Date.now()})};
 const see=()=>document.visibilityState==='visible'&&tick();document.addEventListener('visibilitychange',see);addEventListener('online',see);setInterval(see,30e3);tick()}
