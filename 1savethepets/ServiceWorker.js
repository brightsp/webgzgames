const cacheName = "Gamezilla-WebGameBundle-0.1";

// Take over from the previous worker straight away.
self.addEventListener('install', function (e) {
    console.log('[Service Worker] Install');
    self.skipWaiting();
});

// Drop everything cached by earlier builds (saved games are not stored here).
self.addEventListener('activate', function (e) {
    e.waitUntil((async function () {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      await self.clients.claim();
    })());
});

// Network first, so a new build shows up. The cache is only used when offline.
self.addEventListener('fetch', function (e) {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;

    e.respondWith((async function () {
      try {
        const response = await fetch(e.request.url, { cache: 'no-cache' });
        if (response.status === 200) {
          const copy = response.clone();
          e.waitUntil(caches.open(cacheName).then((cache) => cache.put(e.request, copy)));
        }
        return response;
      } catch (error) {
        const cache = await caches.open(cacheName);
        const cached = await cache.match(e.request);
        if (cached) return cached;
        throw error;
      }
    })());
});
