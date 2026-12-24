const C='alamia-29',A=['./','manifest.json','icon.png','icon-180.png','css/app.css',...['app','core','ledger','docs','views','forms','calc','lock','say','voice','cloud','cloud-config'].map(f=>'js/'+f+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('alamia-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const own=new URL(r.url).origin===location.origin;
 e.respondWith(fetch(own?r.url:r,own?{cache:'no-cache'}:{}).then(x=>{if(x.ok||x.type==='opaque'){const k=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
