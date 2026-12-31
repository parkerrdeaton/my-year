/* sw.js: lets the app open without internet.
   Online, it always asks the server first, so updates still arrive. Answers are not stored here. */
const CACHE='myyear-files-v1';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','css/base.css','css/village.css',
  ...['config','content','store','theme','views','data','village','app','tour'].map(f=>`js/${f}.js`),
  ...['nunito','pixelify-sans'].flatMap(f=>[400,600,700].map(w=>`fonts/${f}-${w}.woff2`))];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(req.url,{ignoreSearch:true});
    const live=fetch(req.url,{cache:'no-cache'}).then(async res=>{ if(res.ok) await cache.put(req.url,res.clone()); return res; });
    if(!saved) return live;
    /* weak signal: show the saved copy after 4 seconds; the download still finishes for next time */
    e.waitUntil(live.catch(()=>{}));
    return Promise.race([live.then(r=>r.ok?r:saved).catch(()=>saved), new Promise(done=>setTimeout(()=>done(saved),4000))]);
  })());
});
