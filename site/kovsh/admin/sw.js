// Админка открывается и без связи: сначала сеть, через 4 секунды или при обрыве сохранённая копия
const C = 'kovsh-admin-1', L = ['./index.html', './admin.js', './quick.js', '../shop.js', '../config.js', '../img/none.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.allSettled(L.map(u => c.add(u)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('kovsh-admin') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(C), old = await c.match(e.request, { ignoreSearch: true }), net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); else if (old) return old; return r; }); net.catch(() => { }); if (!old) return net; return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 4000, old))]); })());
});
