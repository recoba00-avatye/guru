/* 플레이비 행운 상자 프로토타입 — 공통 모듈 (상태 · 광고 자리표시 · 토스트 · 상자 연출) */
(function () {
  'use strict';
  /* 미리보기(preview.html)에서 띄운 씬은 별도 저장소를 써서 실제 앱 진행 상태에 영향을 주지 않음 */
  try { if (new URLSearchParams(location.search).get('demo') === '1') sessionStorage.setItem('playb.demo', '1'); } catch (e) { /* noop */ }
  const DEMO = (() => { try { return sessionStorage.getItem('playb.demo') === '1'; } catch (e) { return false; } })();
  /* 미리보기에서 '광고 화면 보기'를 끈 경우 광고 자리를 건너뜀 */
  try { const sk = new URLSearchParams(location.search).get('skipad'); if (sk === '1') sessionStorage.setItem('playb.skipad', '1'); else if (sk === '0') sessionStorage.removeItem('playb.skipad'); } catch (e) { /* noop */ }
  const SKIP_AD = DEMO && (() => { try { return sessionStorage.getItem('playb.skipad') === '1'; } catch (e) { return false; } })();
  const KEY = DEMO ? 'playb.luckybox.demo.v1' : 'playb.luckybox.v1';
  /* 레벨별 상자 1개당 필요한 클로버, 레벨당 보드 수 (기획안 운영 설정값 자리) */
  const LEVELS = [
    { cpb: 50, rewards: [[1, .6], [2, .3], [3, .1]] },
    { cpb: 500, rewards: [[5, .5], [6, .25], [7, .1], [8, .08], [9, .04], [10, .03]] },
    { cpb: 1000, rewards: [[10, .6], [12, .3], [20, .1]] },
  ];
  const BOARDS_PER_LEVEL = 2;
  const BOX_COUNT = 5;

  function initialState() {
    // 시안 상태: 1·2번 개봉, 3번 열 수 있음, 4·5번 잠김
    return { lv: 0, board: 0, opened: [true, true, false, false, false], clovers: 150, notice: null, complete: false, pending: null, adMode: 'interstitial' };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.opened)) return Object.assign(initialState(), s); } catch (e) { /* 저장소 사용 불가 */ }
    return initialState();
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* noop */ } }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { /* noop */ } return initialState(); }

  const cpb = (s) => LEVELS[s.lv].cpb;
  const cap = (s) => cpb(s) * BOX_COUNT;
  const unlocked = (s) => Math.min(BOX_COUNT, Math.floor(s.clovers / cpb(s)));
  const nextIndex = (s) => { for (let i = 0; i < unlocked(s); i++) if (!s.opened[i]) return i; return -1; };
  function pickReward(s) {
    const r = Math.random(); let acc = 0;
    for (const [v, p] of LEVELS[s.lv].rewards) { acc += p; if (r < acc) return v; }
    return LEVELS[s.lv].rewards[0][0];
  }
  /* 보상 확인 후 상태 반영: 상자 개봉 → 보드 완료 시 새 보드/레벨업/오늘 완료 */
  function applyOpen(s, idx) {
    s.opened[idx] = true; s.notice = null;
    if (s.opened.every(Boolean)) {
      s.board += 1;
      const nextLv = Math.floor(s.board / BOARDS_PER_LEVEL);
      if (nextLv >= LEVELS.length) { s.complete = true; }
      else {
        const lvUp = nextLv !== s.lv; s.lv = nextLv;
        s.opened = [false, false, false, false, false]; s.clovers = 0;
        s.notice = lvUp ? 'levelup' : 'newboard';
      }
    }
    return s;
  }

  /* ---------- 토스트 (Toast Message Case · Position=Top) ---------- */
  let toastTimer = null;
  function toast(text, opts) {
    opts = opts || {};
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); document.body.appendChild(wrap); }
    wrap.innerHTML = '';
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = `<div class="toast__msg">${opts.icon === false ? '' : '<img src="assets/ic/clover.svg" alt="">'}<p class="t-sm-m ellipsis"></p></div>${opts.close === false ? '' : '<button class="toast__x" type="button" aria-label="닫기"><img src="assets/ic/x-white.svg" alt=""></button>'}`;
    t.querySelector('p').textContent = text;
    const close = () => { t.classList.add('is-out'); setTimeout(() => t.remove(), 200); };
    if (t.querySelector('.toast__x')) t.querySelector('.toast__x').addEventListener('click', close);
    wrap.appendChild(t);
    clearTimeout(toastTimer); toastTimer = setTimeout(close, opts.duration || 2400);
  }

  /* ---------- 광고 (SDK 자리 표시) ----------
     type: 'interstitial' | 'rewarded'. 실제 앱에서는 Apps in Toss 광고 SDK 호출로 교체 */
  function showAd(type) {
    if (SKIP_AD) return Promise.resolve({ rewarded: type === 'rewarded' });
    return new Promise((resolve) => {
      const el = document.createElement('div'); el.className = 'ad'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '광고');
      el.innerHTML = `<span class="ad__type t-xs-m">${type === 'rewarded' ? '보상형 광고' : '전면 광고'}</span><p class="ad__label">AD</p><button class="ad__ctrl t-sm-sb" type="button" disabled></button>`;
      document.body.appendChild(el);
      const btn = el.querySelector('.ad__ctrl');
      let left = type === 'rewarded' ? 5 : 3;
      const tick = () => {
        if (left > 0) { btn.textContent = left + ''; btn.setAttribute('aria-label', left + '초 후 닫을 수 있어요'); left--; setTimeout(tick, 1000); }
        else { btn.disabled = false; btn.innerHTML = '<img src="assets/ic/x-white.svg" alt="">'; btn.setAttribute('aria-label', '광고 닫기'); }
      };
      tick();
      btn.addEventListener('click', () => { if (btn.disabled) return; el.remove(); resolve({ rewarded: type === 'rewarded' }); });
    });
  }

  /* ---------- 상자 연출 (Lucky Box Dimed + 24프레임 스프라이트) ----------
     1프레임 정지 + 움찔 1초 → 2~24프레임(24fps) → 17프레임부터 빛·파티클이 번지며 화면을 흰색으로 덮음 */
  const FPS = 24;
  function setFrame(el, f) { const c = f % 6, r = Math.floor(f / 6); el.style.backgroundPosition = `${c * 20}% ${r * 100 / 3}%`; }
  function mountLucky(page) {
    const el = document.createElement('div');
    el.className = 'lucky' + (page ? ' lucky--page' : '');
    el.innerHTML = '<div class="lucky__glow"></div><div class="lucky__stage"><div class="lucky__box" role="img" aria-label="행운 상자를 여는 중"></div></div><div class="lucky__burst"></div><canvas class="lucky__fx" aria-hidden="true"></canvas><div class="lucky__flash"></div>';
    document.body.appendChild(el);
    return el;
  }
  /* 화면이 흰색으로 완전히 덮이면 onCovered 호출 (그 뒤 팝업/페이지 전환) */
  function playLuckyBox(opts) {
    const el = opts.el; const box = el.querySelector('.lucky__box');
    el.classList.remove('is-bloom', 'is-out', 'is-white'); el.classList.add('is-on');
    setFrame(box, 0); box.classList.remove('is-pop'); void box.offsetWidth; box.classList.add('is-pop');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      box.classList.remove('is-pop');
      let f = 1;
      const iv = setInterval(() => {
        setFrame(box, f);
        if (f === 16) bloom();
        if (f >= 23) clearInterval(iv);
        f++;
      }, 1000 / FPS);
    }, reduce ? 200 : 1000);
    function bloom() {
      el.classList.add('is-bloom'); particles(el.querySelector('.lucky__fx'));
      setTimeout(() => opts.onCovered && opts.onCovered(), 1100);
    }
  }
  /* 버튼을 누르기 전 대기: 1프레임(닫힌 상자)에서 '움찔'(1초)을 0.8초 쉬며 반복. 반환값을 호출하면 멈춤 */
  function idleLucky(el) {
    const box = el.querySelector('.lucky__box');
    el.classList.remove('is-bloom', 'is-out', 'is-white'); el.classList.add('is-on'); setFrame(box, 0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    let stopped = false, t = 0;
    const run = () => { if (stopped) return; box.classList.remove('is-pop'); void box.offsetWidth; box.classList.add('is-pop'); t = setTimeout(run, 1800); };
    run();
    return () => { stopped = true; clearTimeout(t); box.classList.remove('is-pop'); };
  }
  function hideLucky(el, done) {
    el.classList.add('is-out');
    setTimeout(() => { el.classList.remove('is-on', 'is-out', 'is-bloom'); done && done(); }, 520);
  }
  /* 원형 파티클 (상자 중앙 빛 지점에서) */
  function particles(cv) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d'), dpr = Math.min(3, window.devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ox = W / 2 - 3, oy = H / 2 + 16, P = [], R = (a, b) => a + Math.random() * (b - a);
    const cols = ['#FFF4C2', '#FFD84D', '#FFC22E', '#FFAA1F', '#FF8A2B', '#FFFFFF'];
    const emit = (n, delay, sMin, sMax) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() < .6 ? R(-Math.PI * .92, -Math.PI * .08) : R(0, Math.PI * 2), sp = R(sMin, sMax), k = Math.random();
        P.push({ x: ox + R(-10, 10), y: oy + R(-6, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: -delay, life: R(.55, 1.05),
          size: k < .2 ? R(5, 7.5) : k < .6 ? R(3, 5) : R(1.8, 3), c: cols[(Math.random() * cols.length) | 0] });
      }
    };
    emit(46, 0, 300, 780); emit(26, .1, 180, 520); emit(16, .22, 120, 380);
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; ctx.clearRect(0, 0, W, H); let alive = 0;
      for (const p of P) {
        p.t += dt; if (p.t < 0) { alive++; continue; }
        const u = p.t / p.life; if (u >= 1) continue; alive++;
        const drag = Math.pow(.06, dt); p.vx *= drag; p.vy *= drag; p.vy += 180 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, u < .15 ? u / .15 : 1 - Math.pow((u - .15) / .85, 1.6));
        ctx.fillStyle = p.c; ctx.shadowColor = 'rgba(255,190,40,.85)'; ctx.shadowBlur = p.size * 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - u * .5), 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      if (alive) requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(tick);
  }

  /* 서비스 워커 */
  /* ---------- PWA 업데이트 ----------
     새 버전(sw.js의 VERSION 변경)이 설치되면 하단에 '새 버전이 있어요 · 업데이트하기' 토스트.
     누르면 새 서비스 워커로 교체하고 새로고침해 최신 파일로 다시 열림.
     앱으로 돌아올 때마다·30분마다 새 버전 확인 */
  let updating = false;
  function showUpdate(worker) {
    if (!worker || document.querySelector('.upd')) return;
    const w = document.createElement('div'); w.className = 'upd';
    w.innerHTML = '<div class="toast toast--update" role="status"><div class="toast__msg"><p class="t-sm-m">새 버전이 있어요</p></div><button class="toast__act t-sm-sb" type="button">업데이트하기</button></div>';
    document.body.appendChild(w);
    const btn = w.querySelector('.toast__act');
    btn.addEventListener('click', () => {
      if (updating) return; updating = true;
      btn.disabled = true; btn.textContent = '업데이트 중…';
      worker.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(() => location.reload(), 4000);   // controllerchange가 오지 않는 경우 대비
    });
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing; if (!nw) return;
          nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdate(nw); });
        });
        const check = () => reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
        setInterval(check, 30 * 60 * 1000);
      }).catch(() => {});
    });
  }

  window.PB = { load, save, reset, cpb, cap, unlocked, nextIndex, pickReward, applyOpen, toast, showAd, mountLucky, playLuckyBox, idleLucky, hideLucky, DEMO, BOX_COUNT, LEVELS };
})();
