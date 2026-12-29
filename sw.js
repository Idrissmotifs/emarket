/* ZooDo : fonctionnement hors ligne simple. Les données (Supabase) ne sont jamais mises en cache. */
const V='zoodo-v75',SHELL=['./','index.html','confidentialite.html','conditions.html','manifest.webmanifest','zoodo-192.png','zoodo-512.png','zoodo-badge.png','zoodo-maskable-192.png','zoodo-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const CDN=u=>u.hostname==='cdn.jsdelivr.net'&&u.pathname.indexOf('/npm/@supabase/')===0;
const tell=()=>self.clients.matchAll({type:'window'}).then(l=>l.forEach(c=>c.postMessage({t:'maj'})));
const bd=t=>{const m=/name="build" content="(\d+)"/.exec(t||'');return m?+m[1]:0};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.origin!==location.origin&&!CDN(u))return;
 e.respondWith(caches.open(V).then(async ch=>{
  const hit=await ch.match(r,{ignoreSearch:u.origin===location.origin});
  const hc=hit&&hit.clone();
  const pg=u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('index.html'));
  const net=fetch(r,u.origin===location.origin?{cache:'no-cache'}:undefined).then(async res=>{
   if(res&&(res.ok||res.type==='opaque')){
    if(pg&&res.ok){const nb=bd(await res.clone().text()),ob=hc?bd(await hc.text().catch(()=>'')):0;
     if(hc&&nb<ob)return res;
     ch.put(r,res.clone());if(hc&&nb>ob)tell();return res}
    ch.put(r,res.clone())}
   return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  const res=await net;if(res)return res;
  return (await ch.match('index.html'))||new Response('',{status:504})}))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'ZooDo',{body:d.body||'',icon:'zoodo-192.png',badge:'zoodo-badge.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return self.clients.openWindow((e.notification.data&&e.notification.data.url)||'./')}))});
