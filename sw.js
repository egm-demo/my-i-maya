// «Мы»: мгновенный запуск и кэш фото
const V='my-shell-3', MEDIA='my-media-1';
const SHELL=['./','index.html','bg-aquarius.svg','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname==='finesstudio.ru'){
    // фото и обложки неизменны по id – берём из кэша, видео/музыку (Range) не трогаем
    if(u.searchParams.get('a')==='m'&&r.destination==='image'&&!r.headers.has('range')){
      e.respondWith(caches.open(MEDIA).then(async c=>{const hit=await c.match(r.url); if(hit)return hit;
        const res=await fetch(r); if(res.ok||res.type==='opaque')c.put(r.url,res.clone()); return res;}));
    }
    return;
  }
  if(u.origin!==location.origin)return;
  // свой код: сеть с таймаутом 2.5 c, без сети – из кэша
  e.respondWith((async()=>{const c=await caches.open(V);
    try{const net=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(()=>j(0),2500))]);
      if(net&&net.ok)c.put(r,net.clone()); return net;}
    catch(err){const hit=await c.match(r,{ignoreSearch:true}); return hit||fetch(r);}})());
});
