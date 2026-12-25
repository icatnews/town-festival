/* 有網路拿最新的；沒網路、或訊號很差超過 3 秒，就用存在手機裡的 */
const CACHE = 'marble-box';
const FILES = ['./', 'index.html', 'levels.js', 'looks.js', 'game.js', 'en.js', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res.status === 200) c.put(r, res.clone()); return res; });
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 3000))]);
  })());
});
