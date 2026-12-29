const V='apc-2',F=['index.html','eros.html','matys.html','patron.html','tickets.html','regles.js','sync.js','config.js','manifest.webmanifest','icone-192.png','icone-512.png','icone-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('apc-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;const po=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!po)return;
 e.respondWith((async()=>{const c=await caches.open(V),h=await c.match(e.request,{ignoreSearch:!po}),n=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});if(h){e.waitUntil(n.catch(()=>{}));return h}return n})())});
