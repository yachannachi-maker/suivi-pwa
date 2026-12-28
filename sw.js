/* Suivi PWA — service worker du lanceur (GitHub Pages).
   Met en cache UNIQUEMENT la page de lancement et ses assets.
   L'application Apps Script (script.google.com) n'est jamais mise en cache :
   les données ne quittent pas le navigateur de l'enseignant. */
var CACHE_NAME = 'suivi-pwa-v1';
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (cles) {
      return Promise.all(cles.map(function (cle) {
        if (cle !== CACHE_NAME) return caches.delete(cle);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Seules les requêtes même origine (le lanceur) sont gérées, le reste passe tel quel.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req).then(function (resp) {
      var copie = resp.clone();
      caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copie); });
      return resp;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html', { ignoreSearch: true });
        return Response.error();
      });
    })
  );
});
