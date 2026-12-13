// Service worker: guarda el juego para jugar sin conexión.
// Al publicar una versión nueva, cambia CACHE para que todos la reciban.
const CACHE = 'legacy-v0.6.0';
const FILES = [
  './', 'index.html', 'css/style.css', 'manifest.json', 'assets/interfaz/icon.png',
  'js/config.js', 'js/input.js', 'js/audio.js', 'js/music.js', 'js/fx.js', 'js/render.js',
  'js/fighter.js', 'js/ai.js', 'js/supers.js', 'js/stages.js', 'js/game.js', 'js/online.js', 'js/ui.js',
  ...['97b8', 'c13b', '2afe', 'd997', 'd0f4', '6e4b', '97e5'].map(n => `assets/escenarios/${n}.webp`),
  ...['nacho', 'mich', 'anais', 'wessel', 'paul', 'anastasia', 'luuk', 'emma'].flatMap(n => ['', '_laugh', '_alt', '_win'].map(s => `img/caras/${n}${s}.webp`)),
  'img/caras/vic.webp',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Primero la red (para recibir actualizaciones); si no hay conexión, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
