// Seite auch ohne Netz öffnen: erst Netz, sonst letzte Kopie. Daten laufen nicht hierüber.
const C="essen-1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","stil.css","verbindung.js","huelle.js","rezepte.js","preise.js","essen.js","scan.js","start.js","bild.jpg","manifest.webmanifest","icon-192.png","lib/firebase-app-compat.js","lib/firebase-firestore-compat.js","font/figtree-400.woff2","font/figtree-600.woff2","font/figtree-700.woff2","font/np-700.woff2"])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("essen-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),stop=new AbortController(),t=setTimeout(()=>stop.abort(),4000);
    try{const r=await fetch(e.request,{signal:stop.signal,cache:"no-cache"});clearTimeout(t);if(r.ok)c.put(e.request,r.clone());return r}
    catch(x){clearTimeout(t);return(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==="navigate"&&await c.match("./"))||fetch(e.request)}})())});
