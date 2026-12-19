// Bump this version whenever a packaged resource changes.
const name='mi-mochi-atlas-v5';
const assets=['./index.html','./manifest.json','./atlas-180.png','./atlas-192.png','./atlas-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(assets.map(a=>new Request(a,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mi-mochi-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const path=url.pathname.slice(new URL(self.registration.scope).pathname.length);
 const key='./'+(path||'index.html');
 if(!assets.includes(key))return;
 e.respondWith((async()=>{
  const cache=await caches.open(name);
  try{const resp=await fetch(req);if(resp.ok)return resp;return await cache.match(key)||resp}
  catch{return await cache.match(key)||Response.error()}
 })());
});
