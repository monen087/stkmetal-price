const CACHE_NAME = 'monstkmetal-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Network first: ลองดึงจากเน็ตก่อนเสมอ ถ้าไม่มีค่อยใช้ cache
  event.respondWith(
    fetch(event.request).then((response) => {
      // เก็บลง cache ถ้าเป็นไฟล์ของเราเอง
      if (event.request.url.startsWith(self.location.origin)) {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
      }
      return response;
    }).catch(() => {
      // ถ้าไม่มีเน็ต ค่อยใช้ cache แทน
      return caches.match(event.request);
    })
  );
});
