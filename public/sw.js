const CACHE_NAME = "mz-radar-shell-v9";
const SCOPE_PATH = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const withScope = (path) => `${SCOPE_PATH}${path}`;
const APP_SHELL = [withScope("/"), withScope("/manifest.webmanifest"), withScope("/icons/radar-chat-v2.svg")];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL.map(path => new Request(path, { cache: "reload" })))));
});

self.addEventListener("message", (event) => { if (event.data?.type === "SKIP_WAITING") self.skipWaiting(); });

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("mz-radar-shell-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(withScope("/"))) return;

  // The update probe and release metadata must never use the offline shell.
  if (url.pathname === withScope("/release.json") || (request.mode !== "navigate" && url.searchParams.has("_radar_update"))) {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const shell = withScope("/");
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response.ok && url.pathname === shell) {
          try { await cache.put(shell, response.clone()); } catch { /* Storage may be full. */ }
        }
        if (response.ok || response.status < 500) return response;
        return (await cache.match(shell)) || response;
      } catch {
        return (await cache.match(shell)) || Response.error();
      }
    })());
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok && new URL(request.url).origin === self.location.origin) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => Response.error());
    })
  );
});
