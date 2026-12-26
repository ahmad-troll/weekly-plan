'use strict';
const VERSION='stargazer-2',BASE=new URL('./',self.registration.scope);
const PREFIX='stargazer-public-'+encodeURIComponent(BASE.pathname)+'-';
const OLD_PREFIX='questlog-public-'+encodeURIComponent(BASE.pathname)+'-';
const CACHE=PREFIX+VERSION;
const PUBLIC_FILES=['offline.html','manifest.webmanifest','icons/stargazer.svg','icons/stargazer-192.png','icons/stargazer-512.png','icons/stargazer-maskable-512.png','icons/stargazer-apple-180.png'].map(file=>new URL(file,BASE).href);
const ALLOWED=new Set(PUBLIC_FILES),OFFLINE=new URL('offline.html',BASE).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{await(await caches.open(CACHE)).addAll(PUBLIC_FILES);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(name=>(name.startsWith(PREFIX)&&name!==CACHE)||name.startsWith(OLD_PREFIX)).map(name=>caches.delete(name)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==BASE.origin)return;
  if(request.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname)){
    event.respondWith(fetch(request).catch(async()=>await(await caches.open(CACHE)).match(OFFLINE)||new Response('Stargazer needs an internet connection.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));return;
  }
  if(ALLOWED.has(url.href))event.respondWith((async()=>await(await caches.open(CACHE)).match(request)||fetch(request))());
});
