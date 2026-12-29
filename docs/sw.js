// Network first, so updates arrive at once; the cached shell only covers bad reception. Photos are never cached.
const N='zd-1',F=['./','index.html','config.js','manifest.webmanifest','icon-192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(N).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(registration.showNotification('מצפון לדרום',{body:d.text||'יש משהו חדש',tag:d.tag||'new',renotify:true,icon:'icon-192.png',lang:'he',dir:'rtl'}))});
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
