// Scope-specific cache names let several Pages projects coexist on one origin.
// Increment VERSION when publishing changed app files.
const VERSION='1';
const prefix='bandfolio:'+new URL(self.registration.scope).pathname+':';
const cacheName=prefix+VERSION;
const files=[
  './','./index.html','./style.css','./manifest.webmanifest','./assets/icon.svg',
  './assets/icon-192.png','./assets/icon-512.png','./assets/study.svg',
  './data/plan.json','./data/week1.json','./js/app.js','./js/storage/db.js',
  './js/modules/course.js','./js/modules/writing.js','./js/modules/speaking.js',
  './js/modules/validate.js','./js/prompts/prompts.js','./js/ui/common.js',
  './js/ui/bridge.js','./js/ui/charts.js','./js/ui/studio.js','./js/ui/results.js',
  './js/ui/settings.js','./js/ui/library.js'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(async cache=>{
    if(event.request.mode==='navigate')return await cache.match('./index.html')||fetch(event.request);
    return await cache.match(event.request)||fetch(event.request);
  }));
});
