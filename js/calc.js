import{$,esc,num,lat,r2}from'./core.js';
/* الآلة الحاسبة */
const ard=t=>t.replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]).replace(/\./g,'٫'),nc=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:4});
function evalx(t){ // null = ناقصة، NaN = قسمة على صفر
 t=t.replace(/[+−×÷]+$/,'');const k=t.match(/\d*\.?\d+%?|\d+\.%?|[+−×÷]/g);if(!k)return null;let i=0,pct=false;
 const fac=()=>{let s=1;while(k[i]==='−'||k[i]==='+'){if(k[i]==='−')s=-s;i++}const w=k[i++];if(w==null)return NaN;pct=w.endsWith('%');return s*parseFloat(w)/(pct?100:1)},
 term=()=>{let v=fac(),one=pct;while(k[i]==='×'||k[i]==='÷'){const o=k[i++],b=fac();v=o==='×'?v*b:b===0?NaN:v/b;one=false}pct=one;return v};
 let v=term();while(k[i]==='+'||k[i]==='−'){const o=k[i++];let b=term();if(pct)b*=v;v=o==='+'?v+b:v-b}
 return Math.round(v*1e6)/1e6}
let X='',done=false,tgt=null,last=null,CH=[];try{CH=JSON.parse(localStorage.getItem('alamia-v1-calc'))||[]}catch(e){}
$('ck').innerHTML=['C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','00','.','='].map(k=>`<button data-k="${k}" class="${'÷×−+'.includes(k)?'op':k==='='?'eq':''}" ${k==='⌫'?'aria-label="مسح رقم"':k==='C'?'aria-label="مسح الكل"':''}>${k==='C'?'مسح':ard(k)}</button>`).join('');
function cshow(){const v=evalx(X);$('ce').textContent=ard(X);$('cr').textContent=v==null?'٠':isNaN(v)?'ما ينفعش على صفر':nc.format(v);$('ch').innerHTML=CH.map((c,i)=>`<button class="pill" data-h="${i}">${esc(ard(c.x)+'='+ard(String(c.v)).replace('-','−'))}</button>`).join('');$('ch').hidden=!CH.length;
 const e=tgt&&$(tgt);$('cput').hidden=!e||v==null||isNaN(v)||v<0;if(e)$('cput').textContent='حط الناتج في خانة '+(e.getAttribute('aria-label')||e.closest('label')?.firstChild.textContent||'')}
function ckey(k){const op='+−×÷'.includes(k);
 if(k==='C'){X='';done=false}else if(k==='⌫'){X=X.slice(0,-1);done=false}
 else if(k==='='){const v=evalx(X);if(v!=null&&!isNaN(v)&&/[+−×÷%]/.test(X)){const x=X.replace(/[+−×÷]+$/,'');if(CH[0]?.x!==x)CH=[{x,v},...CH].slice(0,10);try{localStorage.setItem('alamia-v1-calc',JSON.stringify(CH))}catch(e){}X=String(v).replace('-','−');done=true}}
 else{if(done&&!op&&k!=='%')X='';done=false;const cur=/[\d.]*$/.exec(X)[0];
  if(op){if(!X&&k!=='−')return;if(X==='−')return;X=X.replace(/[+−×÷]+$/,'')+k}
  else if(k==='%'){if(!cur)return;X+=k}
  else if(k==='.'){if(cur.includes('.'))return;X+=(cur?'':'0')+k}
  else{if(X.endsWith('%'))return;X+=k}}
 cshow()}
function copen(t){tgt=t;const e=t&&$(t),v=e&&num(e.value);X=v?String(v):'';done=!!v;cshow();$('cd').showModal()}
$('ck').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.k;if(k)ckey(k)});
$('ch').addEventListener('click',e=>{const i=e.target.closest('button')?.dataset.h;if(i!=null){X=String(CH[i].v).replace('-','−');done=true;cshow()}});
$('calc').onclick=()=>{tgt=null;cshow();$('cd').showModal()};$('cx').onclick=()=>$('cd').close();
$('ccopy').onclick=()=>{const v=evalx(X);if(v==null||isNaN(v))return;const b=$('ccopy');navigator.clipboard.writeText(String(v)).then(()=>b.textContent='اتنسخ',()=>b.textContent='ما اتنسخش');setTimeout(()=>b.textContent='انسخ الناتج',1500)};
$('cput').onclick=()=>{const v=evalx(X),e=$(tgt);if(e&&v!=null&&!isNaN(v)){e.value=String(r2(v));e.dispatchEvent(new Event('input',{bubbles:true}))}$('cd').close()};
$('cd').addEventListener('keydown',e=>{const k={'*':'×','x':'×','/':'÷','-':'−',Enter:'=',Backspace:'⌫',',':'.'}[e.key]||lat(e.key);if(/^[\d+−×÷%.=⌫]$/.test(k)){e.preventDefault();ckey(k)}});
$('form').addEventListener('focusin',e=>{if(e.target.inputMode==='decimal')last=e.target.id});
document.addEventListener('click',e=>{if(e.target.closest('[data-calc]'))copen(last&&$(last)&&$('form').contains($(last))?last:$('q0')?'q0':$('f-amt')?'f-amt':null)});
$('dlg').addEventListener('close',()=>last=null);
