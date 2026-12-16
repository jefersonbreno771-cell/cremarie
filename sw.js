/* O app da CreMarie mudou para https://cardapiocremarie.github.io/
   Este service worker substitui o antigo, limpa o cache e leva quem abrir o app instalado para o endereço novo. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.clients.claim();
    for (const c of await self.clients.matchAll({ type: "window" })) {
      try { await c.navigate("https://cardapiocremarie.github.io/"); } catch (err) {}
    }
    await self.registration.unregister();
  })());
});
