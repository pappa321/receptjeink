/* Receptjeink service worker
 * - Az alkalmazás héja (index.html, ikonok) gyorsítótárból indul, háttérben frissül.
 * - A receptképek (Drive) gyorsítótárba kerülnek, így offline is látszanak.
 * - Az Apps Script API hívásait SOSEM érinti: azok mindig a hálózatra mennek.
 * Ha a héj fájllistája változik, növeld a VERSION értékét.
 */
const VERSION = 'v1';
const SHELL = 'receptjeink-shell-' + VERSION;
const IMGS = 'receptjeink-img-v1';
const IMG_MAX = 150;
const INDEX_URL = new URL('./index.html', self.registration.scope).href;
const SHELL_FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== IMGS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(shell(e, req));
    return;
  }
  const imgHost = url.hostname === 'drive.google.com' || url.hostname.endsWith('.googleusercontent.com');
  if (req.destination === 'image' && imgHost) {
    e.respondWith(image(e, req));
  }
  // minden más (Apps Script API, stb.): alapértelmezett hálózati viselkedés
});

async function shell(e, req) {
  const cache = await caches.open(SHELL);
  const key = req.mode === 'navigate' ? new Request(INDEX_URL) : req;
  const cached = await cache.match(key);
  const net = fetch(req).then(async (res) => {
    if (res && res.ok) {
      const before = cached && (cached.headers.get('etag') || cached.headers.get('last-modified'));
      const after = res.headers.get('etag') || res.headers.get('last-modified');
      await cache.put(key, res.clone());
      if (before && after && before !== after && req.mode === 'navigate') notifyUpdate();
    }
    return res;
  }).catch(() => null);
  if (cached) { e.waitUntil(net); return cached; }
  const res = await net;
  if (res) return res;
  return (await cache.match(INDEX_URL)) || Response.error();
}

async function notifyUpdate() {
  const all = await self.clients.matchAll();
  all.forEach((c) => c.postMessage({ type: 'shell-updated' }));
}

async function image(e, req) {
  const cache = await caches.open(IMGS);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  let res;
  try {
    // CORS-kérés: így a válasz tényleges méretű, nem "átlátszatlan" (az sok tárhelyet foglalna)
    res = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
  } catch (err) {
    try { res = await fetch(req); } catch (err2) { return Response.error(); }
  }
  if (res && (res.ok || res.type === 'opaque')) {
    e.waitUntil(cache.put(req.url, res.clone()).then(() => trim(cache)));
  }
  return res;
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - IMG_MAX; i++) await cache.delete(keys[i]);
}
