// Game files: from the phone's cache. The page itself: from the network when there is one, so updates arrive.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const home = new URL("./", self.location.href).href;
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(home)) return;
  if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      const saved = await caches.match(home);
      const live = fetch(e.request).then(r => r.ok ? r : Promise.reject(new Error("bad answer")));
      if (!saved) return live;
      live.catch(() => {});
      return Promise.race([live.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 3000))]);
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
