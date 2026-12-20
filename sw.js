// Offline support: cache the whole app on first visit. Bump VERSION when files change.
const VERSION = 'dyrelyder-v10';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'font/patrick-hand.woff2',
  'lyd/flue.mp3',
  'lyd/frosk.mp3',
  'lyd/gris.mp3',
  'lyd/hane.mp3',
  'lyd/hone.mp3',
  'lyd/hund.mp3',
  'lyd/katt.mp3',
  'lyd/kraake.mp3',
  'lyd/ku.mp3',
  'lyd/sau.mp3',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first for the page, skipping the HTTP cache (so updates arrive), cache first for everything else
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request.url, {cache: 'no-cache'}).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
