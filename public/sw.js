/* SHADOW PT offline service worker (works under any basePath, e.g. /shadow-pt/). */
// Generated at build time by scripts/generate-sw-precache.mjs (lists all _next/static assets).
try {
  self.importScripts('sw-precache.js');
} catch (_err) {
  // In dev the manifest may not exist; runtime caching still works.
}

const PRECACHE_URLS = Array.isArray(self.__SW_PRECACHE__) ? self.__SW_PRECACHE__ : [];
const PRECACHE_VERSION = self.__SW_PRECACHE_VERSION__ || 'dev';
const CACHE_NAME = `shadow-pt-${PRECACHE_VERSION}`;
const SCOPE_URL = self.registration.scope;
const APP_SHELL_URL = new URL('./', SCOPE_URL).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const urls = [
        APP_SHELL_URL,
        ...PRECACHE_URLS.map((entry) => new URL(entry, SCOPE_URL).href),
      ];
      // Resilient precache: one missing optional file must not abort installation.
      await Promise.all(
        urls.map(async (url) => {
          try {
            await cache.add(new Request(url, { cache: 'reload' }));
          } catch (_err) {
            // Ignore individual failures; runtime cache will fill gaps when online.
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('shadow-pt-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept HTTP Range requests (e.g. Safari/iOS <audio> byte-range fetches):
  // Cache.put throws TypeError on 206 Partial Content responses.
  if (request.headers.has('range')) return;

  // Navigations: network-first so a new deploy is picked up; fall back to cached shell offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response && response.ok && response.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(APP_SHELL_URL, response.clone());
          }
          return response;
        } catch (_err) {
          const cache = await caches.open(CACHE_NAME);
          const cachedShell = await cache.match(APP_SHELL_URL);
          if (cachedShell) return cachedShell;
          const cachedRequest = await cache.match(request);
          if (cachedRequest) return cachedRequest;
          return Response.error();
        }
      })()
    );
    return;
  }

  // Hashed Next.js static assets: cache-first (immutable filenames).
  if (url.pathname.includes('/_next/static/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.ok && response.status === 200) {
            await cache.put(request, response.clone());
          }
          return response;
        } catch (_err) {
          return Response.error();
        }
      })()
    );
    return;
  }

  // Other same-origin assets (icons, poses/*.webp, audio/coach/*.mp3, manifest): stale-while-revalidate.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const networkPromise = fetch(request)
        .then(async (response) => {
          if (response && response.ok && response.status === 200) {
            await cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => cached || Response.error());
      return cached || networkPromise;
    })()
  );
});
