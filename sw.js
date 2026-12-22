const CACHE = "bbl-v7";
const SHELL = [
  "./index.html",
  "./styles.css",
  "./themes.css",
  "./manifest.json",
  "./icon.svg",
  "./config.js",
  "./constants.js",
  "./utils.js",
  "./state.js",
  "./sync.js",
  "./workout.js",
  "./schedule.js",
  "./render-workout.js",
  "./render-plan.js",
  "./render-calendar.js",
  "./render-tools.js",
  "./setup.js",
  "./liquid-ether.js",
  "./liquid-chrome.js",
  "./waves.js",
  "./elastic-mesh.js",
  "./gradual-blur.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
