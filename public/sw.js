// DevMetrics Dashboard — Service Worker
// Strategy:
//   - precache: shell + offline fallback
//   - navigation: network-first, fall back to cache, then to /offline
//   - GET /api/*: stale-while-revalidate
//   - static (next assets, images): cache-first

const VERSION = 'dm-v1';
const PRECACHE = `${VERSION}-precache`;
const RUNTIME = `${VERSION}-runtime`;
const API_CACHE = `${VERSION}-api`;

const PRECACHE_URLS = ['/', '/offline', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !k.startsWith(VERSION))
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirstWithFallback(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(RUNTIME);
    cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    const offline = await caches.match('/offline');
    return offline ?? new Response('Offline', { status: 503, statusText: 'Offline' });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || networkPromise;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstWithFallback(request));
    return;
  }

  // API
  if (url.pathname.startsWith('/api/')) {
    // Не кэшируем auth и мутации
    if (url.pathname.startsWith('/api/auth/')) return;
    event.respondWith(staleWhileRevalidate(request, API_CACHE));
    return;
  }

  // Static
  if (
    url.pathname.startsWith('/_next/') ||
    url.pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|ico|woff2?)$/)
  ) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME));
  }
});

// Background sync placeholder
self.addEventListener('sync', (event) => {
  if (event.tag === 'dm-sync') {
    event.waitUntil(self.registration.showNotification('DevMetrics', { body: 'Синхронизация выполнена' }));
  }
});
