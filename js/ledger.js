// المحاسبة كلها هنا: مفيش رصيد متخزن، كل الأرصدة بتتحسب من الحركات
import{S,all,r2,r3,sum,uid,iso,norm,qf}from'./core.js';
export const TYPES={cash:'دفعة نقدية',bank:'تحويل بنكي',disc:'خصم',ret:'مرتجع',adj:'تسوية حساب'},
CTYPES={rest:'مطعم',whole:'تاجر جملة',retail:'قطاعي',dist:'موزع'},UNITS={kg:'كجم',g:'جرام',box:'صندوق',pc:'قطعة'};
// الطاولة صندوق سمك (٣٠ لـ ٣٥ كيلو): بتتكتب بالعدد وسعر الطاولة، وبتتحسب بالكيلو باسم الصنف علشان تتوزع على العملاء
// tab عدد الطاولات، tp سعر الطاولة، q إجمالي الكيلو، p سعر الكيلو من غير تقريب علشان الإجمالي يطلع مظبوط
export const isTab=s=>/^(طاوله|طوله|طاولات)\s+\S/.test(norm(s)),tabName=s=>isTab(s)?s.trim().replace(/^\S+\s+/,''):s.trim(),
tabLine=(tab,tp,w)=>({p:tab*tp/w,q:r3(w),u:'kg',tab,tp}),
price=l=>l.tab?l.tp:l.p,qty=(l,kgWord)=>l.tab?`${qf(l.tab)} طاولة (${qf(l.q)} كجم)`:qf(l.q)+(kgWord||(l.u&&l.u!=='kg')?' '+UNITS[l.u||'kg']:'');
export const live=k=>all(k).filter(r=>!r.void);
let memo={},mv=-1;
const once=(key,f)=>{if(mv!==S.ver){memo={};mv=S.ver}return memo[key]??=f()};
export const kg=l=>l.u==='g'?r3(l.q/1000):+l.q,           // السعر للكيلو حتى لو الوزن بالجرام
lineNet=l=>r2(l.p*kg(l)-(l.disc||0)),
subT=v=>r2(sum(v.lines,lineNet)),
total=v=>r2(subT(v)+(v.fees||0)-(v.disc||0)),
eff=m=>m.k==='v'?total(m):m.type==='adj'?r2(m.amt):-r2(m.amt);   // تأثير الحركة على رصيد العميل
export const entries=t=>once('e'+t,()=>[...live('v'),...live('m')].filter(r=>r.t===t).sort((a,b)=>a.d.localeCompare(b.d)||a.at-b.at)),
bal=t=>r2((S.R[t]?.open||0)+sum(entries(t),eff));
// توزيع الدفعات: المتحدد لفاتورة الأول، والباقي على الأقدم فالأقدم
export const settle=t=>once('s'+t,()=>{const E=entries(t),due=[],by={},open=+S.R[t]?.open||0;let credit=open<0?-open:0;
 if(open>0)due.push({id:'open',rem:open,paid:0});
 for(const e of E)if(eff(e)>0){const x={id:e.id,rem:eff(e),paid:0};due.push(x);by[e.id]=x}
 const left=[];
 for(const m of E){if(eff(m)>=0)continue;let a=-eff(m);for(const id in m.alloc||{}){const x=by[id];if(!x)continue;const k=r2(Math.min(m.alloc[id],x.rem,a));x.rem=r2(x.rem-k);x.paid=r2(x.paid+k);a=r2(a-k)}left.push(a)}
 for(let a of left){for(const x of due){if(a<=0)break;const k=r2(Math.min(a,x.rem));x.rem=r2(x.rem-k);x.paid=r2(x.paid+k);a=r2(a-k)}credit=r2(credit+a)}
 for(const x of due){if(credit<=0)break;const k=r2(Math.min(credit,x.rem));x.rem=r2(x.rem-k);x.paid=r2(x.paid+k);credit=r2(credit-k)}
 return{by,credit,open:due[0]?.id==='open'?due[0].rem:0}}),
inv=v=>v.void?{paid:0,rem:0,st:'void'}:(x=>({paid:x.paid,rem:x.rem,st:x.rem<=0?'full':x.paid>0?'part':'due'}))(settle(v.t).by[v.id]||{paid:0,rem:0}),
STAT={full:'مدفوعة بالكامل',part:'مدفوعة جزئيًا',due:'آجلة',void:'ملغية'};
// حساب الوجبة زي الدفتر: باقي قديم − التحصيل من ساعة آخر وجبة + الوجبة = الإجمالي
export function before(v){let o=+(S.R[v.t]?.open??v.op0)||0,pays=[];
 for(const x of entries(v.t)){if(x.id===v.id||x.id===v.repl||x.d>v.d||(x.d===v.d&&x.at>=v.at))continue;if(x.k==='v'){o+=eff(x)+sum(pays,eff);pays=[]}else if(!(v.repl&&x.with===v.repl))pays.push(x)}
 o=r2(o);return{o,pays,after:r2(o+sum(pays,eff))}}
export const stats=t=>once('c'+t,()=>{const E=entries(t),a=(...k)=>r2(sum(E.filter(e=>k.includes(e.type)),e=>e.amt)),V=E.filter(e=>e.k==='v');
 return{buy:r2(sum(V,total)),paid:a('cash','bank'),disc:a('disc'),ret:a('ret'),adj:a('adj'),count:V.length,last:V[V.length-1]}});
export function statement(t,from,to){const E=entries(t),open=r2((S.R[t]?.open||0)+sum(E.filter(e=>from&&e.d<from),eff));let run=open;
 const rows=E.filter(e=>(!from||e.d>=from)&&(!to||e.d<=to)).map(e=>({e,run:run=r2(run+eff(e))}));return{open,rows,close:run}}
// الموردين
export const btotal=b=>r2(sum(b.lines,l=>r2(l.p*kg(l)))+(b.fees||0)),
sent=t=>[...live('b'),...live('y')].filter(r=>r.t===t).sort((a,b)=>a.d.localeCompare(b.d)||a.at-b.at),
seff=r=>r.k==='b'?btotal(r):-r2(r.amt),sbal=t=>r2((S.R[t]?.open||0)+sum(sent(t),seff));
// إجمالي الموردين: اللي علينا لوحده، واللي دفعناه زيادة لوحده علشان ما يداريش الدين
export const stotal=()=>{const B=live('s').map(s=>sbal(s.id)),owe=r2(sum(B,b=>Math.max(b,0))),adv=r2(sum(B,b=>Math.max(-b,0)));return{owe,adv,net:r2(owe-adv)}};
export function sstatement(t,from,to){const E=sent(t),open=r2((S.R[t]?.open||0)+sum(E.filter(e=>from&&e.d<from),seff));let run=open;
 const rows=E.filter(e=>(!from||e.d>=from)&&(!to||e.d<=to)).map(e=>({e,run:run=r2(run+seff(e))}));return{open,rows,close:run}}
// ديون شخصية خارج الشغل: p شخص، q حركة. مالهاش أي تأثير على حسابات الشغل
export const PT={lend:'أخد مني',back:'رجّع لي'},peff=q=>q.type==='back'?-r2(q.amt):r2(q.amt),pbal=t=>r2(sum(live('q').filter(q=>q.t===t),peff)),
ptotal=()=>{const B=live('p').map(p=>pbal(p.id));return{owe:r2(sum(B,b=>Math.max(b,0))),adv:r2(sum(B,b=>Math.max(-b,0)))}};
// المخزن: الكمية والتكلفة من المشتريات والمبيعات
export const stock=()=>once('stock',()=>{const o={},g=i=>o[i]??={q:0,bq:0,bv:0,moves:0};for(const r of all('r'))g(r.id);
 for(const b of live('b')){const s=sum(b.lines,l=>l.p*kg(l));for(const l of b.lines){const x=g(l.id),v=l.p*kg(l);x.q+=kg(l);x.bq+=kg(l);x.bv+=v+(s?(b.fees||0)*v/s:0);x.moves++}}
 for(const v of live('v'))for(const l of v.lines)g(l.id).q-=kg(l);
 for(const m of live('m'))if(m.type==='ret')for(const l of m.lines||[])g(l.id).q+=kg(l);
 for(const w of live('w')){g(w.i).q+=w.q;g(w.i).moves++}
 for(const i in o){const x=o[i];x.q=r3(x.q);x.cost=x.bq>0?r2(x.bv/x.bq):S.R[i]?.buy??null;x.track=x.moves>0;x.val=x.track&&x.q>0&&x.cost!=null?r2(x.q*x.cost):0}return o});
// مطابقة الشرا بالبيع في فترة: مفيش تخزين، فأي فرق في الكمية يا إما بند ما اتكتبش يا إما عجز
export function match(f,t){const o={},g=(l,u=l.u==='g'?'kg':l.u||'kg')=>o[l.id+'|'+u]??={id:l.id,name:S.R[l.id]?.name||l.i,u,bq:0,bv:0,sq:0,sv:0,sup:new Set(),zero:0};
 for(const b of within(live('b'),f,t)){const s=sum(b.lines,l=>l.p*kg(l));for(const l of b.lines){const x=g(l),v=l.p*kg(l);x.bq+=kg(l);x.bv+=v+(s?(b.fees||0)*v/s:0);x.sup.add(b.t)}}
 for(const v of within(live('v'),f,t))for(const l of v.lines){const x=g(l);x.sq+=kg(l);x.sv+=lineNet(l);if(!l.p)x.zero++}
 const A=Object.values(o);return A.map(x=>{const diff=r3(x.bq-x.sq),mix=!(x.bq&&x.sq)&&A.some(y=>y!==x&&y.id===x.id);return{...x,sup:[...x.sup],bq:r3(x.bq),sq:r3(x.sq),bv:r2(x.bv),sv:r2(x.sv),diff,net:r2(x.sv-x.bv),lost:!mix&&diff>0&&x.bq?r2(diff*x.bv/x.bq):0,
  st:mix?'mix':!x.bq?'nobuy':!x.sq?'nosell':diff>0?'less':diff<0?'more':'ok'}})}
export const lcost=l=>l.c??stock()[l.id]?.cost??null;
export const within=(a,f,t)=>a.filter(r=>(!f||r.d>=f)&&(!t||r.d<=t));
export const pl=(f,t)=>once('pl'+f+t,()=>{const V=within(live('v'),f,t),M=within(live('m'),f,t),E=within(live('e'),f,t),ret=M.filter(m=>m.type==='ret');let miss=0,cost=sum(within(live('b'),f,t),btotal);
 // شرا وبيع في نفس اليوم: التكلفة هي مشتريات الفترة. صنف اتباع من غير مشتريات بياخد سعر الشراء المكتوب عليه، ولو مفيش يبقى الربح مش كامل
 for(const x of match(f,t))if(x.st==='nobuy'){const p=S.R[x.id]?.buy;if(p)cost+=x.sq*p;else miss++}
 const sales=r2(sum(V,total)),rets=r2(sum(ret,m=>m.amt)),md=r2(sum(M.filter(m=>m.type==='disc'),m=>m.amt)),exp=r2(sum(E,e=>e.amt));
 return{sales,rets,cost:r2(cost),exp,miss,md,disc:r2(md+sum(V,v=>(v.disc||0)+sum(v.lines,l=>l.disc||0))),got:r2(sum(M.filter(m=>m.type==='cash'||m.type==='bank'),m=>m.amt)),net:r2(sales-rets-md-cost-exp),count:V.length}});
export const nextNo=(k,first=1)=>Math.max(first-1,...all(k).map(r=>r.no||0))+1;
// المرتجع: صافي سعر الوحدة بعد خصم الصنف ونصيبه من خصم الفاتورة
export function returnable(v){const s=subT(v),R=live('m').filter(m=>m.type==='ret'&&m.v===v.id);
 return v.lines.map((l,ix)=>{const done=r3(sum(R,m=>sum((m.lines||[]).filter(x=>x.ix===ix),x=>x.q))),net=lineNet(l);return{ix,l,left:r3(l.q-done),unit:l.q?(net-(s?(v.disc||0)*net/s:0))/l.q:0}})}
export const findItem=name=>{const A=all('r').filter(r=>r.name===name.trim());return A.find(r=>!r.void)||A[0]};
// الفلوس: آخر رقم اتكتب باليد + حركات الفلوس اللي اتسجلت بعده (وبتاريخ يومه أو بعده)
export const money=()=>once('money',()=>{const c=S.R.cash;if(!c)return{cash:0,bank:0,set:false};const day=iso(new Date(c.at)),on=k=>live(k).filter(r=>r.at>c.at&&r.d>=day),o={cash:+c.amt||0,bank:+c.bank||0,set:true},add=(r,x)=>{o[r.type==='bank'?'bank':'cash']+=x};
 for(const m of on('m'))if(m.type==='cash'||m.type==='bank')add(m,m.amt);
 for(const y of on('y'))add(y,-y.amt);for(const e of on('e'))o.cash-=e.amt;
 for(const q of on('q')){const p=S.R[q.t];if(!p||q.at-p.at<100)continue;o.cash-=peff(q)}   // أول مبلغ مع تسجيل الشخص دين قديم، مش كاش خرج دلوقتي
 o.cash=r2(o.cash);o.bank=r2(o.bank);return o});
// من غير بضاعة: الشغل شرا وبيع في نفس اليوم ومفيش تخزين
export const capital=()=>once('cap',()=>{const m=money(),p=ptotal(),v={cash:m.cash,bank:m.bank,set:m.set,cust:r2(sum(live('c'),c=>bal(c.id))),pers:r2(p.owe-p.adv),sup:stotal().net};v.total=r2(v.cash+v.bank+v.cust+v.pers-v.sup);return v});
// نقل بيانات النسخة القديمة
export function migrate(R1){const out=[],it={},A=Object.values(R1);let no=1000,rn=0;
 for(const c of A.filter(r=>r.k==='c'))out.push({...c,type:c.type||'rest'});
 for(const v of A.filter(r=>r.k==='v').sort((a,b)=>a.d.localeCompare(b.d)||a.at-b.at)){
  if(v.paid)out.push({id:v.id+'p',k:'m',no:++rn,t:v.t,d:v.d,at:v.at-1,type:'cash',amt:v.paid,with:v.lines.length?v.id:undefined});
  if(!v.lines.length)continue;
  const lines=v.lines.map(l=>{const id=it[l.i]?.id||'i'+uid();it[l.i]={id,k:'r',name:l.i,p:l.p,unit:'kg',at:it[l.i]?.at||v.at};return{i:l.i,id,p:l.p,q:l.q,u:'kg'}});
  out.push({id:v.id,k:'v',no:++no,t:v.t,d:v.d,at:v.at,lines,sends:v.sent?[{at:v.at,ch:'واتساب'}]:[]})}
 return[...out,...Object.values(it)]}
