/* O app da CreMarie mudou para https://cardapiocremarie.github.io/
   Este service worker substitui o do app antigo: apaga o cache velho, se desliga
   e recarrega a tela, que então mostra o aviso pra instalar o app novo. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.clients.claim();
    const janelas = await self.clients.matchAll({ type: "window" });
    await self.registration.unregister();
    for (const c of janelas) {
      try { await c.navigate(c.url); } catch (err) {}
    }
  })());
});
