// Service worker do app WM Representações.
// Guarda o "esqueleto" do app no aparelho. Os dados (rotas/clientes) vêm sempre da planilha.
var CACHE = 'wm-rotas-v3';
var ARQUIVOS = ['./','index.html','manifest.json','logo-mark.png','icon-192.png','icon-512.png','apple-touch-icon.png','favicon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ARQUIVOS); }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  if(url.origin !== location.origin) return;          // API do Google e fontes: não mexe
  // internet primeiro (pega sempre a versão nova); sem internet, usa o que está guardado
  e.respondWith(
    fetch(req).then(function(res){
      var copia = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copia); });
      return res;
    }).catch(function(){ return caches.match(req).then(function(r){ return r || caches.match('index.html'); }); })
  );
});
