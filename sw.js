// Mini Dojo Mayhem service worker — offline play, updates on next open.
const CACHE = "mini-masters-v2.0.9";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./icon.svg", "./icon-maskable.svg", "./assets-59.js", "./assets-60.js", "./assets-61.js", "./assets-62.js", "./assets-63.js", "./assets-64.js", "./assets-65.js", "./assets-66.js", "./assets-67.js", "./assets-68.js", "./assets-69.js", "./assets-70.js", "./assets-71.js", "./assets-72.js", "./assets-73.js", "./assets-74.js", "./assets-75.js", "./assets-76.js", "./assets-77.js", "./assets-78.js", "./assets-79.js", "./assets-80.js", "./assets-81.js", "./assets-82.js", "./assets-83.js", "./assets-84.js", "./assets-85.js", "./assets-86.js", "./assets-87.js", "./assets-88.js", "./assets-89.js", "./assets-90.js", "./assets-91.js", "./assets-92.js", "./assets-93.js", "./assets-94.js", "./assets-95.js", "./assets-96.js", "./assets-97.js", "./assets-98.js", "./assets-99.js", "./assets-100.js", "./assets-101.js", "./assets-102.js", "./assets-103.js"];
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
