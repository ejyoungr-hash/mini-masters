// Mini Masters service worker — offline play, updates on next open.
const CACHE = "mini-masters-v1.9.31";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./icon.svg", "./icon-maskable.svg", "./assets-1.js", "./assets-2.js", "./assets-3.js", "./assets-4.js", "./assets-5.js", "./assets-6.js", "./assets-7.js", "./assets-8.js", "./assets-9.js", "./assets-10.js", "./assets-12.js", "./assets-13.js", "./assets-16.js", "./assets-17.js", "./assets-18.js", "./assets-19.js", "./assets-20.js", "./assets-21.js", "./assets-22.js", "./assets-23.js", "./assets-24.js", "./assets-25.js", "./assets-26.js", "./assets-27.js", "./assets-28.js", "./assets-29.js", "./assets-30.js", "./assets-31.js", "./assets-48.js", "./assets-49.js", "./assets-50.js", "./assets-51.js", "./assets-52.js", "./assets-53.js", "./assets-54.js", "./assets-55.js", "./assets-56.js", "./assets-57.js", "./assets-58.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  const isPage = e.request.mode === "navigate" || url.pathname.endsWith("/") ||
                 url.pathname.endsWith("/index.html") || url.pathname.endsWith(".webmanifest");
  if (isPage) { // network-first so updates land, cache fallback offline
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("./index.html"))));
  } else { // cache-first for game assets/icons, refresh in background
    e.respondWith(caches.match(e.request).then(m => {
      const net = fetch(e.request).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return r;
      }).catch(() => m);
      return m || net;
    }));
  }
});
