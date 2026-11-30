// Replaces the old address's offline worker: it removes the cached copy of the app and itself, so
// the next visit loads the bridge page (index.html), which forwards to Halo's own address. Open
// pages are not reloaded here; the old app reloads by itself when it is safe (src/lib/pwaUpdate.ts).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key);
      await self.registration.unregister();
    })(),
  );
});
