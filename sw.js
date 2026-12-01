// Offline pentru sală: HTML cu rețea întâi, revalidat la server (GitHub Pages trimite max-age=600), restul din cache.
const C='ppl-v34b';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const html=e.request.mode==='navigate'||e.request.url.endsWith('.html');
  if(html){ e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html')))); return; }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});

// Notificarea de final de pauză, trimisă de serverul ppl-push. Safari cere ca fiecare push să fie afișat.
self.addEventListener('push',e=>{
  let d={}; try{ d=e.data?e.data.json():{}; }catch(_){}
  const fr=d.kind==='friend';
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title||'Pauza s-a terminat',{body:d.body||'',tag:d.tag||'rest',renotify:true,vibrate:fr?[150,80,150]:[300,120,300],icon:'icon-180.png',badge:'icon-180.png',data:{url:fr?'./#friends':'./',friend:fr}}),
    fr?self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage({type:'friend'}))):null]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const fr=e.notification.data&&e.notification.data.friend;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{ for(const c of cs){ if('focus' in c){ if(fr) c.postMessage({type:'openFriends'}); return c.focus(); } } return self.clients.openWindow(fr?'./#friends':'./'); }));
});
