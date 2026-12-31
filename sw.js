// App-shell cache only. Never cache Hub API or private data.
// Bump CACHE_VERSION on every static deploy.
const CACHE_VERSION = "iot-bot-web-v14";
const APP_SHELL = [
  "./",
  "./index.html",
  "./css/tokens.css",
  "./css/base.css",
  "./css/components.css",
  "./css/ios26.css",
  "./css/emotion.css",
  "./js/main.js",
  "./js/lib/hub-api.js",
  "./js/features/devices.js",
  "./js/features/ota.js",
  "./js/features/bot-commands.js",
  "./js/features/robot-stage.js",
  "./js/features/plugins.js",
  "./js/features/tabs.js",
  "./js/features/lan-devices.js",
  "./js/features/hub-settings.js",
  "./js/features/memory.js",
  "./js/features/schedules.js",
  "./js/lib/demo-store.js",
  "./js/lib/demo-data.js",
  "./manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))),
      ),
  );
});

self.addEventListener("fetch", (event) => {
  // Cross-origin (Hub API) requests go straight to the network, uncached.
  if (new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
