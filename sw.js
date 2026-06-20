const CACHE_NAME = 'primefocus-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

/**
 * Mandatory fetch handler to satisfy PWA installability requirements.
 */
self.addEventListener('fetch', (event) => {
  // Pass-through fetch handler for production reliability
  event.respondWith(fetch(event.request));
});