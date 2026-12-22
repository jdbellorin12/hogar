// Guarda la página para que abra al instante, también sin conexión. Los datos siempre se piden al servidor.
// 22 dic 2026: sale YA la guardada y por detrás se baja la nueva, que se ve la próxima vez que se abra.
var CACHE = 'hogar-v6';
var AJUSTES = 'hogar-ajustes';   // la copia de los ajustes (clave, quién…): no se borra nunca
var ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icono.svg', 'julian-chat.js', 'julian.webp'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ARCHIVOS.map(function (a) { return new Request(a, { cache: 'reload' }); }));
  }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== AJUSTES; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;          // la API va directa
  var limpia = u.origin + u.pathname;   // sin «?…»: nunca se guarda una dirección con la clave
  // Solo se guardan respuestas buenas. Sin conexión o con el servidor caído, vale la guardada.
  var nueva = fetch(limpia, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) return r;
    var copia = r.clone();
    return caches.open(CACHE).then(function (c) { return c.put(limpia, copia); }).then(function () { return r; });
  });
  e.waitUntil(nueva.catch(function () {}));
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(limpia); }).then(function (g) { return g || nueva; }));
});
