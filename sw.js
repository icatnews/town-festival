/* 離線也能玩：第一次連網打開時把整個遊戲存到平板。
   有網路時永遠拿最新的；沒網路才用存起來的。files.json 由 make_files.py 產生。 */
const CACHE = 'town-festival';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), list = await (await fetch('files.json', { cache: 'no-store' })).json();
    // 一小批一小批存，少一個檔案也不會整個失敗
    for (let i = 0; i < list.length; i += 12) await Promise.all(list.slice(i, i + 12).map(f => c.add(new Request(f, { cache: 'no-cache' })).catch(() => { })));
  })());
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = url.origin + url.pathname;
    try {
      const range = r.headers.has('range'), res = await fetch(r, range ? {} : { cache: 'no-cache' });
      if (res.status === 200 && !range) c.put(key, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(key) || (r.mode === 'navigate' && await c.match(new URL('index.html', self.registration.scope).href));
      if (!hit) throw err;
      // 聲音檔會要求「一段一段拿」，要回答得合規矩才播得出來
      const m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || '');
      if (!m) return hit;
      const buf = await hit.arrayBuffer(), a = +m[1], b = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
      return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${buf.byteLength}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
    }
  })());
});
