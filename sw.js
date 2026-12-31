// Открывает игру без интернета. Сначала сеть, чтобы обновления приходили сразу; если сети нет, берётся копия. Звук не сохраняется.
const CACHE = 'alif-v7';
const SHELL = ['./', 'index.html', 'style.css', 'data.js', 'lessons.js', 'needs.js', 'course.js', 'stages.js', 'guide.js', 'mouth.js', 'strokes.js', 'gloss.js', 'word.js', 'voices.js', 'quran.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png'];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('alif-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (req, res) => { if (res.status === 200 || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (FONTS.includes(u.hostname)) e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => keep(e.request, r))));
  else if (u.origin === location.origin) e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => keep(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
