// Legacy M4 snapshot service worker: isolated cache namespace + cache-first
// so opening /legacy/ is instant and never fights the current root SW cache.
const CACHE_NAME = 'dr-legacy-20261231214258';
const OLD_LEGACY_CACHE = 'devil-roulette-20261231214258';

const CORE_ASSETS = [
  './',
  './index.html',
  './index.js',
  './index.wasm',
  './index.data',
  './manifest.webmanifest',
  './sw.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if ((key.indexOf('dr-legacy-') === 0 || key === OLD_LEGACY_CACHE) && key !== CACHE_NAME) {
          return caches.delete(key);
        }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function offlineNavigation() {
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.match('./index.html').then(function (hit) {
      if (hit) return hit;
      return cache.match('./');
    });
  }).then(function (res) {
    if (res) return res;
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  }).catch(function () {
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  });
}

function cacheFirst(req, cacheKey, isNav) {
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return cache.match(cacheKey).then(function (hit2) {
        if (hit2) return hit2;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            cache.put(cacheKey || req, copy).catch(function () {});
            if (isNav) cache.put('./index.html', res.clone()).catch(function () {});
          }
          return res;
        }).catch(function () {
          if (isNav) return offlineNavigation();
          return cache.match(cacheKey).then(function (h) { return h || Response.error(); });
        });
      });
    });
  }).catch(function () {
    if (isNav) return offlineNavigation();
    return fetch(req);
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try {
    url = new URL(req.url);
  } catch (err) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  var scopePath = new URL(self.registration.scope).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;

  var isNav = (req.mode === 'navigate');
  var rel = url.pathname.slice(scopePath.length);
  var coreRel = './' + rel;

  if (isNav) {
    event.respondWith(cacheFirst(req, './index.html', true));
    return;
  }
  event.respondWith(cacheFirst(req, coreRel, false));
});
