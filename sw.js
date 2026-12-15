const key='frontier-BUILD_HASH',files=['./','index.html','data.js','engine.js','ui.js','style.css','manifest.webmanifest','180.png','192.png','512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('frontier-')&&k!==key).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))})
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()})