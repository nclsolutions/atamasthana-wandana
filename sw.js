const CACHE = "atamasthana-wandana-v2";
const BASE = self.registration.scope;
const ASSETS = [
  BASE,
  new URL("index.html", BASE).href,
  new URL("manifest.webmanifest", BASE).href,
  new URL("assets/atamasthana-wandana.jpeg", BASE).href,
  new URL("assets/apple-touch-icon.png", BASE).href,
  new URL("assets/icon-192.png", BASE).href,
  new URL("assets/icon-512.png", BASE).href,
  new URL("assets/icon-maskable-512.png", BASE).href
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(clients.claim());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).catch(() => caches.match(new URL("index.html", BASE).href)))
  );
});
