const CACHE_NAME = 'footlocker-terminal-v1';
const ASSETS = [
  '/footlocker/index.html',
  '/footlocker/app.js',
  '/footlocker/manifest.json',
  '/footlocker/feet1.png',
  '/footlocker/icon-192.png',
  '/footlocker/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});