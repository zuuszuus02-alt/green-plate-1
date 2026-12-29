const CACHE='green-plate-v2';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/','/app.js','/qr.js','/style.css','/icon.svg','/icon-192.png','/icon-512.png','/manifest.webmanifest']))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&!new URL(e.request.url).pathname.startsWith('/api/'))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
