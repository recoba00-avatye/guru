/* 홈 화면 — 오늘의 행운 상자 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let S = params.has('reset') ? PB.reset() : PB.load();
  /* 광고 타입: ?ad=interstitial(전면, 페이지 이동) | ?ad=rewarded(일반 AD, 홈 위 연출) */
  if (params.get('ad') === 'rewarded' || params.get('ad') === 'normal') S.adMode = 'rewarded';
  else if (params.get('ad') === 'interstitial') S.adMode = 'interstitial';
  PB.save(S);
  if (params.has('reset') || params.has('ad') || params.has('scene')) history.replaceState(null, '', location.pathname);

  /* ---------- 게임 리스트 (시안 순서) ---------- */
  const reward = '<div class="reward t-sm-m"><span class="reward__i"><img src="assets/ic/coin.svg" alt="포인트">10</span><span class="reward__sep"></span><span class="reward__i"><img src="assets/ic/clover.svg" alt="클로버">10</span></div>';
  const btn = '<div class="btn-type"><button class="btn-sm btn-sm--line t-xs-sb" type="button" data-go="#game/1">게임하기</button></div>';
  const item = () => `<div class="li"><div class="item"><div class="thumb thumb--img"><img src="assets/thumb.webp" alt=""></div><div class="info"><p class="info__title t-base-m ellipsis">Title Text Area</p>${reward}</div>${btn}</div></div>`;
  const lg = () => `<div class="li-lg"><div class="li-lg__thumb"><img src="assets/lg-thumb.webp" alt="" loading="lazy"></div><div class="item"><div class="thumb thumb--img"><img src="assets/thumb.webp" alt=""></div><div class="info"><p class="info__title t-base-m ellipsis">Title Text Area</p>${reward}</div>${btn}</div></div>`;
  const recent = () => `<section class="recent" aria-labelledby="recentTitle"><div class="recent__card"><div class="recent__head"><h2 class="sec-title t-lg-sb" id="recentTitle">최근 플레이한 게임</h2><button class="recent__more" type="button" aria-label="최근 플레이한 게임 더보기" data-go="#my"><img src="assets/ic/caret-right.svg" alt=""></button></div><div class="recent__scroll"><ul class="recent__list">${Array.from({ length: 8 }, () => '<li><a href="#game/1"><img src="assets/thumb.webp" alt=""></a><p class="t-sm-m ellipsis">게임제목영역</p></li>').join('')}</ul><div class="recent__fade"></div></div></div></section>`;
  $('gamesList').innerHTML = [item(), item(), item(), lg(), item(), item(), recent(), item(), item(), lg()].join('');

  /* ---------- 행운 상자 렌더 ---------- */
  const gauge = $('gauge'), fill = $('gaugeFill');
  const slots = [];
  for (let i = 0; i < PB.BOX_COUNT; i++) {
    const s = document.createElement('div'); s.className = 'slot';
    s.innerHTML = '<i class="slot__dot" aria-hidden="true"></i><button class="box" type="button"></button>';
    gauge.appendChild(s); slots.push(s);
  }
  /* 열 수 있는 상자 중 하나를 골라(선택) 열 수 있음 — 프로토타입 동작 */
  const avail = (i) => !S.complete && !S.opened[i] && i < PB.unlocked(S);
  function fixSel() { if (S.sel == null || !avail(S.sel)) { const i = PB.nextIndex(S); S.sel = i < 0 ? null : i; } return S.sel; }
  function boxState(i) {
    if (S.complete || S.opened[i]) return 'opened';
    if (avail(i)) return i === S.sel ? 'selected' : 'open';
    return 'locked';
  }
  function fillWidth(W) {
    if (S.complete) return W;
    const p = S.clovers / PB.cpb(S), slot = W / PB.BOX_COUNT, ctr = (k) => slot * (k + .5), over = slot * (6.4 / 57.6);
    if (p <= 0) return 0;
    if (p >= PB.BOX_COUNT) return W;
    const k = Math.floor(p), frac = p - k;
    if (k === 0) return frac * (ctr(0) + over);
    return Math.min(W, ctr(k - 1) + over + frac * slot);
  }
  function caption() {
    if (S.complete) return '오늘의 상자를 모두 열었어요';
    if (S.notice === 'newboard') return '새로운 상자 5개가 준비됐어요';
    if (S.notice === 'levelup') return `이제 상자 1개당 클로버 ${PB.cpb(S).toLocaleString()}개가 필요해요`;
    if (S.clovers >= PB.cap(S) && PB.nextIndex(S) >= 0) return '클로버가 가득 찼어요. 먼저 상자를 열어요';
    if (PB.nextIndex(S) >= 0) return '클로버·미개봉 상자는 매일 자정에 사라져요';
    return `다음 상자까지 클로버 ${(PB.cpb(S) - (S.clovers % PB.cpb(S))).toLocaleString()}개 남았어요`;
  }
  function render() {
    fixSel();
    $('lv').textContent = 'LV.' + (S.lv + 1);
    slots.forEach((s, i) => {
      const st = boxState(i), b = s.querySelector('.box');
      b.className = 'box box--' + st;
      b.dataset.i = i;
      b.disabled = st !== 'selected' && st !== 'open';
      b.setAttribute('aria-label', `상자 ${i + 1} ${({ opened: '열었음', selected: '선택됨', open: '열 수 있음', locked: '잠김' })[st]}`);
      b.setAttribute('aria-pressed', String(st === 'selected'));
      b.innerHTML = st === 'opened' ? '<img src="assets/ic/check.svg" alt="">' : `<img src="assets/${st === 'locked' ? 'box-sm-locked.png' : 'box-sm.png'}" alt="">`;
    });
    fill.style.width = fillWidth(gauge.clientWidth) + 'px';
    $('getBtn').disabled = S.complete || PB.nextIndex(S) < 0;
    $('caption').textContent = caption();
  }
  new ResizeObserver(render).observe(gauge);
  render();

  /* ---------- 이용규칙 툴팁 ---------- */
  const rules = $('rules'), infoBtn = $('infoBtn');
  const setRules = (open) => { rules.hidden = !open; infoBtn.setAttribute('aria-expanded', String(open)); };
  infoBtn.addEventListener('click', (e) => { e.stopPropagation(); setRules(rules.hidden); });
  $('rulesClose').addEventListener('click', () => setRules(false));
  document.addEventListener('click', (e) => { if (!rules.hidden && !rules.contains(e.target)) setRules(false); });

  /* ---------- 마리 점프 (최상단) ----------
     · 누르고 있는 동안 마리가 점프, 누를 때마다 클로버 +1
     · 타이머 미션 ON: 3초 동안 꾹 누르면 성공(상자 1개 분량 클로버 보너스), 그 전에 떼면 실패
     · 낮/밤: 실제 시각 기준 12시간씩 — 06:00~17:59 낮, 18:00~05:59 밤 */
  const TIMER_MISSION = true, DURATION = 3000, CIRC = 113.097;
  const mj = $('mj'), msg = $('mjMsg'), mjPop = $('mjPop'), popImg = $('mjPopImg');
  const tBadge = $('mjTimer'), tText = $('mjTimerT'), tPg = $('mjTimerPg');
  tBadge.classList.toggle('is-on', TIMER_MISSION);
  function applyDayNight() { const h = new Date().getHours(); mj.classList.toggle('is-night', h >= 18 || h < 6); }
  applyDayNight(); setInterval(applyDayNight, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyDayNight(); });

  let holding = false, done = false, timer = null;
  function addClover(n) {
    if (S.complete) return 0;
    const add = Math.min(n, PB.cap(S) - S.clovers); if (add <= 0) return 0;
    S.clovers += add; S.notice = null; render(); PB.save(S); return add;
  }
  function resetTimer() { clearInterval(timer); timer = null; tText.textContent = '3'; tPg.style.strokeDashoffset = CIRC; }
  function stopAnim() { mj.classList.remove('playing'); mj.classList.add('paused-anim'); }
  function hidePop() { mjPop.classList.remove('is-on'); done = false; msg.style.opacity = '1'; resetTimer(); }
  function result(ok) {
    stopAnim(); msg.style.opacity = '0';
    popImg.src = ok ? 'assets/mari_success.png' : 'assets/mari_fail.png';
    popImg.alt = ok ? '미션 성공' : '미션 실패';
    mjPop.classList.add('is-on'); done = true;
    if (ok) {
      const add = addClover(PB.cpb(S));
      if (add) { PB.toast(`미션 성공! 클로버 ${add}개 받았어요`); }
      else if (!S.complete) PB.toast('클로버가 가득 찼어요. 먼저 상자를 열어요', { icon: false });
    }
  }
  function start() {
    if (done) { hidePop(); return; }
    if (holding) return;
    holding = true; msg.style.opacity = '0';
    addClover(1);
    mj.classList.add('playing'); mj.classList.remove('paused-anim');
    if (!TIMER_MISSION) return;
    const t0 = Date.now(); clearInterval(timer);
    timer = setInterval(() => {
      const el = Date.now() - t0;
      tText.textContent = Math.ceil(Math.max(0, DURATION - el) / 1000);
      tPg.style.strokeDashoffset = CIRC * (1 - Math.min(1, el / DURATION));
      if (el >= DURATION) { clearInterval(timer); timer = null; result(true); }
    }, 30);
  }
  function end(cancelled) {
    if (!holding) return;
    holding = false;
    if (!TIMER_MISSION || done) return;
    if (cancelled) { stopAnim(); resetTimer(); msg.style.opacity = '1'; return; } // 스크롤 등으로 취소되면 조용히 원복
    clearInterval(timer); timer = null; result(false);
  }
  /* ---------- 상단 출석하기 ----------
     출석 전: 달력 아이콘 통통 + 빨간 점 / 누르면 출석 페이지로 이동 → 돌아오면 출석 완료(회색 달력, 한 번 톡) + 토스트
     출석 완료 후 누르면 토스트만 · 진입할 때마다 미출석으로 초기화 */
  const attendBtn = $('attendBtn');
  /* 앱에 들어올 때마다 미출석 상태로 시작 (저장하지 않음) */
  let attendDone = false;
  const attended = () => attendDone;
  function renderAttend(pop) {
    const done = attended();
    attendBtn.classList.toggle('is-done', done);
    attendBtn.querySelector('.attend__ic').src = done ? 'assets/ic/attend-done.svg' : 'assets/ic/attend.svg';
    attendBtn.querySelector('.attend__t').textContent = done ? '출석완료' : '출석하기';
    if (pop && done) { attendBtn.classList.remove('is-pop'); void attendBtn.offsetWidth; attendBtn.classList.add('is-pop'); }
  }
  renderAttend(false);
  /* 출석 페이지 (자리 표시) — 실제 앱에서는 출석체크 페이지로 이동. 뒤로 가기로 돌아오면 출석 완료 처리 */
  function openAttendPage() {
    return new Promise((resolve) => {
      const el = document.createElement('div'); el.className = 'ad ad--page'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '출석체크 페이지');
      el.innerHTML = '<div class="ad__head"><button class="ad__back" type="button" aria-label="뒤로 가기"><img src="assets/ic/arrow-left.svg" alt=""></button><span class="t-lg-sb">출석체크</span></div><p class="ad__label">출석 페이지</p><p class="ad__sub t-sm-m">실제 출석체크 페이지로 이동하는 자리예요</p>';
      document.body.appendChild(el);
      el.querySelector('.ad__back').addEventListener('click', () => { el.remove(); resolve(); });
    });
  }
  const ATTEND_DONE_MSG = '출석완료! 내일 출석 시 NP 받아요';
  attendBtn.addEventListener('click', async () => {
    if (attended()) { PB.toast(ATTEND_DONE_MSG, { icon: false }); return; }
    if (attendBtn.dataset.busy) return; attendBtn.dataset.busy = '1';
    await openAttendPage();
    attendDone = true;
    delete attendBtn.dataset.busy;
    renderAttend(true); PB.toast(ATTEND_DONE_MSG, { icon: false });
  });
  mj.addEventListener('pointerdown', (e) => { if (e.button > 0 || e.target.closest('.attend')) return; start(); });
  window.addEventListener('pointerup', () => end(false));
  window.addEventListener('pointercancel', () => end(true));
  mj.addEventListener('contextmenu', (e) => e.preventDefault());
  mj.addEventListener('keydown', (e) => { if (e.target !== mj) return; if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  mj.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') end(false); });
  /* 타이머 미션 OFF일 때: 점프 1회 완료 시 성공 */
  $('mjChar').addEventListener('animationiteration', () => { if (!TIMER_MISSION && !holding && !done) result(true); });

  /* ---------- 받기 → 행운 상자 도착 다이얼로그 ---------- */
  const arrive = $('arrive'), watchBtn = $('watchBtn');
  const watchLabel = watchBtn.innerHTML;
  function openArrive() { if (fixSel() == null) return; PB.save(S); render(); setRules(false); arrive.hidden = false; }
  function closeArrive() { arrive.hidden = true; watchBtn.disabled = false; watchBtn.innerHTML = watchLabel; }
  $('getBtn').addEventListener('click', openArrive);
  gauge.addEventListener('click', (e) => {
    const b = e.target.closest('.box'); if (!b || b.disabled) return;
    const i = +b.dataset.i;
    if (b.classList.contains('box--selected')) { openArrive(); return; }
    if (avail(i)) { S.sel = i; S.notice = null; PB.save(S); render(); }
  });
  arrive.addEventListener('click', (e) => { if (e.target === arrive && !watchBtn.disabled) closeArrive(); });

  watchBtn.addEventListener('click', () => {
    if (watchBtn.disabled) return;
    watchBtn.disabled = true; watchBtn.innerHTML = '<span class="spinner" aria-label="광고 불러오는 중"></span>';
    const idx = fixSel(); PB.save(S);
    if (S.adMode === 'interstitial') {
      /* 인터스티셜: 화면 전환(페이지 이동) 시점에 광고 노출 → 행운 상자 페이지 */
      setTimeout(() => { location.href = 'open.html?box=' + idx; }, 500);
      return;
    }
    /* 일반 AD(보상형): 홈 위에서 광고 → 상자 연출 → 보상 팝업 */
    setTimeout(() => { closeArrive(); playRewarded(idx, true); }, 500);
  });
  async function playRewarded(idx, withAd) {
    if (withAd) await PB.showAd('rewarded');
    const lucky = PB.mountLucky(false);
    PB.playLuckyBox({ el: lucky, onCovered: () => {
      S.pending = { idx, amount: PB.pickReward(S) }; PB.save(S);
      showReward();
      PB.hideLucky(lucky, () => lucky.remove());
    } });
  }

  /* ---------- 보상지급 팝업 ---------- */
  const pop = $('rewardPop');
  function showReward() {
    if (!S.pending) return;
    $('rewardTitle').textContent = `${S.pending.amount.toLocaleString()}원 받았어요!`;
    pop.hidden = false;
  }
  $('rewardOk').addEventListener('click', () => {
    if (S.pending) { PB.applyOpen(S, S.pending.idx); S.pending = null; S.sel = null; fixSel(); PB.save(S); }
    pop.hidden = true; render();
  });

  /* 인터스티셜 페이지에서 돌아온 경우: 흰 화면이 걷히며 팝업 */
  if (S.pending) {
    if (location.hash === '#reward') {
      const w = document.createElement('div'); w.className = 'whiteout'; document.body.appendChild(w);
      history.replaceState(null, '', location.pathname);
      requestAnimationFrame(() => requestAnimationFrame(() => { showReward(); w.classList.add('is-out'); setTimeout(() => w.remove(), 520); }));
    } else showReward();
  }
  window.PBHome = { reload() { S = PB.load(); render(); } };
  /* 미리보기 씬: 일반 AD 행운상자 연출을 바로 재생 */
  if (params.get('scene') === 'rewarded') {
    const withAd = params.get('withad') === '1';
    setTimeout(() => { const idx = fixSel(); PB.save(S); if (idx != null) playRewarded(idx, withAd); }, 700);
  }
  /* bfcache 복귀 시 다이얼로그 초기화 */
  window.addEventListener('pageshow', (e) => { if (e.persisted) { S = PB.load(); closeArrive(); render(); } });
})();
