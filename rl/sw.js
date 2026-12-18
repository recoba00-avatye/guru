/* 행운룰렛 서비스워커 — 셸/에셋 캐시 우선, HTML 네트워크 우선 */
const VERSION = 'rp-v17';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './css/tokens.css', './css/app.css',
  './js/data.js', './js/app.js',
  './assets/img/hero-wide.webp', './assets/img/otter-tube.webp', './assets/img/otter-net.webp', './assets/img/otter-trap.webp', './assets/img/otter-repair.webp', './assets/img/otter-fortune.webp', './assets/svg/ticket.svg', './assets/wheel/5-disc.svg', './assets/wheel/pin.svg',
  './assets/icons/icon-192.png'
];

self.addEventListener('install', (e) => {
  // 새 버전은 바로 교체하지 않고 대기 → 앱이 알림을 띄운 뒤 SKIP_WAITING 메시지로 적용.
  // 단, 업데이트 알림 기능이 없던 옛 버전(rp-v1~v8)에서 넘어오는 경우엔 알림을 띄울 수 없으니 바로 교체
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => caches.keys()).then((keys) => {
    const legacy = keys.some((k) => /^rp-v[1-8]$/.test(k));
    if (legacy) return self.skipWaiting();
  }));
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 페이지: 네트워크 우선 → 실패 시 캐시된 셸
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 같은 출처 정적 파일 + 폰트 CDN: 캐시 우선, 백그라운드 갱신
  if (url.origin === location.origin || url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
