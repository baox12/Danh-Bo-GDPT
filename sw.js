// Service worker: lưu sẵn "vỏ" app (màn hình chờ, biểu tượng) để mở nhanh.
// Dữ liệu thật vẫn lấy trực tiếp từ Google Apps Script mỗi lần mở.
// Khi sửa bất kỳ file nào trong thư mục pwa/, hãy tăng số phiên bản dưới đây.
const VERSION = 'danh-bo-v1';
const SHELL = [
  './',
  './index.html',
  './config.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Chỉ xử lý file của chính trang PWA; mọi request tới Google đi thẳng ra mạng.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Mạng trước, lỗi mạng thì dùng bản đã lưu → luôn nhận cấu hình mới nhất khi có mạng.
  event.respondWith(
    fetch(event.request)
      .then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request).then(r => r || caches.match('./index.html')))
  );
});
