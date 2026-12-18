/* Hors ligne. Changez le numéro à chaque mise à jour du site. */
const V='tanger-10',F=['./','index.html','donnees.js','app.js','carte.js','points.js','leaflet/leaflet.js','leaflet/leaflet.markercluster.js','leaflet/leaflet.css','manifest.webmanifest','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(x=>new Request(x,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tanger-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);
/* Fond de carte : on garde les morceaux déjà vus (700 au plus). */
if(u.hostname==='tile.openstreetmap.org'){e.respondWith(caches.open('carte-fond').then(async k=>{const c=await k.match(r.url);if(c&&Date.now()-Date.parse(c.headers.get('date')||0)<6048e5)return c;const n=fetch(r).then(async x=>{if(x.ok){await k.put(r.url,x.clone());const l=await k.keys();if(l.length>700)await Promise.all(l.slice(0,50).map(y=>k.delete(y)))}return x});return n.catch(()=>c||Response.error())}));return}
if(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
e.respondWith((u.origin===location.origin&&r.mode!=='navigate'?fetch(r,{cache:'no-cache'}):fetch(r)).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(V).then(k=>k.put(r,c)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(c=>c[0]?c[0].focus():self.clients.openWindow('./index.html#prieres')))});
