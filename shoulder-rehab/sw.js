/* Shoulder Rehab service worker: offline app shell, cached thumbnails, and downloaded clips. */
const VERSION = "srr-v1.4.1"; // bump on every release so phones get the update
const MEDIA = "srr-media"; // filled by Settings → Offline videos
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

// A new version installs in the background and waits; the page shows an
// "Update available" banner and sends SKIP_WAITING when the user taps Update.
self.addEventListener("install", e => {
  // cache: "reload" bypasses the browser HTTP cache (GitHub Pages caches for 10 min),
  // so an update never re-caches the previous version's files.
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))));
});

self.addEventListener("message", e => {
  if (!e.data) return;
  if (e.data.type === "SKIP_WAITING") self.skipWaiting();
  if (e.data.type === "VERSION" && e.ports[0]) e.ports[0].postMessage(VERSION);
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "srr-thumbs" && k !== MEDIA).map(k => caches.delete(k))))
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
  // App-hosted clips and posters: serve downloaded copies (with byte-range support,
  // which Safari needs for <video>), otherwise go to the network.
  if (url.pathname.includes("/media/")) {
    e.respondWith((async () => {
      const hit = await (await caches.open(MEDIA)).match(url.href);
      if (!hit) return fetch(req);
      return rangeResponse(hit, req.headers.get("range"));
    })());
    return;
  }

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

// Build a 206 Partial Content response from a cached full response.
async function rangeResponse(full, range) {
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m) return full;
  const blob = await full.blob();
  const size = blob.size;
  let start = m[1] === "" ? NaN : +m[1], end = m[2] === "" ? NaN : +m[2];
  if (isNaN(start)) { start = Math.max(size - (isNaN(end) ? 0 : end), 0); end = size - 1; } // suffix range: bytes=-N
  else if (isNaN(end) || end >= size) end = size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": full.headers.get("Content-Type") || "video/mp4",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}
if (typeof module !== "undefined") module.exports = { rangeResponse };
