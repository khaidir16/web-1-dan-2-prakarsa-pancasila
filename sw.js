/*
 * Service worker PRAKARSA: aset disimpan saat instalasi agar website tetap jalan tanpa internet.
 * Strategi network-first: saat online selalu mengambil versi terbaru, saat offline memakai cache.
 * Naikkan VERSION dan perbarui ASSETS setiap kali berkas ditambah/diganti nama.
 */
const VERSION = "prakarsa-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./assets/logo.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/fonts/pjs-latin.woff2",
  "./assets/fonts/pjs-latin-ext.woff2",
  "./assets/fonts/fraunces-latin.woff2",
  "./assets/batik/kawung.svg",
  "./assets/batik/parang.svg",
  "./assets/batik/truntum.svg",
  "./js/core.js",
  "./js/data.js",
  "./js/app/base.js",
  "./js/app/home.js",
  "./js/app/pbl.js",
  "./js/app/pjbl.js",
  "./js/app/evaluasi.js",
  "./js/app/lkpd.js",
  "./js/app/portofolio.js",
  "./js/app/modul.js",
  "./js/app/observasi.js",
  "./js/app/dosen.js",
  "./js/app/analitik.js",
  "./js/app/main.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("./index.html")))
  );
});
