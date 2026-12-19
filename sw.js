const CACHE = 'marco-vuelos-shell';
const MAX_FILES = 250;

// Cada versión nueva añade sus archivos: se borran los más antiguos para que no crezca sin fin.
async function trim(cache) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_FILES)).map(k => cache.delete(k)));
}

function fromCache(req) {
  return caches.match(req, { ignoreSearch: false }).then(r => r || caches.match(req, { ignoreSearch: true }));
}

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (siempre revalidando) y, si no hay red, la última copia guardada.
// Solo archivos de la propia app: las consultas de vuelos y rutas no se tocan.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy).then(() => trim(c)));
          return res;
        }
        // Si el servidor falla (5xx) y hay copia guardada, se usa la copia.
        return res.status >= 500 ? fromCache(req).then(r => r || res) : res;
      })
      .catch(() => fromCache(req))
  );
});
