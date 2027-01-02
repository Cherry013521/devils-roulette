const CACHE_NAME = 'devil-roulette-20270102195428';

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

const NETWORK_FIRST_FILES = {
  'index.html': true,
  'index.js': true,
  'index.wasm': true,
  'index.data': true,
  'manifest.webmanifest': true
};

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // Atomic install: any failed asset rejects install and keeps old SW.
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
        if (key.startsWith('devil-roulette-') && key !== CACHE_NAME) {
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

function networkFirst(req, cacheKey, isNav) {
  return fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      var copyIndex = res.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        cache.put(cacheKey, copy).catch(function () {});
        if (isNav) cache.put('./index.html', copyIndex).catch(function () {});
      }).catch(function () {});
      return res;
    }
    return caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(req).then(function (hit) {
        if (hit) return hit;
        if (isNav) return offlineNavigation();
        return cache.match(cacheKey).then(function (h2) {
          return h2 || offlineNavigation();
        });
      });
    }).catch(function () {
      return isNav ? offlineNavigation() : fetch(req);
    });
  }).catch(function () {
    if (!isNav) {
      return caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(cacheKey);
      }).then(function (hit) {
        return hit || offlineNavigation();
      }).catch(function () {
        return offlineNavigation();
      });
    }
    return caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(req).then(function (hit) {
        return hit || offlineNavigation();
      });
    }).catch(function () {
      return offlineNavigation();
    });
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
  if (url.pathname.indexOf(scopePath) !== 0) return; // outside scope: do not touch

  var isNav = (req.mode === 'navigate');
  var rel = url.pathname.slice(scopePath.length);
  var coreRel = './' + rel;

  if (isNav) {
    event.respondWith(networkFirst(req, './index.html', true));
    return;
  }

  if (Object.prototype.hasOwnProperty.call(NETWORK_FIRST_FILES, rel) && rel.length > 0) {
    event.respondWith(networkFirst(req, coreRel, false));
    return;
  }

  // Remaining in-scope resources: cache-first in the current bucket, network fill on miss.
  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            cache.put(req, copy).catch(function () {});
          }
          return res;
        });
      });
    }).catch(function () {
      return fetch(req);
    })
  );
});
