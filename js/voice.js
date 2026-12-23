// المايك: بينفّذ الأوامر على طول ومعاها «تراجع». لو الأمر ناقص أو مش واضح بيفتح النموذج للمراجعة. ما بيمسحش حاجة
import{today,fd,n}from'./core.js';import{assist}from'./say.js';import{fill,exec}from'./forms.js';import{ui,go,draw,toast}from'./app.js';
const SR=()=>window.SpeechRecognition||window.webkitSpeechRecognition,q=s=>dlg.querySelector(s),KIND={c:'عميل',s:'مورد',p:'دين شخصي'};
let dlg,rec=null,run=0;
const say=(m,red)=>{const x=q('#vs');x.textContent=m;x.className=red?'red':'mut'};
const stop=()=>{run++;const r=rec;rec=null;q('#vm').setAttribute('aria-pressed','false');q('#vm').textContent='اتكلم';try{r?.abort()}catch(e){}};
const nums=t=>t.replace(/\d+(\.\d+)?/g,x=>n(+x));
function act(x,sure){stop();dlg.close();
 if(x.form){if(!sure||x.form[0]==='cnt'){fill(x.form,x.vals,x.exp);return toast('راجع وبعدها دوس حفظ')}
  return exec(x.form,x.vals,x.exp,(a,ref,undo)=>toast(`اتنفذ. ${a}: ${nums(ref)}`,()=>undo().then(ok=>{draw();toast(ok?'اترجع فيه':'ما رجعش، جرب تاني')}),'',20000))}
 if(x.range){ui.per='x';[ui.from,ui.to]=[x.range[0]||'2000-01-01',x.range[1]]}else if(x.go.startsWith('st/'))ui.per='a';
 if(x.day)ui.cd=x.day;go(x.go);
 if(x.ans)toast(x.ans);else if(x.label)toast(x.label+(x.day?' يوم '+fd(x.day):x.range?(x.range[0]===x.range[1]?' يوم '+fd(x.range[0]):` ${x.range[0]?'من '+fd(x.range[0])+' ':''}لحد ${fd(x.range[1])}`):''))}
// المتصفح بيدي كذا احتمال للجملة: ناخد أول واحد مفهوم
function handle(texts){const R=texts.map(t=>[t,assist(t,today())]),hit=R.find(r=>r[1].go||r[1].form)||R.find(r=>r[1].pick)||R[0];q('#vt').value=hit[0];q('#vp').innerHTML='';const r=hit[1];
 if(r.go||r.form)return act(r,hit===R[0]&&!r.vague);if(r.err)return say(r.err+'. جرب تاني أو اكتبها.',1);
 say('تقصد مين؟');r.pick.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='pill';b.textContent=`${x.name} (${KIND[x.k]})`;b.onclick=()=>act(x,hit===R[0]&&!x.vague);q('#vp').append(b)})}
function listen(){const C=SR();q('#vp').innerHTML='';if(!C){say('المايك مش شغال في المتصفح ده. دوس في الخانة واستعمل مايك الكيبورد.',1);return q('#vt').focus()}
 stop();const id=++run,r=rec=new C();let got=false,failed=false;r.lang='ar-EG';r.interimResults=true;r.maxAlternatives=4;
 q('#vm').setAttribute('aria-pressed','true');q('#vm').textContent='بسمعك… دوس للوقف';say('اتكلم دلوقتي');
 r.onresult=e=>{if(id!==run)return;const x=e.results[e.results.length-1];q('#vt').value=[...e.results].map(y=>y[0].transcript).join(' ');if(x.isFinal){got=true;const pre=[...e.results].slice(0,-1).map(y=>y[0].transcript).join(' ');stop();handle([...x].map(a=>(pre+' '+a.transcript).trim()))}};
 r.onerror=e=>{if(id!==run)return;failed=true;stop();say({'not-allowed':'المايك مقفول. اسمح للموقع يستعمل المايك من إعدادات المتصفح، أو اكتبها.','service-not-allowed':'المايك مش متاح هنا. دوس في الخانة واستعمل مايك الكيبورد.','no-speech':'ما سمعتش حاجة. دوس «اتكلم» وجرب تاني.',network:'المايك محتاج نت. اكتبها أو جرب تاني.','audio-capture':'مفيش مايك شغال على الجهاز.'}[e.error]||'المايك ما اشتغلش. جرب تاني أو اكتبها.',1)};
 r.onend=()=>{if(id!==run||got||failed)return;stop();const t=q('#vt').value.trim();t?handle([t]):say('ما سمعتش حاجة. دوس «اتكلم» وجرب تاني.',1)};
 try{r.start()}catch(e){stop();say('المايك ما اشتغلش. جرب تاني أو اكتبها.',1)}}
export function mic(){if(!dlg){dlg=document.createElement('dialog');dlg.id='vd';dlg.setAttribute('aria-label','المايك');
  dlg.innerHTML=`<form autocomplete="off"><h2>أؤمر، عايز إيه؟</h2><details class="ext"><summary>أقول له إيه؟</summary><div class="mut"><p style="margin:0"><b>يسجّل:</b> حصلت ٥٠٠ من محمد. دفعت ١٠٠٠ لعبد العليم. صرفت ٥٠ بنزين. بعت لمحمد ١٠ كيلو بلطي بـ ٩٠. اشتريت من عبد العليم ١٠٠ كيلو بلطي بـ ٧٠. عميل جديد أحمد. خلي سعر البلطي ١٠٠. خلي النقدية ٥٠٠٠.</p><p style="margin:0"><b>يفتح:</b> كشف حساب محمد يوم ١٥ ديسمبر. تقفيلة امبارح. محمد عليه كام. المصاريف.</p><p style="margin:0">الأمر الواضح بيتسجل على طول، ولو غلط دوس «تراجع».</p></div></details><button type="button" class="btn o" id="vm" aria-pressed="false">اتكلم</button><p id="vs" role="status" style="margin:0"></p><div class="chips" id="vp"></div><label>أو اكتبها<input class="in" id="vt" enterkeyhint="go"></label><div class="two"><button class="btn">نفّذ</button><button type="button" class="pill" id="vx">قفل</button></div></form>`;
  document.body.append(dlg);q('#vm').onclick=()=>rec?(stop(),say('')):listen();q('#vx').onclick=()=>dlg.close();dlg.addEventListener('close',stop);
  q('form').addEventListener('submit',e=>{e.preventDefault();stop();handle([q('#vt').value])});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stop()})}
 q('#vt').value='';q('#vp').innerHTML='';dlg.showModal();listen()}
