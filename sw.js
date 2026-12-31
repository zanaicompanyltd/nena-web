/* Keeps Nena on the phone, so that it opens without internet after the first time.
   Change VERSION whenever a file changes. The large hand-tracking files keep their own store. */
const VERSION = 'nena-3', BIG = 'nena-mp-1';
const PAGE = ['./', 'index.html', 'core.js', 'avatar.js', 'app.js', 'signs.json', 'words.mp3', 'manifest.webmanifest', 'img/icon-192.png', 'img/icon-512.png', 'fonts/montserrat-latin-600-normal.woff2', 'fonts/montserrat-latin-800-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PAGE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('nena-') && n !== VERSION && n !== BIG).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), big = u.pathname.includes('/mp/') || u.pathname.includes('/@mediapipe/holistic@');
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !big) || e.request.headers.has('range')) return;
  if (big || u.pathname.includes('/fonts/') || u.pathname.includes('/img/')) {
    e.respondWith(caches.open(big ? BIG : VERSION).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  } else { // page and code: newest first, the stored copy without internet
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
  }
});
