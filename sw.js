// Service worker: aplikacja otwiera sie bez internetu.
// Strona: najpierw siec (zeby nowa wersja doszla od razu), bez sieci - kopia z telefonu.
// Dane (punkty, wpisy) sa w pamieci telefonu, a nie tutaj; zapytania do serwera nie sa tu przechwytywane.
var WERSJA = 'e2-v2.4';
var PLIKI = ['./', './index.html', './manifest.json', './ikona-192.png', './ikona-512.png', './ikona-180.png', './magazyn.html', './panel.html', './menu.js'];

self.addEventListener('install', function (e) {
  // cache: 'reload' - zawsze swieze pliki z serwera, nie z pamieci przegladarki (GitHub Pages trzyma je do 10 min)
  e.waitUntil(caches.open(WERSJA).then(function (c) { return c.addAll(PLIKI.map(function (p) { return new Request(p, { cache: 'reload' }); })); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== WERSJA; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(new Promise(function (ok) {
    var gotowe = false;
    function zKopii() {
      if (gotowe) return; gotowe = true;
      caches.match(e.request, { ignoreSearch: true }).then(function (r) { ok(r || caches.match('./index.html')); });
    }
    var t = setTimeout(zKopii, 3500); // slaby zasieg: nie czekamy dluzej niz 3,5 s
    fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(function (r) { // zawsze sprawdz u serwera, czy jest nowsza wersja
      clearTimeout(t);
      if (r && r.ok) { var kopia = r.clone(); caches.open(WERSJA).then(function (c) { c.put(e.request, kopia); }); }
      if (!gotowe) { gotowe = true; ok(r); }
    }).catch(function () { clearTimeout(t); zKopii(); });
  }));
});
