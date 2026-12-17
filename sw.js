/* مشروعك — service worker: يخلي الموقع يشتغل من غير نت ويقبل التثبيت */
var CACHE='mashroak-v8';
var ASSETS=['/','/index.html','/en/','/en/index.html','/fr/','/fr/index.html','/es/','/es/index.html','/de/','/de/index.html','/tr/','/tr/index.html','/ur/','/ur/index.html','/id/','/id/index.html','/ru/','/ru/index.html','/manifest.webmanifest','/en/manifest.webmanifest','/fr/manifest.webmanifest','/es/manifest.webmanifest','/de/manifest.webmanifest','/tr/manifest.webmanifest','/ur/manifest.webmanifest','/id/manifest.webmanifest','/ru/manifest.webmanifest','/icon-192.png','/icon-512.png','/favicon.png','/apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k!==CACHE)return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==location.origin)return;   /* counters and external links always go to the network */
  var key=url.pathname;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(key,cp);});return r;})
      .catch(function(){return caches.match(key).then(function(r){return r||caches.match('/index.html');});}));
    return;
  }
  if(/\.(js|css|json)$/i.test(url.pathname)){
    e.respondWith(fetch(req,{cache:'no-store'}).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});return r;}).catch(function(){return caches.match(req);}));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){return hit||fetch(req).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(req,cp);});return r;}).catch(function(){return hit;});}));
});
