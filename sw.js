// Guarda la página para que abra al instante (y sin conexión muestre lo último). Los datos siempre se piden al servidor.
var CACHE = 'hogar-v3';
var ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icono.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== 'hogar-ajustes'; })   // la copia de los ajustes, nunca.map(function (k) { return caches.delete(k); })); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;          // la API va directa
  // Primero la red; solo se guardan respuestas buenas. Si falla o da error (servidor caído), lo guardado.
  var guardada = function () { return caches.match(e.request, { ignoreSearch: true }); };
  e.respondWith(fetch(e.request).then(function (r) {
    if (!r.ok) return guardada().then(function (g) { return g || r; });
    var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copia); }); return r;
  }).catch(guardada));
});
