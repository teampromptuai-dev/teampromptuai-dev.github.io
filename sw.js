// PROMPTU AI STUDIOS app: always loads the live site (no offline cache), so updates show instantly.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{});
