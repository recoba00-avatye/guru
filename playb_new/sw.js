// 앱 파일 캐시 (오프라인 실행). 파일을 바꾸면 VERSION을 올려 주세요.
const VERSION = 'playb-luckybox-v21';
const ASSETS = ['./', './assets/bg_day.gif', './assets/bg_night.gif', './assets/box-sm-locked.png', './assets/box-sm.png', './assets/box.png', './assets/clover_sp.png', './assets/game-thumb.webp', './assets/ic/arrow-left.svg', './assets/ic/attend-done.svg', './assets/ic/attend.svg', './assets/ic/back.svg', './assets/ic/caret-right.svg', './assets/ic/caret-sm.svg', './assets/ic/cate-action.svg', './assets/ic/cate-adventure.svg', './assets/ic/cate-all.svg', './assets/ic/cate-casual.svg', './assets/ic/cate-hot.svg', './assets/ic/cate-puzzle.svg', './assets/ic/cate-rpg.svg', './assets/ic/cate-sports.svg', './assets/ic/cate-strategy.svg', './assets/ic/check-circle.svg', './assets/ic/check-off.svg', './assets/ic/check-on.svg', './assets/ic/check.svg', './assets/ic/close.svg', './assets/ic/clover.svg', './assets/ic/coin-toss.svg', './assets/ic/coin.svg', './assets/ic/dots.svg', './assets/ic/heart.svg', './assets/ic/mission-bus.svg', './assets/ic/mission-game.svg', './assets/ic/mission-pad.svg', './assets/ic/pencil.svg', './assets/ic/tab-game.svg', './assets/ic/tab-home.svg', './assets/ic/tab-my.svg', './assets/ic/tail-down-white.svg', './assets/ic/tail-down.svg', './assets/ic/tail-up.svg', './assets/ic/warning-circle.svg', './assets/ic/x-circle.svg', './assets/ic/x-white.svg', './assets/lg-thumb.webp', './assets/logo-lite.png', './assets/logo.png', './assets/luckybox-sprite.webp', './assets/mari-jump.webp', './assets/mari.webp', './assets/mari_fail.png', './assets/mari_success.png', './assets/point.png', './assets/shot1.webp', './assets/shot2.webp', './assets/shot3.webp', './assets/thumb.webp', './css/app.css', './fonts/Pretendard-Black.subset.woff2', './fonts/Pretendard-Bold.subset.woff2', './fonts/Pretendard-Medium.subset.woff2', './fonts/Pretendard-SemiBold.subset.woff2', './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './index.html', './js/common.js', './js/home.js', './js/tabs.js', './manifest.webmanifest', './open.html', './preview.html'];
// 새 버전은 설치 후 대기 → 화면의 '업데이트하기'를 누르면 SKIP_WAITING 메시지로 교체 (첫 설치는 바로 활성화)
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS))); });
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('playb-luckybox-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // 페이지는 네트워크 우선, 오프라인이면 캐시
    e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(url.pathname.endsWith('/') ? './' : e.request, cp)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
