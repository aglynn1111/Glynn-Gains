// Offline support. Network first (always the latest version when online),
// falling back to the saved copy when there's no signal.
const CACHE = 'gg-v10';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/ui.js', 'js/store.js', 'js/sync.js', 'js/config.js', 'js/figure.js', 'js/pose.js', 'js/vendor/preact-htm.js',
  'js/logic/progression.js', 'js/data/exercises.js', 'js/data/templates.js',
  'js/views/home.js', 'js/views/session.js', 'js/views/history.js', 'js/views/library.js',
  'js/views/records.js', 'js/views/stats.js', 'js/views/settings.js',
  'fonts/cormorant-garamond-latin-500-normal.woff2', 'fonts/cormorant-garamond-latin-600-normal.woff2', 'fonts/cormorant-garamond-latin-700-normal.woff2',
  'fonts/cinzel-latin-600-normal.woff2', 'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-500-normal.woff2',
  'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-700-normal.woff2',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never saves stale files.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const network = fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    // Use the network unless it is slow or offline (gym), then the saved copy.
    const timeout = new Promise((resolve) => setTimeout(resolve, 3500));
    try {
      const res = await Promise.race([network, timeout]);
      if (res) return res;
    } catch {}
    const cached = await cache.match(e.request, { ignoreSearch: true });
    return cached || network;
  })());
});
