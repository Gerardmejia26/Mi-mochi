// Bump this version whenever a packaged resource changes.
const name='mi-mochi-atlas-v23';
const assets=['./friends0.png','./friends1.png','./friends2.png','./friends3.png','./friends4.png','./friends5.png','./friends6.png','./friends7.png','./delfina.png','./secret.webp','./miximochis.webp','./index.html','./manifest.json','./mochi-180.png','./mochi-192.png','./mochi-512.png'];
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
self.addEventListener('push',event=>{
 let slot='routine';
 try{const value=event.data.json().slot;if(value==='test')slot='test';else if(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value))slot=value}catch{}
 event.waitUntil(self.registration.showNotification('Mochi',{
  body:slot==='test'?'Prueba de avisos de suplementos. No hay ninguna toma pendiente por este aviso.':'Es hora de revisar tu rutina de suplementos. Comprueba lo que ya registraste.',
  icon:'./mochi-192.png',tag:'mochi-'+slot,renotify:false
 }))
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const scope=self.registration.scope;
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const active=windows.find(w=>w.url.startsWith(scope));
  if(active){await active.focus();active.postMessage('open-supplements');return}
  return self.clients.openWindow(scope)
 })())
});
