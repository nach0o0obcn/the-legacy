const version='legacy-0.5.0'
const files=['./','./index.html','./manifest.json','./assets/interfaz/icon.png','./css/game.css','./js/game.js','./js/worlds.js','./assets/escenarios/97b8.webp','./assets/escenarios/c13b.webp','./assets/escenarios/2afe.webp','./assets/escenarios/d997.webp','./assets/escenarios/d0f4.webp','./assets/escenarios/6e4b.webp','./assets/escenarios/97e5.webp']
files.push('./js/avatars.js','./js/specials.js','./js/modes.js','./js/art.js')
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('legacy-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(files.some(f=>new URL(f,self.location).href===e.request.url))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))}
