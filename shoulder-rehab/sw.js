/* Shoulder Rehab service worker: offline app shell + cached video thumbnails. */
const VERSION = "srr-v1.1.0";
const SHELL = [
  "./",
  "index.html",
  "css/app.css",
  "js/data.js",
  "js/app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "icons/maskable-512.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "srr-thumbs").map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // YouTube thumbnails: cache-first so exercise cards still show pictures offline.
  if (url.hostname === "i.ytimg.com") {
    e.respondWith(
      caches.open("srr-thumbs").then(async c => {
        const hit = await c.match(req);
        if (hit) return hit;
        try { const res = await fetch(req, { mode: "no-cors" }); c.put(req, res.clone()); return res; }
        catch (err) { return new Response("", { status: 504 }); }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return; // let video embeds etc. go to network
  if (url.pathname.endsWith(".mp4")) return; // media uses range requests; let the browser handle it

  // App shell: network-first for navigations (so updates arrive), cache fallback offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("index.html", copy)); return res; })
        .catch(() => caches.match("index.html"))
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  e.respondWith(
    caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })
  );
});
