const CACHE_NAME = 'skyfury-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/skyfury-icon-192.png',
  '/icons/skyfury-icon-512.png',
  '/icons/skyfury-icon-1024.png',
];

async function installServiceWorker() {
  const cache = await caches.open(CACHE_NAME);
  try {
    await cache.addAll(STATIC_ASSETS);
  } catch (error) {
    console.warn('Some static assets failed to cache:', error);
  }
  return self.skipWaiting();
}

async function activateServiceWorker() {
  const cacheNames = await caches.keys();
  await Promise.all(
    cacheNames
      .filter(name => name !== CACHE_NAME)
      .map(name => caches.delete(name))
  );
  return self.clients.claim();
}

function isCacheableResponse(response) {
  return (
    response &&
    response.status === 200 &&
    !response.headers.has('Content-Range') &&
    (response.type === 'basic' || response.type === 'default' || response.type === 'cors')
  );
}

async function fetchWithCacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
      try {
        await cache.put(request, networkResponse.clone());
      } catch {
        // Silently ignore cache put failures for partial/unsupported responses
      }
    }
    return networkResponse;
  } catch {
    return new Response('Offline', { status: 503 });
  }
}

async function fetchWithNetworkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  
  try {
    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
      try {
        await cache.put(request, networkResponse.clone());
      } catch {
        // Silently ignore cache put failures
      }
    }
    return networkResponse;
  } catch {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    return new Response('Offline', { status: 503 });
  }
}

async function fetchWithStaleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  const fetchPromise = fetch(request).then(async (networkResponse) => {
    if (isCacheableResponse(networkResponse)) {
      try {
        await cache.put(request, networkResponse.clone());
      } catch {
        // Silently ignore cache put failures (e.g. 206 partial responses)
      }
    }
    return networkResponse;
  }).catch(() => cachedResponse);
  
  return cachedResponse || fetchPromise;
}

self.addEventListener('install', (event) => {
  event.waitUntil(installServiceWorker());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(activateServiceWorker());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  if (request.method !== 'GET') {
    return;
  }
  
  if (url.origin !== location.origin) {
    return;
  }
  
  const isStaticAsset = request.destination === 'script' || 
                        request.destination === 'style' || 
                        request.destination === 'font' ||
                        request.destination === 'image' ||
                        url.pathname.startsWith('/assets/') ||
                        url.pathname.startsWith('/icons/');
  
  const isHTML = request.destination === 'document' || 
                 request.headers.get('accept')?.includes('text/html');
  
  if (isStaticAsset) {
    event.respondWith(fetchWithCacheFirst(request));
  } else if (isHTML) {
    event.respondWith(fetchWithNetworkFirst(request));
  } else {
    event.respondWith(fetchWithStaleWhileRevalidate(request));
  }
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  
  if (event.data === 'getVersion') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-updates') {
    event.waitUntil(checkForUpdates());
  }
});

async function checkForUpdates() {
  try {
    const response = await fetch('/manifest.json', { cache: 'no-cache' });
    if (response.ok) {
      const manifest = await response.json();
      const clients = await self.clients.matchAll();
      clients.forEach(client => {
        client.postMessage({ type: 'UPDATE_AVAILABLE', manifest });
      });
    }
  } catch (error) {
    console.log('Update check failed:', error);
  }
}