const CACHE_NAME = "synqrix-noted-panel-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/maskable-icon.svg",
  "./src/app.js",
  "./src/styles.css",
  "./src/components/icons.js",
  "./src/components/layout.js",
  "./src/components/ui.js",
  "./src/data/demoData.js",
  "./src/data/store.js",
  "./src/utils/format.js",
  "./src/views/dashboard.js",
  "./src/views/links.js",
  "./src/views/notes.js",
  "./src/views/projects.js",
  "./src/views/reminders.js",
  "./src/views/search.js",
  "./src/views/settings.js",
  "./src/views/tasks.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
