/* 只處理《謎匣》根目錄資產，其他遊戲自行管理。 */
const CACHE = 'mizia-v9';
const ASSETS = ['./', './index.html', './style.css', './lobby.css', './dialog-nav.js', './app.js', './puzzles.js', './puzzles.en.js', './favicon.svg', './manifest.webmanifest',
  './detectives.webp', './lantern-town.webp', './kitten-portraits.webp', './lantern.svg'];
const urls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(path => new Request(path, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all(['mizia-v1', 'mizia-v2', 'mizia-v3', 'mizia-v4', 'mizia-v5', 'mizia-v6', 'mizia-v7', 'mizia-v8'].map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = '';
  if (request.method !== 'GET' || !urls.has(url.href)) return;
  event.respondWith((async () => {
    let response;
    try {
      response = await fetch(request, { cache: 'no-cache' });
    } catch (error) {
      const saved = await caches.match(url.href, { cacheName: CACHE });
      if (saved) return saved;
      throw error;
    }
    if (response.ok && !response.redirected && request.url === url.href) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(url.href, copy)).catch(() => {}));
    }
    return response;
  })());
});
