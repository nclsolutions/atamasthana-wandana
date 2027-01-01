const CACHE = "atamasthana-wandana-v6";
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
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async asset => {
      const response = await fetch(new Request(asset, { cache: "reload" }));
      if (!response.ok) throw new Error(`Failed to cache app asset: ${asset}`);
      await cache.put(asset, response);
    }));
  })());
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("atamasthana-wandana-") && key !== CACHE)
      .map(key => caches.delete(key)));
    await clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try {
      return await fetch(event.request);
    } catch (error) {
      if (event.request.mode === "navigate") {
        const fallback = await cache.match(new URL("index.html", BASE).href);
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
