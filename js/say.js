// فهم الكلام: بيحوّل جملة زي «كشف حساب محمد يوم 15 ديسمبر» لشاشة وفترة. من غير متصفح علشان يتختبر لوحده
import{S,norm,iso,addDays,dt,n,qf,sum,r2}from'./core.js';import*as L from'./ledger.js';
const MON=['يناير','فبراير','مارس','ابريل','مايو','يونيو','يوليو','اغسطس','سبتمبر','اكتوبر','نوفمبر','ديسمبر'],
WD=[['الاحد','الحد'],['الاتنين','الاثنين'],['التلات','الثلاثاء','التلاتاء','الثلاثا'],['الاربع','الاربعاء','الاربعا'],['الخميس'],['الجمعه'],['السبت']],
U=['','واحد','اتنين','تلاته','اربعه','خمسه','سته','سبعه','تمانيه','تسعه','عشره','حداشر','اتناشر','تلتاشر','اربعتاشر','خمستاشر','ستاشر','سبعتاشر','تمنتاشر','تسعتاشر','عشرين'],W={ثلاثه:3,ثمانيه:8,تلاتين:30,ثلاثين:30,اول:1};
U.forEach((w,i)=>{if(w){W[w]=i;if(i<10)W[w+' وعشرين']=20+i}});W['واحد وتلاتين']=31;
const NUM='(?:\\d{1,2}|'+Object.keys(W).sort((a,b)=>b.length-a.length).join('|')+')',num=s=>/^\d/.test(s)?+s:W[s],pad=x=>String(x).padStart(2,'0'),
mk=(y,m,d)=>{const x=new Date(y,m-1,d);return x.getMonth()===m-1&&x.getDate()===d?iso(x):null};
const clean=t=>norm(t).replace(/[؟?!.,،:؛"«»]+(?=\s|$)|[؟?!،؛"«»]/g,' ').replace(/\s+/g,' ').trim();
// كل التواريخ في الجملة، والجملة من غيرها
export function dates(text,today){let s=' '+text+' ';const out=[],T=dt(today),Y=T.getFullYear(),M=T.getMonth()+1,B='(?<=\\s)',E='(?=\\s)',PRE='(?:(من|لحد|الي|لغايه|ل)\\s+)?(?:(ل)?(?:يوم|بتاريخ|تاريخ)\\s+)?';
 const take=(re,f)=>{s=s.replace(new RegExp(B+PRE+re+E,'g'),(m,p,l,...g)=>{const at=g[g.length-2],r=f(...g);if(!r)return m;out.push({at,pre:p||(l?'ل':''),r});return' '.repeat(m.length)})},one=d=>d&&[d,d],past=(y,m,d,yr)=>{let x=mk(y,m,d);if(x&&!yr&&x>today)x=mk(y-1,m,d);return x};
 take('(\\d{4})-(\\d{1,2})-(\\d{1,2})',(y,m,d)=>one(mk(+y,+m,+d)));
 take('(\\d{1,2})\\s*[/\\-.]\\s*(\\d{1,2})(?:\\s*[/\\-.]\\s*(\\d{4}|\\d{2}))?',(d,m,y)=>one(past(y?(+y<100?2000+ +y:+y):Y,+m,+d,y)));
 take(`(${NUM})\\s+(?:شهر\\s+)?(${MON.join('|')})(?:\\s+(\\d{4}))?`,(d,m,y)=>one(past(+y||Y,MON.indexOf(m)+1,num(d),y)));
 take(`(${NUM})\\s+شهر\\s+(${NUM})(?:\\s+(\\d{4}))?`,(d,m,y)=>one(past(+y||Y,num(m),num(d),y)));
 const month=(y,m)=>{const a=mk(y,m,1),b=iso(new Date(y,m,0));return a&&[a,b>today?today:b]};
 take(`شهر\\s+(${NUM}|${MON.join('|')})(?:\\s+(\\d{4}))?`,(m,y)=>{const k=MON.includes(m)?MON.indexOf(m)+1:num(m);return k<=12&&month(+y||(k>M?Y-1:Y),k)});
 take('(?:ال)?شهر (?:ده|دا|الحالي)',()=>month(Y,M));take('الشهر (?:اللي فات|الماضي)',()=>month(M===1?Y-1:Y,M===1?12:M-1));
 take('(?:(?:ال)?اسبوع (?:ده|دا)|اخر (?:اسبوع|7 ايام|سبع ايام))',()=>[addDays(today,-6),today]);
 take('(?:اول امبارح|اول امس)',()=>one(addDays(today,-2)));take('(?:امبارح|امس)',()=>one(addDays(today,-1)));take('(?:النهارده|انهارده|النهرده|اليوم|الليله)',()=>one(today));
 // أيام الأسبوع والأرقام لوحدها محتاجة كلمة «يوم» قبلها، علشان فيه ناس اسمها جمعة وخميس
 s=s.replace(new RegExp(B+`(?:(من|لحد|الي|لغايه)\\s+)?(ل)?يوم\\s+(?:(${WD.flat().join('|')})(?:\\s+اللي فات)?|(${NUM}))`+E,'g'),(m,p,l,w,d,at)=>{let r;if(w){const k=WD.findIndex(a=>a.includes(w));r=addDays(today,-((T.getDay()-k+7)%7))}else{const x=num(d);r=mk(Y,M,x);if(!r||r>today)r=mk(M===1?Y-1:Y,M===1?12:M-1,x)}if(!r)return m;out.push({at,pre:p||(l?'ل':''),r:[r,r]});return' '.repeat(m.length)});
 out.sort((a,b)=>a.at-b.at);let range=null;
 if(out.length>1){const a=out[0].r[0],b=out[out.length-1].r[1];range=a<=b?[a,b]:[b,a]}else if(out.length){const o=out[0];range=o.pre==='من'?[o.r[0],today]:['لحد','الي','لغايه'].includes(o.pre)?['',o.r[1]]:o.r}
 return{range,rest:s.replace(/\s+/g,' ').trim()}}
const lev=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]},sim=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length,1);
const STOP=new Set('عايز عاوز عايزه هات هاتلي هاتي جيب جيبلي وريني ورينى افتح افتحلي اعرض اعرف شوف طلع طلعلي لي من في ع عند بتاع بتاعت بتاعه كشف كشوف حساب حسابات الحساب حسابه عميل العميل للعميل مورد المورد للمورد تاجر فلان لو سمحت يا انا اللي كام عليه ليه يوم تاريخ بتاريخ الي لحد ل و صفحه خانه'.split(' '));
// أقرب أسماء للي اتقال. بيرجع مرتبين، والدرجة من ١
export function names(rest,kinds,pen=.2){const w=rest.split(' ').filter(x=>x&&!STOP.has(x)),out=[];if(!w.length)return out;
 const forms=x=>{const a=[x];if(/^لل./.test(x))a.push('ال'+x.slice(2),x.slice(2));else if(/^ل../.test(x))a.push(x.slice(1));return a};
 for(const r of Object.values(S.R)){if(!kinds.includes(r.k)||r.void)continue;const N=norm(r.name).split(' ').filter(Boolean),full=N.join('');let best=0,win=[];
  for(let i=0;i<w.length;i++)for(let k=1;k<=Math.min(N.length+2,w.length-i);k++){const cov=k/w.length;for(const q of forms(w.slice(i,i+k).join(''))){let v=sim(q,full);for(let j=1;j<N.length;j++)v=Math.max(v,sim(q,N.slice(0,j).join(''))*.9,sim(q,N.slice(j).join(''))*.85);v-=(1-cov)*pen;if(v>best+1e-9||(v>best-1e-9&&k>win.length)){best=v;win=w.slice(i,i+k)}}}
  if(best>=.62)out.push({r,v:best,win})}
 return out.sort((a,b)=>b.v-a.v)}
const PAGES=[[/ديون شخصي|الديون/,'pd'],[/مصاريف|مصروف/,'exp'],[/موردين/,'sup'],[/عملاء|زباين/,'c'],[/فواتير/,'v'],[/اصناف|اسعار/,'stock'],[/مطابق/,'rep/match'],[/تقارير|تقرير/,'rep'],[/اعدادات|كلمه السر/,'set'],[/راس المال|الرئيسي/,'home']];
// النتيجة: {go, range|day, label} أو {pick:[...]} أو {err}
export function parse(text,today){const s=clean(text);if(!s)return{err:'ما سمعتش حاجة'};
 let m=/فاتور[هة]\s+(?:رقم\s+)?(\d{3,})/.exec(s);if(m){const v=Object.values(S.R).find(r=>r.k==='v'&&r.no===+m[1]);return v?{go:'v/'+v.id,label:'فاتورة '+m[1]}:{err:'مفيش فاتورة رقم '+m[1]}}
 const{range,rest}=dates(s,today);if(/تقفيل/.test(s))return{go:'close',day:range?range[1]:today,label:'التقفيلة'};
 const stmt=/كشف|حساب/.test(rest)||!!range,kinds=/(^| )(ال|لل)?مورد( |$)/.test(rest)?['s']:/(^| )(ال|لل)?عميل( |$)/.test(rest)?['c']:['c','s','p'],
 to=r=>r.k==='p'?{go:'pd/'+r.id,label:r.name}:stmt?{go:'st/'+r.id,range,label:'كشف حساب '+r.name}:{go:(r.k==='c'?'c/':'sup/')+r.id,label:r.name},A=names(rest,kinds);
 const pg=PAGES.find(([re])=>re.test(rest));if(pg&&!(A[0]?.v>=.9))return{go:pg[1],range,label:''};
 if(!A.length)return{err:rest.split(' ').some(x=>x&&!STOP.has(x))?'ما لقيتش حد بالاسم ده':'قول اسم العميل أو المورد كمان'};
 const near=A.filter(x=>A[0].v-x.v<.08);if(near.length>1||A[0].v<.75)return{pick:(near.length>1?near:A).slice(0,6).map(x=>({...to(x.r),k:x.r.k,name:x.r.name}))};return to(A[0].r)}

// ===== المساعد: أسئلة بتفتح مكانها، وأوامر تسجيل. vague يعني مش متأكد، فالنموذج بيتفتح للمراجعة بدل ما يتنفذ =====
const V={صفر:0,واحد:1,واحده:1,اتنين:2,اثنين:2,تلاته:3,ثلاثه:3,تلات:3,تلت:3,اربعه:4,اربع:4,ربع_:4,خمسه:5,خمس:5,سته:6,ست:6,سبعه:7,سبع:7,تمانيه:8,ثمانيه:8,تمن:8,تسعه:9,تسع:9,عشره:10,عشر:10,حداشر:11,اتناشر:12,تلتاشر:13,اربعتاشر:14,خمستاشر:15,ستاشر:16,سبعتاشر:17,تمنتاشر:18,تسعتاشر:19,عشرين:20,تلاتين:30,ثلاثين:30,اربعين:40,خمسين:50,ستين:60,سبعين:70,تمانين:80,ثمانين:80,تسعين:90,ميه:100,مايه:100,مئه:100,ميتين:200,تلتميه:300,ربعميه:400,خمسميه:500,ستميه:600,سبعميه:700,تمنميه:800,تسعميه:900};
// «الف وخمسميه» = 1500، «خمسه ونص» = 5.5
export function digits(s){const out=[];let tot=0,cur=null,lit=false;const flush=()=>{if(cur!==null||tot){out.push(String(r2(tot+(cur||0))));tot=0;cur=null}};
 const T=s.replace(/(\d)[,](?=\d{3})/g,'$1').split(' ');
 for(let i=0;i<T.length;i++){const t=T[i],on=cur!==null||tot>0,b=on&&t[0]==='و'&&t.length>1?t.slice(1):null,x=b??t,num=/^\d+(\.\d+)?$/.test(x)?+x:Object.hasOwn(V,x)?V[x]:null;
  if((x==='الف'||x==='الاف'||x==='تلاف')&&(on||x==='الف')){tot+=(b?1:cur??1)*1000+(b?cur||0:0);cur=null;continue}if(x==='الفين'){tot+=2000+(cur||0);cur=null;continue}
  if(b&&(b==='نص'||b==='ربع')){cur=(cur||0)+(b==='نص'?.5:.25);continue}
  const r=(cur||0)%100;   // «سبعين وعشرين» رقمين، «خمسه وعشرين» رقم واحد
  if(num!==null&&!/^\d/.test(x)&&on&&b&&!lit&&num<1000&&(cur===null||(r===0&&num<100)||(r<10&&num>=20&&num<100&&num%10===0))){cur=(cur||0)+num;continue}if(num!==null&&b&&tot&&cur===null){cur=num;continue}
  if(num!==null){flush();cur=num;lit=/^\d/.test(x);continue}flush();out.push(t)}
 flush();return out.join(' ').replace(/(\d+) (كيلو|كجم) ونص(?= |$)/g,(m,a,u)=>`${a}.5 ${u}`)}
const CMD=new Set('سجل سجلي سجللي حط حطلي ضيف ضيفلي اكتب زود تحصيل حصلت استلمت قبضت خدت اخدت دفع دفعلي دفعت سدد سددت اديت ادي اديته صرفت مصاريف مصروف اشتريت شروه مشتريات جبت بعت بيع وجبه جديده جديد فاتوره جنيه جنيها الجنيه كيلو كجم جرام صندوق صناديق طاوله طوله طاولات قطعه قطع بسعر سعر الكيلو ب كاش نقدي تحويل بنك بنكي مبلغ فلوس ليا مني سلفت سلف رجعلي رجع اخد خد دفعه و باقي فاضل حسابه عليها ليها له لها كام قد ايه عليا علينا'.split(' '));
const UNIT={كيلو:'kg',كجم:'kg',جرام:'g',صندوق:'box',صناديق:'box',قطعه:'pc',قطع:'pc',طاوله:'tab',طوله:'tab',طاولات:'tab'},UN='('+Object.keys(UNIT).join('|')+')',N='(\\d+(?:\\.\\d+)?)',AT='(?:(?:الكيلو|سعر الكيلو)\\s+)?(?:ب|بسعر|سعر|سعره)\\s*';
const item=t=>{t=t.replace(/^و\s*/,'').trim();if(!t)return null;let b=null,v=0;for(const r of L.live('r')){const x=sim(t.replace(/ /g,''),norm(r.name).replace(/ /g,''));if(x>v){v=x;b=r}}if(v<.7&&/^و/.test(t))return item(t.slice(1));return v>=.7?{...b,sure:v>=.85}:{name:t}};
function lines(t,sell){const out=[];let s=' '+t.replace(/(جنيه|الجنيه|جنيها)/g,' ').replace(/ و(?=\d)/g,' ').replace(/\s+/g,' ').trim()+' ';
 const add=(i,q,u,p)=>{const r=item(i);if(!r)return;out.push({i:r.name,q,u:UNIT[u]||'kg',p:p||(sell&&r.p&&UNIT[u]!=='tab'?String(r.p):''),disc:''});if(!r.sure)out.vague=true};
 s=s.replace(new RegExp(`${N}\\s*${UN}?\\s+(?!${UN.replace('(','(?:')}\\s)([^\\d]+?)\\s+${AT}${N}(?=\\s)`,'g'),(m,q,u,i,p)=>(add(i,q,u,p),' '));
 s=s.replace(new RegExp(`([^\\d]+?)\\s+${N}\\s*${UN}?\\s+${AT}${N}(?=\\s)`,'g'),(m,i,q,u,p)=>(add(i,q,u,p),' '));
 s=s.replace(new RegExp(`${N}\\s*${UN}\\s+([^\\d]+?)(?=\\s+\\d|\\s*$)`,'g'),(m,q,u,i)=>(add(i,q,u,''),' '));return out}
const sup=x=>L.sbal(x.id),day=(R,today)=>!R||(R[0]===today&&R[1]===today)?'النهارده':R[0]===R[1]?'يوم '+R[0].split('-').reverse().slice(0,2).map(Number).join('/'):'في الفترة دي';
export function assist(text,today){const s=clean(text);if(!s)return{err:'ما سمعتش حاجة'};
 const{range,rest}=dates(s,today),[f,t]=range||[today,today],w=day(range,today),q=/(^| )(كام|قد ايه|مين|ايه)( |$)/.test(rest),has=re=>re.test(' '+rest+' '),g=n,z=digits(rest),plain=z.split(' ').filter(x=>x&&!/^\d/.test(x)&&!CMD.has(x)&&!CMD.has(x.replace(/^و/,''))).join(' '),
 who=k=>{const A=names(plain,k,0).filter(x=>x.v>=.75).sort((a,b)=>b.win.length-a.win.length||b.v-a.v);return A.filter(x=>x.win.length===A[0].win.length&&A[0].v-x.v<.08&&x.v>=A[0].v-.08)},
 choose=(A,mk)=>A.length===1?{...mk(A[0].r,A[0].win),...(A[0].v<.9?{vague:true}:{})}:{pick:A.slice(0,6).map(x=>({...mk(x.r,x.win),k:x.r.k,name:x.r.name}))},P=()=>L.pl(f,t);
 // ---- أسئلة ----
 if(/كشف|تقفيل/.test(rest)&&!has(/ (كام) /))return parse(text,today);
 if(has(/ (ناقص|عجز|نسيت) /)){const B=L.match(f,t).filter(x=>x.st!=='ok');return{ans:B.length?`فيه ${g(B.length)} صنف محتاج مراجعة ${w}: ${B.slice(0,5).map(x=>x.name+(x.st==='less'?` ناقص ${qf(x.diff)}`:x.st==='nosell'?' ما اتباعش':x.st==='nobuy'?' مالوش مشتريات':x.st==='more'?` زيادة ${qf(-x.diff)}`:'')).join('، ')}`:`مفيش ناقص ${w}`,go:'close',day:t}}
 if(has(/ راس (ال)?مال(ي)? /)){const c=L.capital();return{ans:`راس المال ${g(c.total)} جنيه${c.set?'':'، من غير النقدية علشان مش متسجلة'}`,go:'home'}}
 if(has(/ (كسبت|كسبنا|مكسب|المكسب|مكسبي|ربح|الربح|ارباح|الارباح|صافي) /)){const p=P();return{ans:`${p.net<0?'خسارة':'صافي الربح'} ${w} ${g(Math.abs(p.net))} جنيه${p.miss?'، بس فيه بيع من غير مشتريات فالرقم مش كامل':''}`,go:'close',day:t}}
 if(has(/ عد الكاش /))return{form:['cnt'],vals:{},label:'عدّ الكاش'};
 if(has(/ (الكاش|كاش|النقديه|نقديه|معايا) /)&&(q||rest.split(' ').length<3)){const m=L.money();return{ans:m.set?`معاك ${g(m.cash)} جنيه كاش${m.bank?`، وفي البنك ${g(m.bank)}`:''}`:'النقدية مش متسجلة لسه',go:'home'}}
 if(q){if(has(/ مين /)){const A=L.live('c').map(c=>[c.name,L.bal(c.id)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5);return{ans:A.length?'أكتر ناس عليهم: '+A.map(x=>`${x[0]} ${g(x[1])}`).join('، '):'مفيش حد عليه حاجة',go:'c'}}
  const A=who(/ مورد|المورد /.test(rest)?['s']:['c','s','p']);
  if(A.length)return choose(A,r=>{const b=r.k==='c'?L.bal(r.id):r.k==='s'?-sup(r):L.pbal(r.id);return{ans:b>0?`${r.name} عليه ${g(b)} جنيه`:b<0?`${r.name} ليه عندك ${g(-b)} جنيه`:`${r.name} حسابه خالص`,go:(r.k==='c'?'c/':r.k==='s'?'sup/':'pd/')+r.id}});
  if(has(/ (بعت|بعنا|مبيعات|المبيعات|البيع) /)){const p=P();return{ans:`المبيعات ${w} ${g(p.sales)} جنيه في ${g(p.count)} فاتورة`,go:'close',day:t}}
  if(has(/ (اشتريت|اشترينا|مشتريات|المشتريات) /))return{ans:`المشتريات ${w} ${g(sum(L.within(L.live('b'),f,t),L.btotal))} جنيه`,go:'close',day:t};
  if(has(/ (صرفت|صرفنا|مصاريف|المصاريف|مصروفات|المصروفات) /))return{ans:`المصاريف ${w} ${g(P().exp)} جنيه`,go:'exp'};
  if(has(/ (حصلت|حصلنا|تحصيل|التحصيل|دخل|دخلي) /))return{ans:`التحصيل ${w} ${g(P().got)} جنيه`,go:'close',day:t};
  if(has(/ (عليا|علينا|موردين|الموردين|للموردين|السوق) /))return{ans:`عليك للموردين ${g(L.stotal().owe)} جنيه`,go:'sup'};
  if(has(/ (ليا|لينا|عملاء|العملاء|الزباين) /))return{ans:`ليك عند العملاء ${g(sum(L.live('c'),c=>Math.max(0,L.bal(c.id))))} جنيه`,go:'c'}}
 // ---- تسجيل ----
 // المسح والإلغاء والتعديل مش بالصوت: بيفتح صفحة صاحب الحساب بس
 if(has(/ (الغي|الغاء|امسح|احذف|شيل|عدل|مش|ما|بلاش|ماتسجلش|متسجلش) /)&&!has(/ (النقديه|الكاش|سعر) /)){const A=who(['c','s','p']);return A.length?choose(A,r=>({go:(r.k==='c'?'c/':r.k==='s'?'sup/':'pd/')+r.id,label:r.name+'. المسح والتعديل بإيدك من هنا'})):{err:'المسح والتعديل بإيدك من صفحة الحساب'}}
 {const a=z.match(/\d+(\.\d+)?/g)||[];if(has(/ (النقديه|الكاش) /)&&a.length===1&&!q)return{form:['cash'],vals:{amt:a[0]},label:'النقدية'};
  if(has(/ (خلي|سعر|غير|عدل) /)&&has(/ سعر /)&&a.length===1&&!has(/ (بعت|اشتريت|وجبه|جبت) /)){const w=z.split(' ').filter(x=>!/^\d/.test(x)&&!['خلي','سعر','غير','عدل','الكيلو','كيلو','بيع','البيع','ب','الي','بقي','جنيه'].includes(x)).join(' '),r=w&&(x=>x.id?x:item(w.replace(/^ال/,'')))(item(w));if(r?.id)return{form:['r',r.id],vals:{p:a[0]},vague:!r.sure,label:'سعر '+r.name}}}
 const nw=/(?:^| )(عميل|زبون|مورد) جديد(?:ه)?(?: (?:اسمه|باسم))?(?: (.+))?$/.exec(rest);
 if(nw)return{form:[nw[1]==='مورد'?'s':'c'],vals:nw[2]?{name:nw[2]}:{},label:nw[1]+' جديد'};
 const amts=z.match(/\d+(\.\d+)?/g)||[],amt=amts.length?amts[amts.length-1]:'',bank=/تحويل|بنك|انستا|فودافون/.test(rest)?'bank':'cash',D=range?{d:f===t?f:today}:{},cut=win=>{let r=z;for(const x of win)r=(' '+r+' ').replace(' '+x+' ',' ').trim();return r.split(' ').filter(x=>x==='ب'||UNIT[x]||x==='بسعر'||x==='سعر'||x==='الكيلو'||!CMD.has(x)&&!STOP.has(x)).join(' ')};
 const two=amts.length>1?{vague:true}:{};
 const deal=(k,A,label)=>{const mk=(r,win)=>{const l=lines(cut(win),k==='v');return{form:k==='v'?['v',r?.id]:['b',undefined,r?.id],vals:{...D,...(l.length?{lines:[...l]}:{})},...(l.vague?{vague:true}:{}),label:label+(r?' '+r.name:'')}};return A.length?choose(A,mk):mk(null,[])};
 if(has(/ (اشتريت|اشترينا|شروه|مشتريات|جبت) /))return deal('b',who(['s']),'مشتريات من');
 if(has(/ (بعت|بعنا|بيع|وجبه|فاتوره) /)&&!/فاتوره (رقم )?\d/.test(rest))return deal('v',who(['c']),'وجبة');
 if(has(/ (سلفت|سلف|رجعلي) /)||has(/ (اخد|خد) مني /)){const back=has(/ رجعلي /),A=who(['p']);if(A.length)return choose(A,r=>({form:['q',r.id,back?'back':'lend'],vals:{...D,amt},...two,label:'دين شخصي '+r.name}));if(!back)return{form:['p'],vals:{...D,amt,name:plain},vague:true,label:'شخص جديد'};const C=who(['c']);if(C.length)return choose(C,r=>({form:['m',r.id],vals:{...D,amt,type:bank},...two,label:'تحصيل من '+r.name}))}
 const col=has(/ (تحصيل|حصلت|استلمت|قبضت|خدت|اخدت|دفعلي) /)||has(/ (دفع|سدد) /),pay=has(/ (دفعت|سددت|اديت|ادي) /);
 if(col&&!pay){const A=who(['c']);return A.length?choose(A,r=>({form:['m',r.id],vals:{...D,amt,type:bank},...two,label:'تحصيل من '+r.name})):{form:['m'],vals:{...D,amt,type:bank},...two,label:'تحصيل'}}
 if(pay||has(/ (دفعه) /)){const A=who(['s']);if(A.length)return choose(A,r=>({form:['y',r.id],vals:{...D,amt,type:bank},...two,label:'دفعة لـ '+r.name}))}
 if((pay||has(/ (صرفت|مصاريف|مصروف) /))&&amt){const E=[],re=/(\d+(?:\.\d+)?)([^\d]*)/g,pre=/^[^\d]*/.exec(z)[0],tidy=x=>x.split(' ').map(y=>y.replace(/^و(?=.{3})/,'')).filter(y=>y&&y!=='علي'&&!CMD.has(y)&&!STOP.has(y)).join(' ');let m;const first=tidy(pre);
  if(first){let name=first;for(const y of z.slice(pre.length).match(/\d+(?:\.\d+)?[^\d]*/g)){const[,a,b]=/^(\d+(?:\.\d+)?)(.*)$/.exec(y);E.push([name,a]);name=tidy(b)||'أخرى'}}else while(m=re.exec(z))E.push([tidy(m[2])||'أخرى',m[1]]);
  return{form:['e'],vals:{...D},exp:E,label:'مصاريف'}}
 return parse(text,today)}
