// نصوص واتساب، وملفات PDF، والمشاركة
import{$,S,n,qf,no,fd,ds,dn,lat,r2,tx,today,sum}from'./core.js';
import*as L from'./ledger.js';
import{toast}from'./app.js';
export const CO='الشركة العالمية لتجارة وتوزيع وتوريد الأسماك',OWN='المعلم أحمد محي',TEL='01116651173',WAP='01280656265',
MOB=/Android|iPhone|iPad/i.test(navigator.userAgent),TGT=MOB?'':'target="_blank" rel="noopener"',GL=/https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_\-\/]+/,
isG=c=>c?.to==='g',glink=c=>isG(c)?GL.exec(c.gl||'')?.[0]:null,lbl=c=>isG(c)?'جروب '+(c.grp||c.name):'واتساب',
mul=l=>n(l.p)+'\u200e×\u200e'+qf(l.q)+(l.u&&l.u!=='kg'?' '+L.UNITS[l.u]:'');
const sg=x=>(x<0?'− ':'+ ')+n(Math.abs(x)),END=['',`للتواصل مع ${OWN}:`,`تليفون: ${TEL}`,`واتساب: ${WAP}`];
// سطور الحساب: [العنوان، القيمة، نوع]
export function calcRows(v){const{o,pays,after}=L.before(v),T=L.total(v);return[['باقي قديم',n(o)],...pays.map(m=>[`${m.type==='cash'?'تحصيل':L.TYPES[m.type]} ${ds(m.d)}`,sg(L.eff(m)),'red']),
 ...(pays.length?[['الباقي بعد التحصيل',n(after),'s']]:[]),['الوجبة الجديدة','+ '+n(T),pays.length?'':'s'],['الإجمالي عليه',n(after+T),'t']]}
const extra=v=>[...(v.disc?[['خصم','− '+n(v.disc)]]:[]),...(v.fees?[['نقل وتحميل','+ '+n(v.fees)]]:[])];
export const msg=v=>[`*${CO}*`,OWN,'',`فاتورة رقم ${no(v.no)}: ${S.R[v.t]?.name}`,fd(v.d),'',...v.lines.map(l=>`${l.i}: ${mul(l)}${l.disc?` − خصم ${n(l.disc)}`:''} = ${n(L.lineNet(l))}`),...extra(v).map(x=>x[0]+': '+x[1]),'',...calcRows(v).map(([a,b,c])=>c==='t'?`*الإجمالي: ${b} جنيه*`:`${a}: ${b}`),...(v.due?[`ميعاد السداد: ${ds(v.due)}`]:[]),...(v.note?['',v.note]:[]),...END].join('\n');
const around=m=>{const r=L.statement(m.t,'','').rows.find(x=>x.e.id===m.id);return{b:r2(r.run-L.eff(m)),a:r.run}};
const mtitle=m=>m.type==='cash'||m.type==='bank'?'إيصال استلام':'إشعار '+L.TYPES[m.type];
export const mmsg=m=>{const x=around(m);return[`*${CO}*`,OWN,'',`${mtitle(m)} رقم ${no(m.no)}: ${S.R[m.t]?.name}`,fd(m.d),'',`الحساب قبلها: ${n(x.b)}`,`${L.TYPES[m.type]}: ${sg(L.eff(m))}`,`*الباقي: ${n(x.a)} جنيه*`,...(m.note?['',m.note]:[]),...END].join('\n')};
export const smsg=(c,f,t)=>{const s=L.statement(c.id,f,t);return[`*${CO}*`,OWN,'',`كشف حساب: ${c.name}`,`رصيد أول المدة: ${n(s.open)}`,...s.rows.map(({e,run})=>`${dn(e.d)} ${e.k==='v'?'فاتورة '+no(e.no):L.TYPES[e.type]}: ${sg(L.eff(e))} = ${n(run)}`),'',`*الرصيد النهائي: ${n(s.close)} جنيه*`,...END].join('\n')};

// لينكات واتساب: الرقم بيفتح على طول، والجروب بيتنسخله النص ويتفتح باللينك
export function waLink(c,text,web){let ph=isG(c)?'':lat(c?.phone).replace(/\D/g,'').replace(/^00/,'');if(/^01\d{9}$/.test(ph))ph='2'+ph;const t=encodeURIComponent(text);return MOB&&!web?`whatsapp://send?${ph?'phone='+ph+'&':''}text=${t}`:`https://wa.me/${ph}?text=${t}`}
export const gopen=c=>{const g=glink(c);return MOB?'whatsapp://chat?code='+g.split('/').filter(Boolean).pop():g};
export function copy(t){const a=document.createElement('textarea'),f=$('dlg').open?$('dlg'):document.body;a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;opacity:0';f.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok?Promise.resolve(true):Promise.resolve().then(()=>navigator.clipboard.writeText(t)).then(()=>true,()=>false)}
export function going(c,text){if(isG(c))toast('اختار جروب '+(c.grp||c.name)+' ودوس إرسال');
 if(MOB)setTimeout(()=>{if(document.visibilityState==='visible')toast('لو واتساب ما فتحش',()=>{const w=()=>location.href=waLink(c,text,true);if(navigator.share)navigator.share({text}).catch(e=>{if(e.name!=='AbortError')w()});else w()},'افتحه بطريقة تانية')},2500)}
export function toGroup(c,text){if(MOB)setTimeout(()=>{if(document.visibilityState==='visible')toast('لو الجروب ما فتحش',()=>{location.href=glink(c)},'افتحه بطريقة تانية')},3000);
 copy(text).then(ok=>toast(ok?'الفاتورة اتنسخت. في الجروب: دوس مطوّل، لصق، إرسال':'النسخ ما نفعش، استخدم الزرار الأخضر'))}
export const sentRec=(r,ch)=>({...S.R[r.id],sends:[...(S.R[r.id].sends||[]),{at:Date.now(),ch}]});
export const markSent=(r,ch)=>tx([sentRec(r,ch)],'فتح إرسال '+ch,(r.k==='v'?'فاتورة ':'إيصال ')+r.no);

// ===== PDF: بنرسم الصفحة (علشان العربي يطلع مظبوط) ونحطها في ملف PDF حقيقي =====
const W=1240,H=1754,P=80;
// D: {title, meta:[[k,v]], cols:[{t,w,n}], rows, foot, sums:[[k,v,kind]], secs:[{h,cols,rows,foot}], note}
export function render(D){const pages=[];let g,y;
 const T=(s,x,yy,o={})=>{g.font=`${o.b||400} ${o.s||28}px Alexandria, Tahoma, sans-serif`;g.fillStyle=o.c||'#06303d';g.textAlign=o.a||'right';g.direction='rtl';g.fillText(s,x,yy,o.m)},
 wrap=(s,w,sz,b)=>{g.font=`${b||400} ${sz}px Alexandria, Tahoma, sans-serif`;const out=[];for(const p of String(s).split('\n')){let l='';for(const k of p.split(' ')){const t=l?l+' '+k:k;if(l&&g.measureText(t).width>w){out.push(l);l=k}else l=t}out.push(l)}return out},
 lay=c=>{C=c;X=[];let x=W-P;const all=sum(c||[],k=>k.w);for(const k of c||[]){const w=(W-2*P)*k.w/all;X.push({r:x,w});x-=w}};let C,X;lay(D.cols);
 const page=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);pages.push(c);
  g.fillStyle='#00475a';g.fillRect(0,0,W,pages.length>1?96:236);
  if(pages.length>1){T(D.title,W-P,62,{b:600,c:'#fff',s:30});y=150}
  else{T(CO,W-P,82,{b:800,s:40,c:'#fff',m:W-2*P});T(OWN,W-P,136,{b:600,s:32,c:'#ffc3ad'});T(`تليفون ${TEL}   واتساب ${WAP}`,W-P,190,{s:26,c:'#c4e6ec'});
   y=306;T(D.title,W-P,y,{b:800,s:42});y+=58;for(const[k,v]of D.meta){const q=wrap(v,W-2*P-230,28,600);T(k,W-P,y,{c:'#47666f'});q.forEach((l,i)=>T(l,W-P-220,y+i*40,{b:600}));y+=q.length*44}y+=22}
  if(C)head()},
 head=()=>{g.fillStyle='#e3f3f5';g.fillRect(P,y-38,W-2*P,58);C.forEach((c,i)=>T(c.t,c.n?X[i].r-X[i].w+14:X[i].r-14,y,{b:600,s:25,a:c.n?'left':'right',m:X[i].w-20}));y+=66},
 row=(r,f)=>{const cs=r.map((c,i)=>wrap(c,X[i].w-26,26,f?800:400)),h=Math.max(...cs.map(c=>c.length))*38+22;if(y+h>H-130)page();
  if(f){g.fillStyle='#e3f3f5';g.fillRect(P,y-34,W-2*P,h)}cs.forEach((c,i)=>c.forEach((l,j)=>T(l,C[i].n?X[i].r-X[i].w+14:X[i].r-14,y+j*38,{s:26,b:f?800:C[i].n?600:400,a:C[i].n?'left':'right',m:X[i].w-20})));
  y+=h;g.fillStyle='#b9d8dd';g.fillRect(P,y-34,W-2*P,2)};
 page();for(const r of D.rows||[])row(r);if(D.foot)row(D.foot,1);y+=26;
 if(D.sums&&y+D.sums.length*54+60>H-130)page();
 for(const[k,v,t]of D.sums||[]){if(t==='t'){g.fillStyle='#00475a';g.fillRect(P,y-34,W-2*P,84);T(k,W-P-20,y+20,{b:800,s:34,c:'#fff'});T(v+' جنيه',P+20,y+20,{b:800,s:38,c:'#fff',a:'left'});y+=104}
  else{T(k,W-P-20,y+4,{c:t==='red'?'#a32c14':'#06303d'});T(v,P+20,y+4,{b:600,a:'left',c:t==='red'?'#a32c14':'#06303d'});y+=52}}
 for(const s of D.secs||[]){lay(null);y+=40;if(y+200>H-130)page();T(s.h,W-P,y,{b:800,s:34,c:'#00475a'});y+=66;if(s.ok){y-=30;continue}if(!s.rows.length){T('مفيش',W-P,y-8,{c:'#47666f'});y+=30;continue}lay(s.cols);head();for(const r of s.rows)row(r);if(s.foot)row(s.foot,1)}
 lay(null);
 if(D.prof){const h=130+D.prof.rows.length*52+110;y+=40;if(y+h>H-130)page();T('صافي ربح اليوم',W-P,y,{b:800,s:34,c:'#00475a'});y+=58;for(const[k,v]of D.prof.rows){T(k,W-P-20,y);T(v,P+20,y,{b:600,a:'left'});y+=52}
  g.fillStyle='#00475a';g.fillRect(P,y-26,W-2*P,92);T(D.prof.end[0],W-P-20,y+33,{b:800,s:38,c:'#fff'});T(D.prof.end[1]+' جنيه',P+20,y+33,{b:800,s:42,c:'#fff',a:'left'});y+=110;if(D.prof.note){T(D.prof.note,W-P,y,{s:26,c:'#a32c14'});y+=40}}
 if(D.note)for(const l of wrap(D.note,W-2*P,26)){if(y>H-130)page();y+=40;T(l,W-P,y,{s:26,c:'#47666f'})}
 pages.forEach((c,i)=>{g=c.getContext('2d');T(`صفحة ${no(i+1)} من ${no(pages.length)}`,W/2,H-46,{s:22,c:'#47666f',a:'center'})});return pages}
export function pdf(D){const pg=render(D),en=new TextEncoder(),parts=[],off=[];let len=0;const add=x=>{const b=typeof x==='string'?en.encode(x):x;parts.push(b);len+=b.length},obj=(i,s)=>{off[i]=len;add(`${i} 0 obj\n${s}\nendobj\n`)};
 add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pg.length}/Kids[${pg.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 pg.forEach((c,i)=>{const k=3+i*3,bin=atob(c.toDataURL('image/jpeg',.88).split(',')[1]),b=Uint8Array.from(bin,z=>z.charCodeAt(0)),s='q 595 0 0 842 0 0 cm /I Do Q';
  obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`);
  off[k+1]=len;add(`${k+1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`);add(b);add('\nendstream\nendobj\n');
  obj(k+2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
 const x=len,N=off.length;add(`xref\n0 ${N}\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'})}
export async function sharePdf(D,name,done){let f;try{f=new File([pdf(D)],name+'.pdf',{type:'application/pdf'})}catch(e){return toast('ملف الـ PDF ما اتعملش، جرب تاني')}
 if(MOB&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});done?.();return}catch(e){if(e.name==='AbortError')return}}save(f,name+'.pdf');toast('الملف نزل في التنزيلات')}
export function save(b,name){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
export async function print(D){const el=$('print');el.innerHTML='';for(const c of render(D)){const i=new Image();i.src=c.toDataURL('image/jpeg',.9);el.append(i);await i.decode().catch(()=>{})}window.print()}

export const vdoc=v=>{const i=L.inv(v);return{title:`فاتورة رقم ${no(v.no)}${v.void?' (ملغية)':''}`,meta:[['العميل',S.R[v.t]?.name||''],['التاريخ',fd(v.d)],...(v.due?[['ميعاد السداد',fd(v.due)]]:[])],
 cols:[{t:'الصنف',w:3},{t:'السعر',w:1.3,n:1},{t:'الكمية',w:1.6,n:1},...(v.lines.some(l=>l.disc)?[{t:'خصم',w:1.2,n:1}]:[]),{t:'الإجمالي',w:1.7,n:1}],
 rows:v.lines.map(l=>[l.i,n(l.p),qf(l.q)+' '+L.UNITS[l.u||'kg'],...(v.lines.some(l=>l.disc)?[l.disc?n(l.disc):'']:[]),n(L.lineNet(l))]),
 sums:v.void?[['إجمالي الفاتورة',n(L.total(v))]]:[...extra(v),...(extra(v).length?[['إجمالي الفاتورة',n(L.total(v))]]:[]),...calcRows(v)],note:v.note}};
export const mdoc=m=>{const x=around(m),A=Object.entries(m.alloc||{}).filter(([k])=>S.R[k]);return{title:`${mtitle(m)} رقم ${no(m.no)}`,meta:[['العميل',S.R[m.t]?.name||''],['التاريخ',fd(m.d)],['النوع',L.TYPES[m.type]],...(A.length?[['لفواتير',A.map(([k,a])=>`رقم ${no(S.R[k].no)} (${n(a)})`).join('، ')]]:[])],sums:[['الحساب قبلها',n(x.b)],[L.TYPES[m.type],sg(L.eff(m)),'red'],['الباقي',n(x.a),'t']],note:m.note}};
export const sdoc=(c,f,t)=>{const s=c.k==='s'?L.sstatement(c.id,f,t):L.statement(c.id,f,t),e2=c.k==='s'?L.seff:L.eff;return{title:'كشف حساب '+(c.k==='s'?'مورد':'عميل'),meta:[['الاسم',c.name],['الفترة',`من ${f?dn(f):'أول الحساب'} إلى ${dn(t||today())}`]],
 cols:[{t:'التاريخ',w:1.5},{t:'الحركة',w:2.4},{t:'عليه',w:1.4,n:1},{t:'له',w:1.4,n:1},{t:'الرصيد',w:1.5,n:1}],
 rows:[['','رصيد أول المدة','','',n(s.open)],...s.rows.map(({e,run})=>{const x=e2(e);return[dn(e.d),(e.k==='v'?'فاتورة ':e.k==='b'?'مشتريات ':L.TYPES[e.type]+' ')+no(e.no),x>=0?n(x):'',x<0?n(-x):'',n(run)]})],
 sums:[['الرصيد النهائي',n(s.close),'t']]}};
