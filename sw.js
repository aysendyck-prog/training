// Räumt nur die alten Offline-Kopien weg. Die Einträge im Browser bleiben unberührt.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^(training|basislager)-/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
