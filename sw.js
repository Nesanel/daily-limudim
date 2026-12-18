// Keeps the app working offline, and keeps it opening fast on a weak signal.
// - Versioned files (app.js?v=N, hebcal.js?v=N): a new version always gets a new name, so a saved copy is never stale.
//   Use the saved copy right away; only go to the network the first time.
// - Everything else of ours (the page itself, icons): try the network first so updates show, but if it hasn't
//   answered in 3 seconds, open the saved copy (and keep saving the fresh one in the background for next time).
// - Sefaria texts: saved after the first load, so a portion you opened once still opens with no signal.
const CACHE = 'daily-limud-v27';
const V = CACHE.split('-v').pop();
const SHELL = ['./', 'index.html', `app.js?v=${V}`, `lib/hebcal.js?v=${V}`, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const WAIT = 3000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === location.origin;
  const text = url.hostname === 'www.sefaria.org' && url.pathname.startsWith('/api/');
  if (!own && !text) return;

  if (text) {
    e.respondWith(fetch(req).then(r => keep(req, r)).catch(() => caches.match(req).then(r => r || Response.error())));
    return;
  }

  if (url.searchParams.has('v')) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => keep(req, res))));
    return;
  }

  const nav = req.mode === 'navigate';
  const fallback = () => caches.match(req, { ignoreSearch: nav }).then(r => r || (nav ? caches.match('index.html') : undefined));
  const net = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => keep(req, r));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(new Promise(done => {
    let settled = false;
    const finish = r => { if (!settled && r) { settled = true; done(r); } };
    net.then(finish, () => fallback().then(r => finish(r || Response.error())));
    setTimeout(() => fallback().then(finish), WAIT);
  }));
});
