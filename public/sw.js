// Precache list and version are injected at build time (see astro.config.mjs).
const CACHE = "songbook-__VERSION__";
const FILES = self.__PRECACHE__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first for pages (fresh lyrics when online), cache first for everything else.
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  if (request.mode === "navigate") {
    e.respondWith(
      fetch(request).catch(async () =>
        (await caches.match(request, { ignoreSearch: true })) ||
        (await caches.match(new URL("404.html", self.registration.scope).href))
      )
    );
    return;
  }
  e.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
});
