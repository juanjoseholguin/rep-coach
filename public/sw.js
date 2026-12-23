// Guarda la app y las imágenes para que funcione sin internet en el gimnasio.
const C = 'rep-v8'
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['/', '/manifest.webmanifest', '/icon-512.png']))) })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return
  const nav = e.request.mode === 'navigate'
  e.respondWith(nav
    ? fetch(e.request).then(r => { caches.open(C).then(c => c.put('/', r.clone())); return r }).catch(() => caches.match('/'))
    : caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)) } return r })))
})
