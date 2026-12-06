// Each GitHub Pages project keeps its own offline cache.
const PREFIX='form-shell:'+self.registration.scope+':';
const CACHE=PREFIX+'2026-12-06-v5';
const FILES=['./','./index.html','./style.css','./app.js','./model.js','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
const resolve=p=>new URL(p,self.registration.scope).href;
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(resolve))));
 // An update activates after existing app windows close, keeping one consistent release.
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),scope=new URL(self.registration.scope);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(event.request.mode==='navigate')return (await cache.match(resolve('./index.html')))||fetch(event.request);
  const cached=await cache.match(event.request,{ignoreSearch:true});
  if(cached)return cached;
  return fetch(event.request);
 })());
});
