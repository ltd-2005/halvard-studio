/*
 * Photos and hero images are served from this cache at once and refreshed in the background once they are a day old.
 * GitHub Pages sends max-age=600 for everything, so without this every photo is checked again after ten minutes,
 * which costs a round trip per photo on a far-away link. HTML, JS and CSS are never touched here, so a deploy shows at once.
 * Renamed photos get a fresh copy; if a photo is replaced under the same name, bump CACHE.
 */
const CACHE = 'halvard-media-v1', DAY = 864e5;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k.startsWith('halvard-media-')).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;
  if (!/\/(photos|hero|materials)\/[^/]+\.(avif|webp)$/.test(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreVary: true });
    const refresh = () => fetch(req).then((res) => { if (res.ok && res.status === 200) cache.put(req, res.clone()); return res; });
    if (!hit) return refresh();
    if (!(Date.now() - Date.parse(hit.headers.get('date') || '') < DAY)) e.waitUntil(refresh().catch(() => {}));
    return hit;
  }));
});
