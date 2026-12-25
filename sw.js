// Gra działa też bez internetu. Z internetem zawsze bierze najnowszą wersję; zapisana kopia wchodzi dopiero, gdy sieci nie ma.
const K = 'gwiazdy';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(K).then((c) => c.addAll(['./', 'app.webmanifest', 'icon-180.png'])).catch(() => {})); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const nav = r.mode === 'navigate', key = nav ? new Request(new URL('./', self.registration.scope).href) : r;
  e.respondWith(fetch(r).then((q) => {
    if (q.ok && q.type === 'basic') { const k = q.clone(); e.waitUntil(caches.open(K).then((c) => c.put(key, k)).catch(() => {})); }
    return q;
  }).catch(() => caches.match(key, { ignoreSearch: true }).then((q) => q || Response.error())));
});
