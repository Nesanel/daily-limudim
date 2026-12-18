// Keeps the app working offline. Our own files: try the network first (so updates show), fall back to the saved copy.
// Sefaria texts: saved after the first load, so a portion you opened once still opens with no signal.
const CACHE = 'daily-limud-v24';
const SHELL = ['./', 'index.html', 'app.js', 'lib/hebcal.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const own = url.origin === location.origin;
  const text = url.hostname === 'www.sefaria.org' && url.pathname.startsWith('/api/');
  if (!own && !text) return;
  e.respondWith(
    fetch(own ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || (own ? caches.match('index.html') : Response.error())))
  );
});
