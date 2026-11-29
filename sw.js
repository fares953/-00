const C = 'yawmiyat-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(CORE)).catch(() => {}));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // pages and files of the app: network first, fall back to cache when offline
    e.respondWith(
      fetch(r).then((res) => {
        const copy = res.clone();
        caches.open(C).then((c) => c.put(r, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(r).then((m) => m || caches.match('index.html')))
    );
  } else if (u.hostname === 'www.gstatic.com' && u.pathname.indexOf('/firebasejs/') === 0) {
    // Firebase SDK scripts: cache first so sync code loads offline too
    e.respondWith(
      caches.match(r).then((m) => m || fetch(r).then((res) => {
        const copy = res.clone();
        caches.open(C).then((c) => c.put(r, copy)).catch(() => {});
        return res;
      }))
    );
  }
});
