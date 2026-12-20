// オフラインでも開けるようにする。
// 通信できるときは常に最新を取り、できないときだけ保存分を使う。
const CACHE = 'diary-v2'; // ファイルを変えたら数字を上げる
const FILES = [
  './',
  'index.html',
  'css/base.css',
  'css/components.css',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'js/main.js',
  'js/config.js',
  'js/pwa.js',
  'js/lib/dom.js',
  'js/lib/date.js',
  'js/lib/events.js',
  'js/lib/storage.js',
  'js/data/db.js',
  'js/data/schema.js',
  'js/data/store.js',
  'js/features/backup.js',
  'js/features/composer.js',
  'js/features/filter.js',
  'js/features/panels.js',
  'js/features/photo.js',
  'js/features/timeline.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('diary-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((r) => r || Response.error()))
  );
});
