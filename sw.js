// Keeps the app opening without a connection. Pages come from the network first, so updates arrive when online.
const CACHE = 'day-dial-v2', SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith('http')) return;
  const keep = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(keep).catch(() => caches.match(r).then(m => m || caches.match('./'))));
  else e.respondWith(caches.match(r).then(m => { const net = fetch(r).then(keep).catch(() => m); return m || net; }));
});
