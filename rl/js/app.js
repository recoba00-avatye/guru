/* ==========================================================
   행운룰렛 PWA — 라우터 · 화면 · 인터랙션 (Figma 1:1)
   ========================================================== */
(() => {
  'use strict';

  const D = window.DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), header = $('#header'), view = $('#view'), layer = $('#layer'), toastsEl = $('#toasts');
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = (n) => Number(n).toLocaleString('ko-KR');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, RM.matches ? 0 : ms));
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* noop */ } };
  const U = D.unit, CH = D.channel;
  const SVG = (n) => `assets/svg/${n}.svg`;
  const im = (n, cls = '', w = '', alt = '') => `<img src="${SVG(n)}" alt="${alt}"${cls ? ` class="${cls}"` : ''}${w ? ` width="${w}" height="${w}"` : ''}>`;

  /* ---------- 진입 환경 ---------- */
  const qs = new URLSearchParams(location.search);
  if (qs.get('env') === 'toss') app.dataset.env = 'toss';

  /* ---------- 상태 ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('rp_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('rp_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const state = {
    tickets: store.get('tickets', 12),
    total: store.get('total', 148),
    done: new Set(store.get('missions', [])),
    attend: store.get('attend', { done: D.attendance.done, checked: false }),
    monthP: store.get('monthP', 1240),
    rIdx: 0,
    rot: 0,
    spinning: false
  };
  const save = () => {
    store.set('tickets', state.tickets); store.set('total', state.total); store.set('missions', [...state.done]);
    store.set('attend', state.attend); store.set('monthP', state.monthP);
  };

  /* ==========================================================
     공통 조각
     ========================================================== */
  const adBadge = (t = 'white') => `<span class="ad ad--${t}">AD</span>`;
  const secTitle = (t, sub = '', right = '', center = false) =>
    `<div class="sec-title${center ? ' is-center' : ''}"><div class="sec-title__text"><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${right}</div>`;
  const tip = (text, id = '') => `<div class="tip"${id ? ` id="${id}"` : ''}><div class="tip__box">${text}</div><img class="tip__tail" src="${SVG('tooltip-tail')}" alt=""></div>`;
  const tone = { '지급 완료': 'success', '처리 중': 'brand', '지급 실패': 'danger' };
  const ticketChip = () => `<a class="ticket-chip" href="#/my/tickets" aria-label="보유 티켓"><img src="${SVG('ticket')}" alt=""><span><span class="num" data-tickets>${fmt(state.tickets)}</span>장</span></a>`;

  const actBtn = (m) => state.done.has(m.id)
    ? `<span class="act act--done">완료</span>`
    : `<button class="act act--join" data-action="mission" data-id="${m.id}">참여하기</button>`;
  const missionRow = (m, useImg) =>
    `<li class="mrow" data-mission="${m.id}"><div class="mrow__main"><span class="thumb48">${useImg && m.img ? `<img class="cover" src="${m.img}" alt="" loading="lazy">` : im(m.icon, 'ic24')}</span>
      <div class="mrow__txt"><p class="base-sb c-1">${m.title}</p><p class="sm-m c-4">${m.desc}</p></div></div>${actBtn(m)}</li>`;
  const missionCard = (list, useImg) =>
    `<section class="card">${secTitle('터치 한번하고 포인트 받기', '', adBadge('title'))}<ul class="missions">${list.map((m) => missionRow(m, useImg)).join('')}</ul></section>`;
  const msgbox = () =>
    `<a class="msgbox" href="#/benefit?focus=attend"><div class="msgbox__txt"><p class="base-sb c-brand">30티켓+120캐시</p><p class="sm-m c-3">12.31일까지 매일 드려요</p></div>
      <span class="msgbox__go">${im('caret-right')}</span><span class="msgbox__badge">곧 사라져요!</span></a>`;
  const stateMsg = (icon, toneName, title, desc = '', action = '') =>
    `<div class="state"><div class="vis vis--${toneName}">${im(icon)}</div><div class="state__txt"><p class="lg-sb c-1">${title}</p>${desc ? `<p class="sm-m c-3">${desc}</p>` : ''}</div>${action}</div>`;

  /* ---------- 스켈레톤 (Section 5) ---------- */
  const sk = (w, h, r = 6, extra = '') => `<div class="sk" style="width:${w};height:${h}px;border-radius:${r}px;${extra}"></div>`;
  const skRow = () => `<div class="row" style="gap:12px;padding:16px 0">${sk('48px', 48, 16)}<div class="col grow" style="gap:8px">${sk('55%', 16)}${sk('35%', 12)}</div>${sk('48px', 20)}</div>`;
  const skCard = (n = 3) => `<div class="card">${sk('50%', 24)}${Array.from({ length: n }, () => `<div class="row" style="gap:8px">${sk('48px', 48, 8)}<div class="col grow" style="gap:6px">${sk('50%', 18)}${sk('70%', 14)}</div>${sk('56px', 24, 16)}</div>`).join('')}</div>`;
  const SK = {
    home: () => `<div class="sk" style="width:100%;aspect-ratio:360/358;border-radius:0"></div><div class="page-pad">${sk('100%', 88, 16)}${skCard(5)}</div>`,
    benefit: () => `<div class="band" style="align-items:center">${sk('40%', 24)}${sk('240px', 180, 16)}</div><div class="page-pad">${sk('100%', 88, 16)}${skCard(2)}</div>`,
    roulette: () => `<div style="height:53px;border-bottom:1px solid var(--border-thick)"></div><div class="rstage"><div class="rstage__wheel">${sk('280px', 280, 140)}</div><div class="rcta">${sk('180px', 28, 14)}${sk('100%', 56, 16)}</div></div>`,
    my: () => `<div class="page-pad">${sk('100%', 176, 16)}${skCard(2)}</div>`,
    list: (n = 5) => `<div class="list">${Array.from({ length: n }, skRow).join('')}</div>`,
    detail: () => `<div class="page-pad" style="padding-top:12px">${sk('100%', 196, 16)}${sk('100%', 212, 16)}</div>`
  };

  /* ==========================================================
     화면 — Section 2 (홈 · 혜택 · 룰렛) · 마이
     ========================================================== */
  function viewHome() {
    return {
      bg: 'bg-page', sk: SK.home(),
      mount() { D.missions.forEach((m) => { new Image().src = OTTER(m.pose); }); },
      html: `
      <section class="hero" aria-label="오늘의 미션">
        <div class="hero__bg"></div>${heroFx()}
        <div class="hero__top">
          <div class="grp">
            <button class="mtop${state.attend.checked ? '' : ' is-attn'}" type="button" data-action="attendPop"><span class="mtop__thumb">${im('sc-attend')}${state.attend.checked ? '' : '<i></i>'}</span><span>출석체크</span></button>
            <a class="mtop" href="#/benefit?focus=games"><span class="mtop__thumb">${im('sc-game')}</span><span>게임하기</span></a>
          </div>
          <a class="mtop is-wobble" href="#/roulette"><span class="mtop__thumb">${im('sc-roulette')}</span><span>행운룰렛</span></a>
        </div>
        <div class="hero__tipwrap">${tip(heroState().tip, 'heroTip')}</div>
        <div class="hero__otter"><img src="${OTTER(heroState().pose)}" alt="해달 캐릭터"></div>
        ${heroCta()}
      </section>
      <div class="page-pad stagger" style="padding-bottom:32px">${msgbox()}${missionCard(D.missions, false)}</div>`,
    };
  }

  /* 메인 CTA: 아직 안 한 첫 미션 → 다 끝나면 「티켓 더 모으기」(혜택) */
  const nextMission = () => D.missions.find((m) => !state.done.has(m.id));
  const SLIDE_COPIES = 5, SLIDE_MID = 2;
  const OTTER = (pose) => `assets/img/otter-${pose || 'base'}.webp`;
  /* 캐릭터 포즈·말풍선: 다음 미션 포즈 → 모두 완료 시 마지막 포즈 유지 + 안내 문구 */
  function heroState() {
    const m = nextMission();
    if (m) return { pose: m.pose, tip: `${m.cta} 120${U} 받아요!` };
    const last = D.missions[D.missions.length - 1];
    return { pose: last ? last.pose : 'base', tip: '이제 티켓 더 모으러 가볼까요?' };
  }
  /* 메인 배경 연출 — 물결 반짝임·파도 거품·물방울 (해달은 정지) */
  function heroFx() {
    const r = (a, b) => a + Math.random() * (b - a);
    const glints = Array.from({ length: 16 }, () =>
      `<b class="fx-glint" style="left:${r(4, 96).toFixed(1)}%;top:${r(53, 74).toFixed(1)}%;--s:${r(6, 14).toFixed(0)}px;animation-duration:${r(2.2, 4.2).toFixed(2)}s;animation-delay:${(-r(0, 4)).toFixed(2)}s"></b>`).join('');
    const foams = [[69, 0], [72.5, -3], [76, -6]].map(([t, d]) =>
      `<b class="fx-foam" style="top:${t}%;animation-delay:${d}s"></b>`).join('');
    const bubbles = Array.from({ length: 18 }, () => {
      const z = r(6, 16).toFixed(0);
      return `<i class="fx-bub" style="left:${r(3, 97).toFixed(1)}%;width:${z}px;height:${z}px;--dx:${r(-24, 24).toFixed(0)}px;animation-duration:${r(5, 9).toFixed(2)}s;animation-delay:${(-r(0, 9)).toFixed(2)}s"></i>`;
    }).join('');
    return `<div class="hero__fx" aria-hidden="true"><div class="fx-scene">${foams}${glints}</div>${bubbles}</div>`;
  }
  function refreshHeroChar() {
    const h = heroState(), img = $('.hero__otter img'), box = $('#heroTip .tip__box');
    if (img && !img.src.endsWith(OTTER(h.pose))) {
      const next = new Image(); next.src = OTTER(h.pose);
      /* 다음 미션 포즈로 크로스페이드 — 이전 포즈는 살짝 흐려지며 사라지고 새 포즈가 선명해지며 나타남(크기·위치 변화 없음) */
      const swap = () => {
        if (RM.matches) { img.src = next.src; return; }
        const nx = document.createElement('img');
        nx.src = next.src; nx.alt = ''; nx.className = 'otter-next';
        img.parentElement.appendChild(nx);
        const ease = 'cubic-bezier(.4,0,.2,1)';
        // 새 포즈가 위에서 먼저 선명해지고, 이전 포즈는 조금 늦게 빠져서 중간에 몸이 비쳐 보이지 않게
        img.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(4px)' }], { duration: 420, delay: 240, easing: ease, fill: 'forwards' });
        nx.animate([{ opacity: 0, filter: 'blur(4px) brightness(1.12)' }, { opacity: 1, filter: 'blur(0) brightness(1)' }], { duration: 600, easing: ease, fill: 'backwards' })
          .finished.then(() => { img.remove(); nx.className = ''; nx.alt = '해달 캐릭터'; });
      };
      next.decode ? next.decode().then(swap, swap) : swap();
    }
    if (box && box.textContent !== h.tip) {
      box.textContent = h.tip;
      if (!RM.matches) box.animate([{ transform: 'scale(.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }
  }
  function heroCta() {
    const m = nextMission();
    return m
      ? `<button class="btn btn--pill btn--primary btn--shine hero__cta" data-action="mission" data-id="${m.id}">${m.cta} 리워드 받기! ${adBadge()}</button>`
      : `<a class="btn btn--pill btn--primary hero__cta" href="#/benefit">티켓 더 모으기</a>`;
  }

  /* 회원가입 브릿지 — 첫 진입 시 서비스 소개 후 「시작하기」로 홈 진입 (시안: 브릿지) */
  function viewBridge() {
    const B = D.bridge;
    const rows = [
      ['mi-game', '해달과 함께 게임 미션하고', true],
      ['mi-ticket', '차곡차곡 티켓 모아서', false],
      ['mi-coin', `룰렛 돌리면 최대 ${fmt(B.topPrize)}${U} 받아요!`, false]
    ].map(([ic, t, strong]) => `<li class="mrow"><div class="mrow__main"><span class="thumb48">${im(ic, 'ic24')}</span><div class="mrow__txt"><p class="${strong ? 'base-sb' : 'base-m'} c-1">${t}</p></div></div></li>`).join('');
    return {
      sk: false,
      html: `
      <section class="bridge">
        <div class="hero bridge__hero">
          <div class="hero__bg"></div>${heroFx()}
          <p class="bridge__head">해달이랑 낚시 게임하면 매일<br><em>최대 ${fmt(B.maxDaily)}${U}</em> 받아요!</p>
          <div class="hero__otter"><img src="${OTTER('base')}" alt="해달 캐릭터"></div>
        </div>
        <div class="bridge__card"><ul class="missions">${rows}</ul></div>
        <div class="bridge__cta"><button class="btn btn--primary btn--block btn--shine" data-action="bridgeStart">시작하기</button></div>
      </section>`
    };
  }
  function startFromBridge() {
    store.set('bridged', true);
    let to = '#/home';
    try { to = sessionStorage.getItem('rp_after_bridge') || to; sessionStorage.removeItem('rp_after_bridge'); } catch (e) { /* noop */ }
    location.replace(to);
  }

  /* 연속 출석 카드 — 혜택 페이지 카드 / 홈 출석 팝업에서 같이 사용 (Card/Daily Check) */
  function dailyCard(id = 'attend') {
    const a = state.attend, R = D.attendance.reward;
    const today = a.checked ? -1 : a.done;
    const tomorrow = a.checked && a.done < R.length ? a.done : -1;
    const days = R.map((r, i) => {
      const cls = i < a.done ? 'is-done' : i === today || i === tomorrow ? 'is-today' : '';
      const lbl = i === tomorrow ? '내일' : `${i + 1}일차`;
      return `<div class="dday ${cls}" data-day="${i}"><span class="dday__dot"></span><div class="dday__st"><span class="dday__lbl">${lbl}</span><span class="dday__badge">${i < a.done ? '완료' : r + U}</span></div></div>`;
    }).join('');
    const fillTo = a.checked ? a.done - 1 : a.done;
    const btn = !a.checked
      ? `<button class="btn btn--m btn--primary btn--block" data-action="attend">출석하고 ${R[a.done]}${U} 받기 ${adBadge()}</button>`
      : tomorrow >= 0
        ? `<button class="btn btn--m btn--primary btn--block is-dim" disabled>내일 출석하면 ${fmt(R[tomorrow])}${U} 받아요!</button>`
        : `<button class="btn btn--m btn--primary btn--block is-dim" disabled>7일 연속 출석 완료!</button>`;
    return `<section class="daily" id="${id}"><div class="daily__head"><h2 class="lg-sb c-strong">연속 출석하고 포인트 받기</h2></div>
      <div class="daily__days"><div class="daily__row"><div class="daily__track"><div class="daily__fill" data-to="${fillTo}"></div></div>${days}</div></div>${btn}</section>`;
  }
  /* 홈 > 출석체크: 페이지 이동 대신 출석 팝업 (시안: 출석체크 / 출석 후) */
  function openAttend(justChecked = false) {
    openLayer(`<section class="attpop" role="dialog" aria-modal="true" aria-label="출석체크">${dailyCard('attendPop')}</section>`, { type: 'popup' });
    const dim = $('.dim', layer); if (dim) dim.classList.add('dim--strong');
    fillDaily(layer);
    if (justChecked) {
      const d = $(`.dday[data-day="${state.attend.done - 1}"]`, layer);
      if (d) setTimeout(() => d.classList.add('just-checked'), 380);
    }
  }

  function viewBenefit() {
    /* 무한 루프 슬라이더: 같은 목록을 COPIES벌 이어 붙이고, 스크롤이 멈추면 가운데 벌로 조용히 되돌린다 */
    const slide = (c, i, k) => {
      const clone = k !== SLIDE_MID;
      return `<button class="slide" data-action="mission" data-id="${c.id}" data-i="${i}"${clone ? ' aria-hidden="true" tabindex="-1"' : ''}>
        <span class="slide__img"><img src="${c.img}" alt="" ${clone ? 'loading="lazy"' : ''}></span>
        <span class="slide__body"><span class="slide__txt"><span class="base-sb c-1">${c.title}</span><span class="sm-m c-4">${c.desc}</span></span>
        ${state.done.has(c.id) ? '<span class="act act--done">완료</span>' : '<span class="act act--join">참여하기</span>'}</span></button>`;
    };
    const loop = D.contents.length > 1;
    const slides = (loop ? Array.from({ length: SLIDE_COPIES }, (_, k) => D.contents.map((c, i) => slide(c, i, k)).join('')).join('')
      : D.contents.map((c, i) => slide(c, i, SLIDE_MID)).join(''));
    const tiles = D.newGames.map((g) =>
      `<button class="tile" data-action="game" data-title="${g.title}"><span class="tile__img"><img src="${g.img}" alt="" loading="lazy"></span><span class="col"><p class="sm-sb c-1">${g.title}</p><p class="xs-m c-4">${g.genre}</p></span></button>`).join('');
    const games = D.games.map((g) =>
      `<li class="mrow"><div class="mrow__main"><span class="thumb48"><img class="cover" src="${g.img}" alt="" loading="lazy"></span><div class="mrow__txt"><p class="base-sb c-1">${g.title}</p></div></div><button class="act act--join" data-action="game" data-title="${g.title}">참여하기</button></li>`).join('');
    return {
      bg: 'bg-page', sk: SK.benefit(),
      html: `
      <section class="band">${secTitle('포인트 받는 콘텐츠', '콘텐츠 이용하고 티켓을 획득하세요!', '', true)}<div class="slider${loop ? ' is-loop' : ''}" id="slider">${slides}</div></section>
      <div class="page-pad stagger" style="padding-bottom:32px">
        ${msgbox()}${dailyCard()}${missionCard(D.missions, false)}
        <a class="nam" href="#" data-action="toast" data-msg="광고 페이지로 이동해요"><img src="assets/img/ad-icon.jpg" alt=""><div class="col" style="gap:4px"><p class="nam__t">Google Flow Beta</p><p class="nam__d">powered tools for songwriters &amp; producers</p></div></a>
        <button class="pop" data-action="game" data-title="승리의 여신: 니케"><img src="assets/img/popular.jpg" alt="" loading="lazy">
          <span class="pop__txt"><span class="lg-sb c-white">사람들이<br>가장 많이 플레이한 게임</span><span class="sm-m" style="color:#ffffffcc">니케: 승리의 여신</span></span>
          <span class="pop__rank"><img src="${SVG('rank')}" alt=""><span><b>1</b><small>Rank</small></span></span></button>
        <section class="card">${secTitle('이번 주 신작', '플레이 시 최대 티켓 1,000장 지급')}<div class="tiles">${tiles}</div></section>
        <section class="card" id="games">${secTitle('게임 플레이하고 포인트도 쌓고!', '플레이 시 최대 티켓 1,000장 지급')}<ul class="missions">${games}</ul></section>
      </div>`,
      mount(v) {
        const sl = $('#slider', v);
        const slides = $$('.slide', sl), n = D.contents.length;
        const step = () => (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : 0);
        const centerOf = (s) => s.offsetLeft + s.offsetWidth / 2;
        const nearest = () => {
          const mid = sl.scrollLeft + sl.clientWidth / 2;
          let best = 0, bd = 1e9;
          slides.forEach((s, i) => { const d = Math.abs(centerOf(s) - mid); if (d < bd) { bd = d; best = i; } });
          return best;
        };
        const paint = () => { const b = nearest(); slides.forEach((s, i) => s.classList.toggle('is-center', i === b)); };
        const goTo = (i) => { sl.scrollLeft = centerOf(slides[i]) - sl.clientWidth / 2; };
        /* 가운데 벌을 벗어나면 같은 카드의 가운데 벌 위치로 순간 이동(스냅 위치가 같아 눈에 보이지 않음) */
        const recenter = () => {
          if (n < 2) return;
          const b = nearest(), k = Math.floor(b / n);
          if (k === SLIDE_MID) return;
          sl.classList.add('is-jump');
          sl.scrollLeft += (SLIDE_MID - k) * n * step();
          paint();
          requestAnimationFrame(() => sl.classList.remove('is-jump'));
        };
        let idle;
        sl.addEventListener('scroll', () => {
          requestAnimationFrame(paint);
          clearTimeout(idle); idle = setTimeout(recenter, 160);
        }, { passive: true });
        if ('onscrollend' in window) sl.addEventListener('scrollend', () => { clearTimeout(idle); recenter(); });
        requestAnimationFrame(() => { goTo(n > 1 ? SLIDE_MID * n : 0); paint(); });
        /* 3초마다 다음 카드로 자동 이동 — 손대고 있거나 화면이 가려지면 쉬었다가 다시 */
        if (n > 1 && !RM.matches) {
          let touchedAt = 0;
          const hold = () => { touchedAt = Date.now(); };
          ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => sl.addEventListener(ev, hold, { passive: true }));
          const auto = setInterval(() => {
            if (!sl.isConnected) return clearInterval(auto);
            if (document.hidden || layer.innerHTML || Date.now() - touchedAt < 4000) return;
            const nx = slides[nearest() + 1]; if (!nx) return;
            sl.scrollTo({ left: centerOf(nx) - sl.clientWidth / 2, behavior: 'smooth' });
          }, 3000);
        }
        fillDaily(v);
      }
    };
  }
  function fillDaily(root) {
    const f = $('.daily__fill', root); if (!f) return;
    const to = +f.dataset.to, d = $(`.dday[data-day="${to}"]`, root);
    const w = to < 0 || !d ? 0 : d.offsetLeft + d.offsetWidth / 2 + 6;
    f.style.width = '0'; setTimeout(() => { f.style.width = w + 'px'; }, 150);
    const days = $('.daily__days', root); const t = $('.dday.is-today', root) || $$('.dday.is-done', root).pop();
    if (days && t) setTimeout(() => { days.scrollLeft = Math.max(0, t.offsetLeft - days.clientWidth / 2 + 32); }, 60);
  }

  /* ---------- 룰렛 ---------- */
  const WHEEL = ['5', '10', '50', 'lucky'];
  /* 룰렛판 레이어(판·받침·전구·중앙) — 화살표(pin)는 모든 룰렛 공통이라 밖에 고정 */
  const wheelSet = (v, withId = true) => `<div class="wheel__set" data-v="${v}">
    <div class="wheel__disc"${withId ? ' id="disc"' : ''} style="transform:rotate(${state.rot}deg)"><img src="assets/wheel/${v}-disc.svg" alt=""></div>
    <img src="assets/wheel/${v}-base.svg" alt="">
    <img class="wheel__bulbs" src="assets/wheel/${v}-bulbs.svg" alt="">
    <img src="assets/wheel/${v}-center.svg" alt=""></div>`;
  const wheelLayers = (v) => `${wheelSet(v)}<img class="wheel__pin" id="pin" src="assets/wheel/pin.svg" alt="">`;
  /* 룰렛 이미지 미리 디코드 → 바꿀 때 화살표만 먼저 보이는 일 없이 한 번에 */
  const wheelReady = {};
  const preloadWheel = (v) => wheelReady[v] || (wheelReady[v] = Promise.all(['disc', 'base', 'bulbs', 'center'].map((k) => {
    const im = new Image(); im.src = `assets/wheel/${v}-${k}.svg`;
    return (im.decode ? im.decode() : new Promise((r) => { im.onload = r; })).catch(() => {});
  })));
  function viewRoulette() {
    const r = D.roulettes[state.rIdx];
    return {
      sk: SK.roulette(),
      html: `
      <div class="rtabs" role="tablist" aria-label="룰렛 종류">
        ${D.roulettes.map((x, i) => `<button class="rtab ${i === state.rIdx ? 'is-active' : ''}" role="tab" aria-selected="${i === state.rIdx}" data-action="rtab" data-i="${i}">${x.name}</button>`).join('')}
        <span class="rtabs__bar" style="transform:translateX(${state.rIdx * 100}%)"></span>
      </div>
      <div class="rstage" id="rstage">
        <div class="rstage__wheel"><div class="wheel" id="wheel" role="img" aria-label="${r.name}: 40,000, 30, 30, 30, 500, 500, 500, 500 포인트">${wheelLayers(WHEEL[state.rIdx])}</div></div>
        <div class="rcta">${tip('', 'rtip')}<button class="btn btn--primary btn--block" id="spinBtn" data-action="spin"></button></div>
      </div>`,
      mount(v) {
        syncRoulette();
        sizeWheel();
        const w = $('#wheel', v);
        if (w && !wheelReady[WHEEL[state.rIdx]]) { w.classList.add('is-loading'); preloadWheel(WHEEL[state.rIdx]).then(() => w.classList.remove('is-loading')); }
        WHEEL.forEach(preloadWheel);
      }
    };
  }
  /* 룰렛판 크기: 화면 폭에 비례(360px 화면 = 280px 기준), 최소 280px · 최대 480px.
     세로 공간이 모자라면(짧은 화면) 남는 높이에 맞춰 줄이되 280px 아래로는 줄이지 않음 */
  function sizeWheel() {
    const w = $('#wheel'), st = $('#rstage'); if (!w || !st) return;
    const appW = Math.min(innerWidth, 834);
    const cta = $('.rcta', st), tab = $('.tabbar');
    const top = st.getBoundingClientRect().top + scrollY;
    const availH = innerHeight - top - (cta ? cta.offsetHeight : 90) - (tab ? tab.offsetHeight : 0) - 32 - 40;
    const px = Math.max(280, Math.min(480, appW * 280 / 360, availH * 280 / 288));
    w.style.setProperty('--s', (px / 280).toFixed(4));
  }
  addEventListener('resize', () => { if ($('#wheel')) sizeWheel(); }, { passive: true });

  function syncRoulette() {
    const r = D.roulettes[state.rIdx];
    const box = $('#rtip .tip__box'), btn = $('#spinBtn');
    if (!box || !btn) return;
    const ok = state.tickets >= r.cost;
    box.textContent = ok ? `티켓 ${r.cost}장으로 캐시 교환해요` : '룰렛을 돌릴 티켓이 부족해요!';
    btn.textContent = ok ? '룰렛 돌리기' : '티켓 더 모으기';
    btn.classList.toggle('btn--shine', ok);
    btn.disabled = false;
  }

  /* ---------- 마이 ---------- */
  let deferredInstall = null;
  function viewMy() {
    const cards = D.my.map((g) => `<section class="menu-card"><p class="menu-card__t">${g.title}</p>${g.items.map((it) => it.href
      ? `<a class="mrow-menu" href="${it.href}">${im(it.icon)}<span class="grow base-m c-1">${it.label}</span>${it.badge ? `<span class="act act--join">${it.badge}</span>` : ''}${im('my-chev', 'chev')}</a>`
      : `<div class="mrow-menu">${im(it.icon)}<span class="grow base-m c-1">${it.label}</span><span class="sm-m c-3">${it.value}</span></div>`).join('')}</section>`).join('');
    return {
      bg: 'bg-lower', sk: SK.my(),
      html: `<div class="page-pad stagger" style="padding-bottom:32px">
        ${summaryCard('이번 달 받은 포인트', `<span id="monthP">${fmt(state.monthP)}</span>${U}`)}
        ${cards}</div>`
    };
  }
  const summaryCard = (label, value) =>
    `<section class="summary"><div class="summary__tk"><img src="${SVG('ticket')}" alt=""><span class="grow base-m c-2">보유 티켓</span><span class="lg-sb c-1"><span class="num" data-tickets>${fmt(state.tickets)}</span>장</span></div>
      <a class="summary__go" href="#/benefit"><span class="sm-m c-brand">티켓 더 모으기</span>${im('my-expiry-chev')}</a>
      <div class="divider"></div><div class="row" style="gap:8px"><span class="grow sm-m c-2">${label}</span><span class="sm-sb c-1 num">${value}</span></div></section>`;

  /* ==========================================================
     화면 — Section 3 (마이 하위)
     ========================================================== */
  function filterList({ filters, items, row, empty, match }) {
    return {
      html: `<div class="filters" role="tablist">${filters.map((f, i) => `<button class="fchip ${i ? '' : 'is-on'}" role="tab" aria-selected="${!i}" data-f="${f}">${f}</button>`).join('')}</div><div class="list" id="list"></div>`,
      mount(v) {
        const list = $('#list', v);
        const draw = (f) => {
          const rows = items().filter((x) => f === filters[0] || match(x, f));
          if (!rows.length) { list.innerHTML = empty; return; }
          let last = '', html = '';
          rows.forEach((x) => { if (x.date !== last) { html += `<p class="date-h">${x.date}</p>`; last = x.date; } html += row(x); });
          list.innerHTML = `<div class="stagger">${html}</div>`;
          stagger(list);
        };
        $$('.fchip', v).forEach((b) => b.addEventListener('click', () => {
          $$('.fchip', v).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
          draw(b.dataset.f);
        }));
        draw(filters[0]);
      }
    };
  }

  function viewRewards() {
    const fl = filterList({
      filters: ['전체', '지급 완료', '처리 중', '지급 실패'],
      items: () => D.rewards, match: (x, f) => x.status === f,
      empty: `<div style="padding-top:48px">${stateMsg('empty-reward', 'neutral', '아직 받은 리워드가 없어요', '룰렛을 돌리면 여기에서\n지급 내역을 확인할 수 있어요', '<a class="btn-weak" href="#/roulette">룰렛 돌리러 가기</a>')}</div>`,
      row: (x) => `<a class="hrow" href="#/my/rewards/${x.id}"><span class="hrow__ic">${im('hist-coins')}</span>
        <span class="hrow__txt"><span class="base-m c-1">${x.title}</span><span class="xs-m c-3">${x.time} · ${CH}</span></span>
        <span class="hrow__right"><span class="base-sb c-brand num">+${fmt(x.amount)}${U}</span><span class="chip chip--${tone[x.status]}">${x.status}</span></span></a>`
    });
    return { ...fl, sk: SK.list(), html: fl.html + `<p class="caption">최근 1년 동안의 내역을 보여드려요</p>` };
  }

  function viewRewardDetail(id) {
    const x = D.rewards.find((r) => r.id === id);
    if (!x) return notFound();
    const info = { '처리 중': '지급을 처리 중... 보통 10분 안에 들어와요', '지급 실패': `${CH} 사정으로 지급이 늦어지고 있어요`, '지급 완료': `${CH}로 지급을 마쳤어요` }[x.status];
    return {
      bg: 'bg-lower', sk: SK.detail(),
      cta: { label: '이 내역으로 문의하기', href: '#/my/inquiry/new', vertical: true },
      html: `<div class="page-pad stagger" style="padding-top:12px;gap:12px">
        <section class="card" style="padding:32px 20px 20px;gap:8px;align-items:center;text-align:center">
          <span class="chip chip--${tone[x.status]}">${x.status}</span>
          <p class="x2-sb c-1 num" id="amt">+${fmt(x.amount)}${U}</p>
          <p class="sm-m c-3">${x.title} · ${CH}</p>
          <p class="sm-m c-brand" style="width:100%;padding:12px 16px;border-radius:12px;background:var(--brand-weak-50w)">${info}</p>
        </section>
        <section class="card" style="padding:16px 20px;gap:0"><dl>
          <div class="kv"><dt>거래 번호</dt><dd><button data-action="copy" data-text="${x.no}" title="눌러서 복사">${x.no}</button></dd></div>
          <div class="kv"><dt>당첨 일시</dt><dd>2026.${x.date.slice(0, 5)} ${x.time}</dd></div>
          <div class="kv"><dt>참여 룰렛</dt><dd>${x.game}</dd></div>
          <div class="kv"><dt>지급처</dt><dd>${CH}</dd></div>
          <div class="kv"><dt>지급 상태</dt><dd>${x.status}</dd></div>
        </dl></section>
        <p class="xs-m c-3">지급이 1시간 넘게 처리 중이면 아래 버튼으로 문의해 주세요. 거래 번호가 자동으로 함께 전달돼요.</p>
      </div>`,
      mount(v) { const a = $('#amt', v); countUp(a, 0, x.amount, 700, U, '+'); }
    };
  }

  function viewTickets() {
    const fl = filterList({
      filters: ['전체', '받음', '사용', '소멸'],
      items: () => D.tickets, match: (x, f) => ({ 받음: 'plus', 사용: 'minus', 소멸: 'expired' }[f] === x.type),
      empty: stateMsg('empty-ticket', 'neutral', '아직 받은 티켓이 없어요', '혜택 탭에서 미션에 참여하면\n티켓을 받을 수 있어요', '<a class="btn-weak" href="#/benefit">티켓 모으러 가기</a>'),
      row: (x) => `<div class="hrow"><span class="hrow__ic">${im(x.icon)}</span><span class="hrow__txt"><span class="base-m c-1">${x.title}</span><span class="xs-m c-3">${x.time}</span></span>
        <span class="hrow__right"><span class="base-sb num ${x.type === 'plus' ? 'c-brand' : x.type === 'expired' ? 'c-4' : 'c-1'}">${x.amount > 0 ? '+' : ''}${x.amount}장</span>${x.type === 'expired' ? '<span class="chip chip--neutral">소멸</span>' : ''}</span></div>`
    });
    return {
      ...fl, bg: 'bg-lower', sk: SK.list(4),
      html: `<div style="padding:12px 16px">${summaryCard('지금까지 받은 티켓', `${fmt(state.total)}장`)}</div>
        <div style="background:#fff;flex:1">${fl.html}<p class="caption">먼저 받은 티켓부터 사용되고, 받은 날부터 2년이 지나면 사라져요</p></div>`
    };
  }

  function viewInquiryNew() {
    const related = D.rewards.slice(0, 4).map((r) => `<option>${r.date.slice(0, 5)} ${r.title} +${fmt(r.amount)}${U}</option>`).join('');
    return {
      sk: false,
      cta: { label: '문의 접수하기', action: 'submitInquiry', disabled: true },
      html: `<form class="form" id="iqForm" novalidate>
        <p class="xs-m c-2" style="padding:16px;border-radius:12px;background:var(--bg-lower)">영업일 기준 1~2일 안에 답변드려요. 답변은 마이 &gt; 내 문의 내역에서 확인할 수 있어요.</p>
        <div class="field" data-f="type"><label for="iqType">문의 유형</label>
          <div class="fbox"><select id="iqType" required><option value="" disabled selected hidden>유형을 골라주세요</option>${['티켓 지급', '리워드 지급', '광고', '룰렛', '기타'].map((x) => `<option>${x}</option>`).join('')}</select>${im('caret-down')}</div>
          <p class="err" hidden>문의 유형을 골라주세요</p></div>
        <div class="field"><label for="iqRel">관련 내역 (선택)</label>
          <div class="fbox"><select id="iqRel"><option value="">선택 안 함</option>${related}</select>${im('caret-down')}</div>
          <p class="help">내역을 고르면 거래 번호와 기기 정보가 함께 전달돼요</p></div>
        <div class="field" data-f="body"><label for="iqBody">문의 내용</label>
          <div class="fbox is-area"><textarea id="iqBody" maxlength="1000" placeholder="문의 내용을 자세히 적어주세요 (최소 10자)"></textarea><span class="count num"><span id="iqCount">0</span>/1000</span></div>
          <p class="err" hidden>내용을 10자 이상 입력해 주세요</p></div>
        <div class="field"><span class="lbl">사진 첨부 (선택)</span>
          <div class="attach-row" id="attachRow"><label class="attach" tabindex="0">${im('camera-plus')}<span class="xs-m c-3" id="attachCount">0/3</span><input type="file" accept="image/*" multiple class="sr-only" id="iqFile"></label></div>
          <p class="help">JPG·PNG, 장당 10MB까지 올릴 수 있어요</p></div>
        <div class="field" data-f="email"><label for="iqEmail">답변 받을 이메일 (선택)</label>
          <div class="fbox"><input id="iqEmail" type="email" inputmode="email" placeholder="example@email.com" autocomplete="email"></div>
          <p class="help">입력하면 답변을 이메일로도 보내드려요</p><p class="err" hidden>이메일 형식을 확인해 주세요</p></div>
        <div class="field" data-f="agree">
          <label class="check"><input type="checkbox" id="iqAgree"><span class="box">${im('check')}</span><span class="sm-m c-1">문의 처리를 위한 개인정보 수집·이용에 동의해요 (필수)</span></label>
          <p class="help">수집 항목: 이메일, 기기 정보, 거래 번호 · 보관 기간: 답변 후 3년</p>
          <p class="err" hidden>개인정보 수집·이용에 동의해야 문의를 접수할 수 있어요</p></div>
      </form>`,
      mount(v) {
        const form = $('#iqForm', v), body = $('#iqBody', v), count = $('#iqCount', v), submit = $('[data-action="submitInquiry"]', v);
        const sync = () => { submit.disabled = !($('#iqType', v).value && body.value.trim() && $('#iqAgree', v).checked); };
        body.addEventListener('input', () => { count.textContent = body.value.length; });
        form.addEventListener('input', () => { view.dataset.dirty = '1'; sync(); });
        form.addEventListener('change', (e) => { const f = e.target.closest('.field'); if (f) { f.classList.remove('is-error'); $$('.err', f).forEach((x) => { x.hidden = true; }); } sync(); });
        const files = [], row = $('#attachRow', v), input = $('#iqFile', v);
        const drawFiles = () => {
          $$('.thumb72', row).forEach((t) => t.remove());
          files.forEach((f, i) => row.insertAdjacentHTML('beforeend', `<div class="thumb72"><img src="${f}" alt="첨부 사진 ${i + 1}"><button type="button" data-rm="${i}" aria-label="사진 삭제">×</button></div>`));
          $('#attachCount', v).textContent = files.length + '/3';
        };
        input.addEventListener('change', () => {
          [...input.files].forEach((f) => {
            if (files.length >= 3) return toast('사진은 3장까지 올릴 수 있어요', 'toast-warn');
            if (f.size > 10 * 1024 * 1024) return toast('사진은 10MB까지 올릴 수 있어요', 'toast-warn');
            files.push(URL.createObjectURL(f));
          });
          input.value = ''; drawFiles();
        });
        row.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); drawFiles(); } });
        $('.attach', v).addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
        sync();
      }
    };
  }

  function viewInquiries() {
    const rows = D.inquiries.map((q) =>
      `<a class="lrow" href="#/my/inquiries/${q.id}"><span class="lrow__txt"><span class="chip chip--${q.tone}">${q.status}</span><span class="base-sb c-1">${esc(q.title)}</span><span class="xs-m c-3">${esc(q.cat)} · ${q.date}</span></span>${im('list-chev', 'chev')}</a>`).join('');
    return {
      sk: SK.list(3),
      cta: { label: '1:1 문의하기', href: '#/my/inquiry/new' },
      html: D.inquiries.length
        ? `<div class="list stagger" style="padding-top:4px">${rows}</div><p class="caption" style="padding-top:40px">문의 내역은 1년 동안 보관돼요</p>`
        : `<div style="padding:128px 16px 0">${stateMsg('st-chat', 'neutral', '아직 남긴 문의가 없어요', '궁금한 점은 자주 묻는 질문에서\n먼저 확인해 보세요', '<a class="btn-weak" href="#/my/faq">자주 묻는 질문 보기</a>')}</div>`
    };
  }

  function viewInquiry(id) {
    const q = D.inquiries.find((x) => x.id === id);
    if (!q) return notFound();
    return {
      sk: SK.detail(),
      cta: { label: '다시 문의하기', href: '#/my/inquiry/new' },
      html: `<div class="page-pad stagger" style="padding:8px 16px 32px">
        <div class="col" style="gap:8px;align-items:flex-start"><span class="chip chip--${q.tone}">${q.status}</span><h2 class="lg-sb c-1">${esc(q.title)}</h2><p class="xs-m c-3">${esc(q.cat)} · ${q.date}${q.time ? ' ' + q.time : ''}</p></div>
        <p class="sm-m c-2">${esc(q.body)}</p>
        ${q.related ? `<dl style="padding:8px 16px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--border-default)"><div class="kv"><dt>관련 내역</dt><dd>${q.related}</dd></div><div class="kv"><dt>거래 번호</dt><dd>${q.no}</dd></div></dl>` : ''}
        <div style="height:8px;background:var(--bg-lower);border-radius:4px"></div>
        ${q.answer
          ? `<section class="box-brand"><div class="row" style="gap:8px"><span class="sm-sb c-brand">답변</span><span class="xs-m c-3">운영팀 · ${q.answeredAt}</span></div><p class="sm-m c-1">${q.answer}</p></section>`
          : stateMsg('st-chat', 'warning', '답변을 준비하고 있어요', '영업일 기준 1~2일 안에 답변드릴게요.\n답변이 오면 알림으로 알려드려요.')}
      </div>`
    };
  }

  function viewNotices() {
    return {
      sk: SK.list(6),
      html: `<div class="list stagger">${D.notices.map((n) =>
        `<a class="lrow" href="#/my/notices/${n.id}"><span class="lrow__txt"><span class="row" style="gap:8px;width:100%">${n.pinned ? '<span class="chip chip--brand">공지</span>' : ''}<span class="base-sb c-1 ellipsis" style="min-width:0">${n.title}</span>${n.isNew ? '<i class="new-dot" aria-label="새 글"></i>' : ''}</span><span class="xs-m c-3">${n.date}</span></span>${im('list-chev', 'chev')}</a>`).join('')}</div>`
    };
  }

  function viewNotice(id) {
    const n = D.notices.find((x) => x.id === id);
    if (!n) return notFound();
    return {
      sk: SK.detail(),
      html: `<article class="page-pad" style="padding:8px 16px 32px">
        <div class="col" style="gap:8px"><h2 class="xl-sb c-1">${n.title}</h2><p class="xs-m c-3">${n.date}</p></div>
        <div style="height:1px;background:var(--border-default)"></div>
        <p class="sm-m c-2">더 안정적인 서비스를 위해 아래 시간 동안 시스템 점검을 진행해요. 점검 중에는 룰렛·미션·내역 조회를 이용할 수 없어요.</p>
        <div class="box-lower"><p class="sm-sb c-1">점검 일시</p><p class="sm-m c-2">2026년 12월 20일 (일) 02:00 ~ 06:00 (4시간)</p><p class="sm-sb c-1">영향 범위</p><p class="sm-m c-2">룰렛 돌리기, 미션 참여, 티켓·리워드 내역 조회</p></div>
        <p class="sm-m c-2" style="white-space:pre-line">• 점검 전에 받은 티켓과 리워드는 그대로 보관돼요.
• 점검 시간에 광고를 보고 있었다면 점검이 끝난 뒤 자동으로 지급돼요.
• 작업 상황에 따라 종료 시간이 바뀔 수 있어요.</p>
        <p class="sm-m c-2">이용에 불편을 드려 죄송해요.</p></article>`
    };
  }

  function viewFaq() {
    const cats = ['전체', '티켓', '룰렛', '리워드', '광고'];
    return {
      sk: SK.list(6),
      html: `<div class="filters">${cats.map((c, i) => `<button class="fchip ${i ? '' : 'is-on'}" data-f="${c}">${c}</button>`).join('')}</div>
        <div class="list" id="faqList"></div>
        <div style="padding:24px 16px 32px"><div class="col" style="gap:12px;align-items:center;padding:20px 16px;border-radius:16px;background:var(--bg-lower)"><p class="sm-m c-1">원하는 답을 찾지 못했나요?</p><a class="pill-out" href="#/my/inquiry/new">1:1 문의하기</a></div></div>`,
      mount(v) {
        const list = $('#faqList', v);
        const draw = (c) => {
          list.innerHTML = `<div class="stagger">${D.faq.filter((f) => c === '전체' || f.cat === c).map((f, i) =>
            `<div class="acc ${i === 0 ? 'is-open' : ''}"><button class="acc__q" aria-expanded="${i === 0}"><span class="base-sb c-brand">Q</span><span class="grow base-sb c-1">${f.q}</span>${im('acc-down')}</button><div class="acc__a"><div><p class="sm-m c-2">${f.a}</p></div></div></div>`).join('')}</div>`;
          stagger(list);
        };
        list.addEventListener('click', (e) => {
          const q = e.target.closest('.acc__q'); if (!q) return;
          const acc = q.parentElement, open = !acc.classList.contains('is-open');
          $$('.acc.is-open', list).forEach((a) => { if (a !== acc) { a.classList.remove('is-open'); $('.acc__q', a).setAttribute('aria-expanded', 'false'); } });
          acc.classList.toggle('is-open', open); q.setAttribute('aria-expanded', open);
        });
        $$('.fchip', v).forEach((b) => b.addEventListener('click', () => { $$('.fchip', v).forEach((x) => x.classList.toggle('is-on', x === b)); draw(b.dataset.f); }));
        draw('전체');
      }
    };
  }

  function viewGuide() {
    const steps = [
      ['미션에 참여해요', '혜택 탭에서 간단한 콘텐츠 미션을 해요. 광고까지 보면 티켓을 1~5장 랜덤으로, 광고 없이 받으면 1장을 받아요.'],
      ['티켓을 모아요', '받은 티켓은 2년 동안 보관돼요. 먼저 받은 티켓부터 사용돼요.'],
      ['룰렛을 돌려요', '5·10·50·럭키 룰렛 중 하나를 골라요. 룰렛마다 필요한 티켓 수와 당첨 범위가 달라요.'],
      ['포인트를 바로 받아요', `당첨된 포인트는 ${CH}로 바로 지급돼요. 마이 > 리워드 내역에서 확인할 수 있어요.`]
    ];
    return {
      sk: SK.detail(),
      cta: { label: '미션 하러 가기', href: '#/benefit' },
      html: `<div class="page-pad stagger" style="padding:12px 16px 32px;gap:24px">
        <section class="box-brand" style="padding:20px"><h2 class="xl-sb c-1" style="white-space:pre-line">티켓 모아서 룰렛 돌리고\n${CH} 포인트 받기</h2><p class="sm-m c-brand">미션 → 티켓 → 룰렛 → 포인트, 4단계면 끝나요</p></section>
        <ol class="col" style="gap:20px">${steps.map(([t, d], i) => `<li class="step"><span class="step__n">${i + 1}</span><div class="col grow" style="gap:4px"><p class="base-sb c-1">${t}</p><p class="sm-m c-2">${d}</p></div></li>`).join('')}</ol>
        <section class="box-lower"><p class="sm-sb c-1">알아두세요</p><p class="xs-m c-2" style="white-space:pre-line">• 광고를 끝까지 봐야 추가 티켓을 받을 수 있어요.
• 광고 배너를 눌러도 보상은 없어요.
• 부정한 방법으로 받은 티켓·포인트는 회수될 수 있어요.</p></section></div>`
    };
  }

  function viewDoc(kind) {
    const docs = {
      terms: ['이용약관', '시행일 2026.12.01', '', [
        ['제1조 (목적)', '이 약관은 회사가 제공하는 룰렛 리워드 서비스(이하 "서비스")의 이용 조건과 절차, 회사와 이용자의 권리·의무를 정하는 것을 목적으로 해요.'],
        ['제2조 (용어의 정의)', '① "티켓"은 미션 참여로 받는 서비스 내 이용권이에요.\n② "리워드"는 룰렛 결과에 따라 제휴사 재화로 지급되는 보상이에요.'],
        ['제3조 (티켓의 보관과 소멸)', '티켓은 받은 날부터 2년 동안 보관되고, 기간이 지나면 자동으로 사라져요. 먼저 받은 티켓부터 사용돼요.'],
        ['제4조 (리워드 지급)', '리워드는 룰렛 결과가 확정되면 제휴사 계정으로 바로 지급돼요. 제휴사 사정으로 지급이 늦어지거나 실패하면 다시 지급을 시도해요.']]],
      privacy: ['개인정보 처리방침', '시행일 2026.12.01', '', [
        ['수집하는 항목', '회원 식별값, 서비스 이용 기록, 광고 식별자(ADID/IDFA), 문의 시 이메일'],
        ['이용 목적', '티켓·리워드 지급, 부정 이용 방지, 고객 문의 응대'],
        ['보관 기간', '회원 탈퇴 또는 제휴 종료 시까지 보관하고, 관련 법령에 따라 보관이 필요한 정보는 정해진 기간 동안 보관해요.']]],
      'ad-policy': ['광고 보상 유의사항', '최종 수정 2026.12.01', '광고 보상은 광고를 끝까지 시청한 경우에만 지급돼요', [
        ['광고를 끝까지 봐야 보상을 받아요', '광고 시청을 마치면 1~5장의 티켓을 랜덤으로 받아요. 중간에 닫거나 앱을 벗어나면 광고 보상은 지급되지 않아요.'],
        ['볼 수 있는 광고가 없을 때', '광고가 준비되지 않은 경우에는 기본 티켓 1장을 받을 수 있어요. 이때 보이는 배너는 눌러도 보상이 없어요.'],
        ['광고를 불러오지 못했을 때', '네트워크 상태를 확인하고 다시 시도해 주세요. 계속 실패하면 1:1 문의로 알려주세요.'],
        ['보상이 제한되는 경우', '• 광고 차단 앱·VPN 사용\n• 비정상적인 반복 참여, 자동화 도구 사용\n• 위 경우 받은 티켓과 리워드는 회수될 수 있어요.']]]
    };
    const [title, meta, notice, secs] = docs[kind];
    return {
      title, sk: SK.detail(),
      html: `<article class="page-pad stagger" style="padding:8px 16px 40px;gap:20px">
        <div class="row" style="gap:8px;justify-content:space-between"><span class="xs-m c-3">${meta}</span><button class="fchip" data-action="toast" data-msg="이전 버전은 준비 중이에요">이전 버전</button></div>
        ${notice ? `<p class="box-warn sm-m">${notice}</p>` : ''}
        ${secs.map(([h, p]) => `<section class="col" style="gap:8px"><h3 class="base-sb c-1">${h}</h3><p class="sm-m c-2" style="white-space:pre-line">${p}</p></section>`).join('')}</article>`
    };
  }

  function notFound() {
    return { sk: false, html: `<div style="padding:88px 16px 0">${stateMsg('st-warncircle', 'danger', '페이지를 찾을 수 없어요', '링크가 만료됐거나 삭제된 페이지예요', '<a class="btn-weak" href="#/home">홈으로 가기</a>')}</div>` };
  }

  /* ==========================================================
     라우터
     ========================================================== */
  const routes = [
    { re: /^\/home$/, tab: 'home', title: '홈', render: viewHome },
    { re: /^\/bridge$/, bridge: true, title: '행운룰렛', render: viewBridge },
    { re: /^\/benefit$/, tab: 'benefit', title: '혜택', render: viewBenefit },
    { re: /^\/roulette$/, tab: 'roulette', title: '룰렛', render: viewRoulette },
    { re: /^\/my$/, tab: 'my', title: '마이', render: viewMy, noChip: true },
    { re: /^\/my\/rewards$/, title: '리워드 내역', render: viewRewards, parent: '/my' },
    { re: /^\/my\/rewards\/(\w+)$/, title: '리워드 상세', render: viewRewardDetail, parent: '/my/rewards' },
    { re: /^\/my\/tickets$/, title: '티켓 내역', render: viewTickets, parent: '/my' },
    { re: /^\/my\/inquiry\/new$/, title: '1:1 문의하기', render: viewInquiryNew, parent: '/my' },
    { re: /^\/my\/inquiries$/, title: '내 문의 내역', render: viewInquiries, parent: '/my' },
    { re: /^\/my\/inquiries\/(\w+)$/, title: '문의 상세', render: viewInquiry, parent: '/my/inquiries' },
    { re: /^\/my\/notices$/, title: '공지사항', render: viewNotices, parent: '/my' },
    { re: /^\/my\/notices\/(\w+)$/, title: '공지사항', render: viewNotice, parent: '/my/notices' },
    { re: /^\/my\/faq$/, title: '자주 묻는 질문', render: viewFaq, parent: '/my' },
    { re: /^\/my\/guide$/, title: '서비스 이용 가이드', render: viewGuide, parent: '/my' },
    { re: /^\/my\/(terms|privacy|ad-policy)$/, title: '', render: viewDoc, parent: '/my' }
  ];
  const visited = new Set(), stackPaths = [];
  let current = null, navToken = 0;

  function renderHeader(r, depth, title) {
    const right = `${depth === 1 && !r.noChip ? ticketChip() : ''}<a class="icon-btn" href="#/my/faq" aria-label="고객센터">${im('hd-headset')}</a><button class="icon-btn" data-action="exit" aria-label="닫기">${im('hd-close')}</button>`;
    header.innerHTML = r.bridge
      ? `<h1 class="hd-title">${title}</h1><button class="icon-btn" data-action="exit" aria-label="닫기">${im('hd-close')}</button>`
      : depth === 1
      ? `<h1 class="hd-title">${title}</h1>${right}`
      : `<button class="hd-back" data-action="back" aria-label="뒤로 가기">${im('ln-back')}</button><h1 class="hd-title">${title}</h1>${right}`;
  }
  function updateTabs(tab) {
    $$('.tab').forEach((t) => { const on = t.dataset.tab === tab; t.classList.toggle('is-active', on); on ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); });
    const dot = $('.tab__dot'); if (dot) dot.hidden = state.attend.checked;
  }
  function bottomCta(cta) {
    const back = `<button class="btn btn--secondary" data-action="back">돌아가기</button>`;
    if (!cta) return `<div class="bottom-cta">${back}</div>`;
    const main = cta.href ? `<a class="btn btn--primary" href="${cta.href}">${cta.label}</a>` : `<button class="btn btn--primary" data-action="${cta.action}"${cta.disabled ? ' disabled' : ''}>${cta.label}</button>`;
    return `<div class="bottom-cta${cta.vertical ? ' is-v' : ''}">${cta.vertical ? main + back : back + main}</div>`;
  }
  function stagger(root) { $$('.stagger', root).forEach((s) => [...s.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 12)))); }

  function route() {
    const [path, q] = (location.hash.slice(1) || '/home').split('?');
    let m = null;
    const r = routes.find((x) => (m = path.match(x.re)));
    if (!r) { location.replace('#/home'); return; }
    const token = ++navToken, depth = r.tab ? 1 : 2, prevDepth = current ? current.depth : depth;
    if (stackPaths[stackPaths.length - 2] === path) stackPaths.pop(); else if (stackPaths[stackPaths.length - 1] !== path) stackPaths.push(path);
    const dir = !current ? 'fade' : depth > prevDepth ? 'push' : depth < prevDepth ? 'pop' : current.parentOf === path ? 'pop' : (current.route && r.parent === current.path ? 'push' : 'fade');
    closeLayer(true);
    delete view.dataset.dirty;

    const out = r.render(...m.slice(1));
    const title = out.title || r.title;
    app.dataset.depth = depth;
    app.dataset.route = r.bridge ? 'bridge' : r.tab || 'sub';
    renderHeader(r, depth, title);
    updateTabs(r.tab);
    document.title = r.tab === 'home' ? '행운룰렛' : `${title} · 행운룰렛`;

    const cta = depth === 2 && !r.bridge ? bottomCta(out.cta) : '';
    const paint = (html, anim) => {
      view.className = 'view' + (out.bg ? ' ' + out.bg : '');
      if (anim) { void view.offsetWidth; view.classList.add('enter-' + dir); }
      view.innerHTML = `<div class="content">${html}</div>${cta}`;
    };
    const mount = () => {
      if (token !== navToken) return;
      paint(out.html, true);
      stagger(view);
      out.mount && out.mount(view);
      const focus = new URLSearchParams(q || '').get('focus');
      if (focus) setTimeout(() => { const el = document.getElementById(focus); if (el) { el.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' }); el.animate([{ boxShadow: '0 0 0 3px #3b82f6' }, { boxShadow: '0 0 0 3px #3b82f600' }], { duration: 1600, delay: 300, easing: 'ease-out' }); } }, 260);
      $('#main').focus({ preventScroll: true });
    };
    window.scrollTo(0, 0);
    const key = r.re.source;
    if (!visited.has(key) && out.sk !== false) { visited.add(key); paint(out.sk || SK.list(), false); setTimeout(mount, RM.matches ? 0 : 450); } else mount();
    current = { depth, path, parentOf: r.parent, route: r };
    maybeWelcome();
  }

  function goBack() {
    if (view.dataset.dirty) {
      return confirmPopup({ title: '작성 중인 문의를 그만둘까요?', desc: '지금 나가면 입력한 내용이 사라져요', ok: '계속 작성', cancel: '나가기' })
        .then((keep) => { if (!keep) { delete view.dataset.dirty; goBack(); } });
    }
    if (stackPaths.length > 1) history.back(); else location.hash = '#' + ((current && current.parentOf) || '/my');
  }

  /* ==========================================================
     레이어 (Overlay/Bottom Sheet · Popup · 광고)
     ========================================================== */
  let layerToken = 0, lastFocus = null;
  function openLayer(html, { type = 'sheet', onDismiss = null, dismissible = true } = {}) {
    const tk = ++layerToken;
    layer.classList.remove('is-open');
    layer.innerHTML = `<div class="dim" ${dismissible ? 'data-dismiss' : ''}></div>${html}`;
    layer._onDismiss = onDismiss; layer._dismissible = dismissible;
    lastFocus = lastFocus || document.activeElement;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => { if (tk === layerToken) layer.classList.add('is-open'); }));
    setTimeout(() => { const f = $('[role=dialog], [role=alertdialog], .sheet, .popup, .attpop', layer); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }, 80);
    if (type === 'sheet') enableDrag($('.sheet', layer));
    return layer;
  }
  function closeLayer(immediate = false) {
    if (!layer.innerHTML) return Promise.resolve();
    const tk = ++layerToken;
    layer.classList.remove('is-open');
    document.body.style.overflow = '';
    return new Promise((res) => {
      const done = () => { if (tk === layerToken) { layer.innerHTML = ''; if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); lastFocus = null; } res(); };
      immediate || RM.matches ? done() : setTimeout(done, 320);
    });
  }
  function dismiss(force) {
    if (!layer._dismissible && !force) return;
    const cb = layer._onDismiss; layer._onDismiss = null;
    closeLayer(); cb && cb();
  }
  function enableDrag(el) {
    if (!el) return;
    let y0 = null, dy = 0, t0 = 0;
    const start = (e) => { if (!e.target.closest('.sheet__handle, .sheet__head') || e.target.closest('button') || !layer._dismissible) return; y0 = e.clientY; dy = 0; t0 = performance.now(); el.classList.add('is-dragging'); try { el.setPointerCapture(e.pointerId); } catch (err) { /* noop */ } };
    const move = (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); el.style.transform = `translateY(${dy}px)`; };
    const end = () => { if (y0 == null) return; const v = dy / Math.max(1, performance.now() - t0); y0 = null; el.classList.remove('is-dragging'); el.style.transform = ''; if (dy > 110 || v > 0.6) dismiss(); };
    el.addEventListener('pointerdown', start); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  const vis = (icon, t) => `<div class="vis vis--${t}">${im(icon)}</div>`;
  function sheet({ title, desc = '', body = '', foot = '', close = true, center = false }) {
    return `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="ltitle"><div class="sheet__handle" aria-hidden="true"><i></i></div>
      <div class="sheet__head"><div class="t"><h2 id="ltitle">${title}</h2>${desc ? `<p>${desc}</p>` : ''}</div>${close ? `<button class="sheet__close" data-dismiss aria-label="닫기">${im('sheet-close')}</button>` : ''}</div>
      ${body ? `<div class="sheet__body${center ? ' is-center' : ''}">${body}</div>` : ''}<div class="sheet__foot">${foot}</div></section>`;
  }
  function popup({ icon, t = 'brand', title, desc = '', content = '', btns, vertical = false }) {
    return `<section class="popup" role="alertdialog" aria-modal="true" aria-labelledby="ltitle">${icon ? vis(icon, t) : ''}
      <div class="popup__txt"><h2 id="ltitle">${title}</h2>${desc ? `<p>${desc}</p>` : ''}</div>${content ? `<div class="popup__content">${content}</div>` : ''}
      <div class="popup__btns${vertical ? ' is-v' : ''}">${btns}</div></section>`;
  }
  const two = (a, b) => `<button class="btn btn--secondary" data-act="no">${a}</button><button class="btn btn--primary" data-act="yes">${b}</button>`;
  function confirmPopup({ icon, t, title, desc, ok = '확인', cancel = '취소' }) {
    return new Promise((res) => {
      openLayer(popup({ icon, t, title, desc, btns: two(cancel, ok) }), { type: 'popup', onDismiss: () => res(false) });
      $('[data-act=no]', layer).onclick = () => { closeLayer(); res(false); };
      $('[data-act=yes]', layer).onclick = () => { closeLayer(true); res(true); };
    });
  }

  /* ---------- Overlay/Toast ---------- */
  function toast(msg, icon = '') {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = (icon ? im(icon) : '') + `<span>${msg}</span>`;
    toastsEl.append(t);
    while (toastsEl.children.length > 2) toastsEl.firstElementChild.remove();
    setTimeout(() => { t.classList.add('is-out'); setTimeout(() => t.remove(), 260); }, 2400);
  }

  /* ---------- 숫자 롤링 · 티켓 이동 · 꽃가루 ---------- */
  function countUp(el, from, to, dur = 700, suffix = '', prefix = '') {
    if (!el) return;
    if (RM.matches || from === to) { el.textContent = prefix + fmt(to) + suffix; return; }
    const t0 = performance.now();
    const step = (now) => { const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3); el.textContent = prefix + fmt(Math.round(from + (to - from) * e)) + suffix; if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function setTickets(n) {
    const from = state.tickets;
    if (n > from) state.total += n - from;
    state.tickets = Math.max(0, n); save();
    $$('[data-tickets]').forEach((el) => countUp(el, from, state.tickets, 600));
    const chip = $('.ticket-chip', header);
    if (chip) { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }
    syncRoulette();
  }
  const proxyAt = (r) => { const t = document.createElement('span'); t.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none`; document.body.append(t); return t; };
  function flyTickets(n, fromEl) {
    const chip = $('.ticket-chip', header);
    const s = fromEl && document.contains(fromEl) ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const t = chip && chip.offsetParent ? chip.getBoundingClientRect() : { left: innerWidth - 120, top: 12, width: 60, height: 0 };
    const f = document.createElement('div');
    f.className = 'fly'; f.innerHTML = `<img src="${SVG('ticket')}" alt="">+${n}`;
    document.body.append(f);
    const x0 = s.left + s.width / 2 - 30, y0 = s.top + s.height / 2 - 14, x1 = t.left + t.width / 2 - 30, y1 = t.top + t.height / 2 - 14;
    const a = f.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.5)`, opacity: 0 },
      { transform: `translate(${x0}px,${y0 - 52}px) scale(1.1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${x1}px,${y1}px) scale(.55)`, opacity: 0.6 }
    ], { duration: RM.matches ? 1 : 950, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' });
    return a.finished.then(() => f.remove());
  }
  function grantTickets(n, fromEl) { buzz(20); return flyTickets(n, fromEl).then(() => setTickets(state.tickets + n)); }

  const cv = $('#confetti'), cx = cv.getContext('2d');
  let parts = [], raf = 0;
  function confetti(count = 120) {
    if (RM.matches) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = ['#3b82f6', '#70a6ff', '#ffdd00', '#ffac00', '#ff5558', '#21cab1', '#d389ff'];
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1;
      parts.push({ x: innerWidth / 2 + side * innerWidth * 0.2, y: innerHeight * 0.55, vx: side * -(2 + Math.random() * 7) + (Math.random() - 0.5) * 4, vy: -(9 + Math.random() * 11), g: 0.32, s: 6 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, c: colors[i % colors.length], life: 0, rect: Math.random() < 0.6 });
    }
    if (!raf) raf = requestAnimationFrame(confettiTick);
  }
  function confettiTick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 260);
    for (const p of parts) {
      p.life++; p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.min(1, (260 - p.life) / 40); cx.fillStyle = p.c;
      if (p.rect) cx.fillRect(-p.s / 2, -p.s / 4, p.s, (p.s / 2) * Math.abs(Math.cos(p.life / 6)) + 1); else { cx.beginPath(); cx.arc(0, 0, p.s / 3, 0, Math.PI * 2); cx.fill(); }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(confettiTick) : 0;
    if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
  }

  /* ==========================================================
     플로우 (Section 4 엣지케이스 문구 그대로)
     ========================================================== */
  function playAd(sec = 5) {
    return new Promise((res) => {
      const C = 2 * Math.PI * 44;
      openLayer(`<div class="adplayer" role="dialog" aria-modal="true" aria-label="광고 재생 중">
          <div class="adplayer__top"><span class="ad ad--white">AD</span><button class="adplayer__close" id="adClose" aria-label="광고 닫기">${im('hd-close')}</button></div>
          <div class="adplayer__card">광고가 재생되고 있어요</div>
          <div class="col" style="align-items:center;gap:8px"><svg class="adplayer__ring" viewBox="0 0 96 96"><circle cx="48" cy="48" r="44" stroke="rgba(255,255,255,.15)"/><circle id="adArc" cx="48" cy="48" r="44" stroke="#3b82f6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 48 48)"/><text x="48" y="55" text-anchor="middle" fill="#fff" style="font:600 20px var(--font)" id="adSec">${sec}</text></svg>
          <p class="sm-m" style="color:rgba(255,255,255,.7)">끝까지 보면 티켓을 더 받아요</p></div></div>`, { type: 'ad', dismissible: false });
      const arc = $('#adArc', layer), num = $('#adSec', layer);
      const total = (RM.matches ? 1 : sec) * 1000;
      let elapsed = 0, last = performance.now(), paused = false, stopped = false;
      const loop = (now) => {
        if (stopped) return;
        if (!paused) elapsed += now - last; last = now;
        const t = Math.min(1, elapsed / total);
        arc.setAttribute('stroke-dashoffset', (C * (1 - t)).toFixed(1));
        num.textContent = Math.max(0, Math.ceil((total - elapsed) / 1000));
        if (t >= 1) { stopped = true; res(true); return; }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      $('#adClose', layer).onclick = () => {
        paused = true;
        const box = document.createElement('div');
        box.innerHTML = `<div class="dim" style="opacity:1"></div>${popup({ icon: 'st-warning', t: 'warning', title: '광고를 끝까지 봐야\n티켓을 더 받을 수 있어요', desc: '지금 그만두면 광고 보상은 받을 수 없어요', btns: two('그만두기', '광고 이어 보기') })}`;
        layer.append(...box.childNodes);
        const p = $('.popup', layer);
        p.style.opacity = 1; p.style.transform = 'translate(-50%,0)';
        p.animate([{ transform: 'translate(-50%,24px) scale(.94)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        $('[data-act=yes]', p).focus();
        $('[data-act=yes]', p).onclick = () => { p.previousElementSibling.remove(); p.remove(); paused = false; };
        $('[data-act=no]', p).onclick = () => { stopped = true; res(false); };
      };
    });
  }

  /* 콘텐츠 이동 (데모) — 실제 연동 시 채널사 콘텐츠 URL로 이동 후 복귀 콜백 */
  function openContent(m) {
    return new Promise((res) => {
      const img = (D.contents.find((c) => c.id === m.id) || {}).img || 'assets/img/ct-net.jpg';
      openLayer(`<section class="cpage" role="dialog" aria-modal="true" aria-label="${m.title}">
        <header class="app-header"><button class="hd-back" data-act="back" aria-label="돌아가기">${im('ln-back')}</button><h1 class="hd-title">${m.title}</h1></header>
        <div class="cpage__body"><img src="${img}" alt=""><p class="lg-sb c-1">${m.title}</p><p class="sm-m c-3">실제 서비스에서는 이 화면에 콘텐츠가 열려요</p></div>
        <div class="bottom-cta"><button class="btn btn--primary" data-act="done">미션 완료하고 돌아가기</button></div></section>`, { type: 'content', dismissible: false });
      $('[data-act=back]', layer).onclick = async () => { await closeLayer(); res(false); };
      $('[data-act=done]', layer).onclick = async () => { await closeLayer(); res(true); };
    });
  }

  async function startMission(id, btn) {
    const m = D.missions.find((x) => x.id === id) || D.contents.find((x) => x.id === id);
    if (!m) return;
    if (state.done.has(id)) return toast('오늘은 이미 참여했어요. 내일 또 만나요!');
    if (!navigator.onLine) return networkError();
    const finished = await openContent(m);
    if (!finished) return toast('콘텐츠를 끝까지 하면 리워드를 받을 수 있어요');
    openLayer(sheet({
      title: '미션 완료! 보상을 골라주세요', desc: '광고를 끝까지 보면 티켓을 더 받을 수 있어요', close: false,
      foot: `<button class="btn btn--primary btn--block btn--shine" data-act="ad">광고 보고 티켓 1~5장 받기 ${adBadge()}</button><button class="text-btn" data-act="one">광고 없이 1장만 받기</button>`
    }), { onDismiss: () => toast('미션 보상은 오늘 안에 다시 받을 수 있어요') });
    $('[data-act=ad]', layer).onclick = async () => {
      const ok = await playAd(5);
      if (ok) finishMission(m, 1 + Math.floor(Math.random() * 5));
      else { await closeLayer(); toast('광고를 끝까지 보지 않아 기본 티켓 1장만 받았어요'); finishMission(m, 1, true); }
    };
    $('[data-act=one]', layer).onclick = async () => { await closeLayer(); finishMission(m, 1); };
  }

  function finishMission(m, n, silent = false) {
    state.done.add(m.id); save();
    const after = state.tickets + n;
    const give = (go) => {
      const src = $('.popup .vis', layer);
      const tmp = src ? proxyAt(src.getBoundingClientRect()) : null;
      closeLayer();
      grantTickets(n, tmp).then(() => { tmp && tmp.remove(); refreshMissionUI(m.id); if (go) location.hash = '#/roulette'; });
    };
    if (silent) { grantTickets(n, null).then(() => refreshMissionUI(m.id)); return; }
    openLayer(popup({
      icon: 'st-ticket', title: `티켓 ${n}장을 받았어요`, desc: `이제 보유 티켓은 ${fmt(after)}장이에요`,
      content: `<div class="row" style="gap:6px"><span class="chip chip--neutral">기본 1장</span>${n > 1 ? `<span class="chip chip--brand">광고 보너스 ${n - 1}장</span>` : ''}</div>`,
      btns: `<button class="btn btn--primary" data-act="go">룰렛 돌리러 가기</button><button class="text-btn" data-act="more">미션 더 하기</button>`, vertical: true
    }), { type: 'popup', onDismiss: () => give(false) });
    buzz([15, 40, 15]); confetti(50);
    $('[data-act=go]', layer).onclick = () => { layer._onDismiss = null; give(true); };
    $('[data-act=more]', layer).onclick = () => { layer._onDismiss = null; give(false); };
  }

  function refreshMissionUI(id) {
    $$(`[data-mission="${id}"] .act`).forEach((b) => { b.outerHTML = '<span class="act act--done is-pop">완료</span>'; });
    $$(`.slide[data-id="${id}"] .act`).forEach((c) => { c.className = 'act act--done is-pop'; c.textContent = '완료'; });
    const hero = $('.hero__cta');
    refreshHeroChar();
    if (hero) { hero.outerHTML = heroCta(); const n = $('.hero__cta'); if (n && !RM.matches) n.animate([{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
  }

  async function doAttend(btn) {
    if (state.attend.checked) return toast('오늘 출석은 이미 완료했어요');
    if (!navigator.onLine) return networkError();
    const fromPop = !!(btn && btn.closest('.attpop'));
    const ok = await playAd(3);
    await closeLayer(true);
    if (!ok) { if (fromPop) openAttend(); return toast('광고를 끝까지 봐야 출석 포인트를 받을 수 있어요', 'toast-warn'); }
    const a = state.attend, R = D.attendance.reward, reward = R[a.done];
    a.done = Math.min(7, a.done + 1); a.checked = true; state.monthP += reward; save();
    $$('.mtop__thumb i').forEach((x) => x.remove());
    $$('.mtop.is-attn').forEach((x) => x.classList.remove('is-attn'));
    updateTabs(current && current.route.tab);
    buzz([20, 30, 20]); confetti(60);
    if (fromPop) {
      // 홈 팝업: '출석 후' 시안 상태로 다시 보여주고 토스트로 지급 안내
      openAttend(true);
      toast(`${a.done}일차 출석 완료! ${fmt(reward)}${U}를 받았어요`, 'toast-check');
      return;
    }
    const card = $('#attend');
    if (card) {
      card.outerHTML = dailyCard();
      fillDaily($('#view'));
      const d = $(`#attend .dday[data-day="${a.done - 1}"]`); if (d) setTimeout(() => d.classList.add('just-checked'), 380);
    }
    openLayer(popup({ icon: 'st-check', t: 'success', title: `${a.done}일차 출석 완료!`, desc: `${fmt(reward)}${U}를 ${CH}로 받았어요.\n내일도 출석하면 ${fmt(R[Math.min(6, a.done)])}${U}를 드려요.`, btns: '<button class="btn btn--primary" data-dismiss>좋아요</button>' }), { type: 'popup' });
  }

  /* ---------- 룰렛 ---------- */
  const WEIGHTS = [0.6, 26, 26, 26, 5.35, 5.35, 5.35, 5.35];
  function pickSegment() { const sum = WEIGHTS.reduce((a, b) => a + b, 0); let r = Math.random() * sum; for (let i = 0; i < WEIGHTS.length; i++) { r -= WEIGHTS[i]; if (r <= 0) return i; } return 1; }

  function spin(btn) {
    if (state.spinning) return;
    const r = D.roulettes[state.rIdx];
    if (state.tickets < r.cost) return lackSheet(r);
    if (!navigator.onLine) return networkError();
    state.spinning = true;
    setTickets(state.tickets - r.cost);
    toast(`티켓 ${r.cost}장을 사용했어요`);
    const idx = pickSegment();
    const disc = $('#disc'), stage = $('#rstage'), pin = $('#pin');
    stage.classList.add('is-spinning');
    btn.disabled = true; btn.classList.remove('btn--shine'); btn.textContent = '두근두근…';
    $('#rtip .tip__box').textContent = '행운을 빌어요!';
    $$('.rtab').forEach((t) => { t.disabled = true; });
    buzz(15);
    const step = 360 / D.segments.length, start = state.rot, base = ((start % 360) + 360) % 360;
    const target = start - base + 360 * 6 + ((360 - idx * step) % 360) + (Math.random() - 0.5) * step * 0.6;
    const dur = RM.matches ? 300 : 4600, t0 = performance.now();
    let lastSeg = Math.floor((start + step / 2) / step);
    const ease = (t) => (t < 0.06 ? -0.012 * Math.sin((t / 0.06) * Math.PI) : 1 - Math.pow(1 - (t - 0.06) / 0.94, 4));
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / dur), a = start + (target - start) * ease(t);
      if (disc) disc.style.transform = `rotate(${a}deg)`;
      const seg = Math.floor((a + step / 2) / step);
      if (seg !== lastSeg && pin) { lastSeg = seg; pin.classList.remove('tick'); pin.getBoundingClientRect(); pin.classList.add('tick'); }
      if (t < 1) requestAnimationFrame(frame);
      else {
        state.rot = target; state.spinning = false;
        if (stage) stage.classList.remove('is-spinning');
        $$('.rtab').forEach((x) => { x.disabled = false; });
        setTimeout(() => winPopup(r, D.segments[idx]), 250);
      }
    };
    requestAnimationFrame(frame);
  }

  function winPopup(r, v) {
    const now = new Date(), days = '일월화수목금토', pad = (n) => String(n).padStart(2, '0');
    D.rewards.unshift({ id: 'n' + now.getTime().toString(36), date: `${pad(now.getMonth() + 1)}.${pad(now.getDate())} (${days[now.getDay()]})`, time: `${pad(now.getHours())}:${pad(now.getMinutes())}`, title: `${r.name} 당첨`, amount: v, status: '지급 완료', no: `RL-2026${pad(now.getMonth() + 1)}${pad(now.getDate())}-${String(now.getTime()).slice(-6)}`, game: `${r.name} (티켓 ${r.cost}장 사용)` });
    state.monthP += v; save();
    const jackpot = v >= 40000;
    confetti(jackpot ? 260 : 110); if (jackpot) setTimeout(() => confetti(160), 600);
    buzz(jackpot ? [40, 60, 40, 60, 120] : [30, 40, 60]);
    const more = Math.floor(state.tickets / r.cost);
    openLayer(popup({
      icon: 'st-check', t: 'success', title: `<span id="winAmt">0</span>${U} 당첨!`, desc: `${CH}로 바로 지급했어요`,
      content: `<span class="chip chip--success">지급 완료</span><p class="xs-m c-3">남은 티켓 ${fmt(state.tickets)}장${more ? ` · ${r.name}을 ${more}번 더 돌릴 수 있어요` : ''}</p>`,
      btns: two('내역 보기', more ? '한 번 더 돌리기' : '티켓 더 모으기')
    }), { type: 'popup', onDismiss: syncRoulette });
    countUp($('#winAmt', layer), 0, v, jackpot ? 1400 : 800);
    $('[data-act=no]', layer).onclick = () => { closeLayer(true); location.hash = '#/my/rewards'; };
    $('[data-act=yes]', layer).onclick = async () => {
      await closeLayer(); syncRoulette();
      if (!more) { location.hash = '#/benefit'; return; }
      const b = $('#spinBtn'); if (b) spin(b);
    };
  }

  function lackSheet(r) {
    const need = r.cost - state.tickets, pct = Math.min(100, (state.tickets / r.cost) * 100);
    const lower = D.roulettes.filter((x) => x.cost <= state.tickets).sort((a, b) => b.cost - a.cost)[0];
    openLayer(sheet({
      title: `티켓이 ${need}장 부족해요`, desc: `${r.name}은 티켓 ${r.cost}장이 필요해요. 지금 ${state.tickets}장 있어요.`,
      body: `<div class="progress"><div class="row"><span class="grow sm-m c-2">보유 티켓</span><span class="sm-sb c-brand num">${state.tickets} / ${r.cost}장</span></div><div class="progress__track"><div class="progress__fill" data-w="${pct}"></div></div></div>`,
      foot: `<a class="btn btn--primary btn--block" href="#/benefit">미션 하고 티켓 모으기</a>${lower ? `<button class="text-btn" data-act="lower">지금 티켓으로 ${lower.name} 돌리기</button>` : ''}`
    }));
    setTimeout(() => { const f = $('.progress__fill', layer); if (f) f.style.width = f.dataset.w + '%'; }, 200);
    const lb = $('[data-act=lower]', layer);
    if (lb) lb.onclick = async () => { await closeLayer(); switchRoulette(D.roulettes.indexOf(lower)); };
  }

  /* 룰렛 교체: 룰렛 중심을 축으로 원형 라인을 따라 새 판이 시계방향으로 드러나고(페이드 인),
     기존 판은 같은 라인을 따라 가려지며(페이드 아웃) 사라진다 */
  let swapSeq = 0;
  async function swapWheel(w, v) {
    const seq = ++swapSeq;
    await preloadWheel(v);
    if (seq !== swapSeq || !w.isConnected) return;
    $$('.wheel__set.is-out', w).forEach((x) => x.remove());          // 이전 전환 정리
    const old = $('.wheel__set', w);
    if (old) { old.classList.add('is-out'); const d = $('#disc', old); if (d) d.removeAttribute('id'); }
    const tmp = document.createElement('div'); tmp.innerHTML = wheelSet(v);
    const next = tmp.firstElementChild;
    w.insertBefore(next, $('#pin', w));
    if (RM.matches || !old) { old && old.remove(); return; }
    const C = 'at 50% 148px', SOFT = 32, DUR = 760;
    const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const mask = (el, css) => { el.style.webkitMaskImage = css; el.style.maskImage = css; };
    const t0 = performance.now();
    const frame = (now) => {
      if (seq !== swapSeq) { old.remove(); mask(next, ''); next.style.opacity = ''; return; }
      const t = Math.min(1, (now - t0) / DUR), e = ease(t), a = e * (360 + SOFT);
      mask(next, `conic-gradient(from 0deg ${C}, #000 ${Math.max(0, a - SOFT)}deg, transparent ${a}deg)`);
      mask(old, `conic-gradient(from 0deg ${C}, transparent ${Math.max(0, a - SOFT)}deg, #000 ${a}deg)`);
      next.style.opacity = Math.min(1, .2 + e);
      old.style.opacity = 1 - e;
      if (t < 1) requestAnimationFrame(frame);
      else { old.remove(); mask(next, ''); next.style.opacity = ''; }
    };
    mask(next, `conic-gradient(from 0deg ${C}, transparent 0deg, transparent 360deg)`);
    requestAnimationFrame(frame);
  }

  function switchRoulette(i) {
    if (state.spinning || i === state.rIdx) return;
    state.rIdx = i;
    $$('.rtab').forEach((t, k) => { t.classList.toggle('is-active', k === i); t.setAttribute('aria-selected', k === i); });
    const bar = $('.rtabs__bar'); if (bar) bar.style.transform = `translateX(${i * 100}%)`;
    const w = $('#wheel');
    if (w) { swapWheel(w, WHEEL[i]); w.setAttribute('aria-label', `${D.roulettes[i].name}: 40,000, 30, 30, 30, 500, 500, 500, 500 포인트`); }
    syncRoulette();
    const tp = $('#rtip'); if (tp && !RM.matches) tp.animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    buzz(8);
  }

  function networkError() {
    openLayer(popup({ icon: 'st-warncircle', t: 'danger', title: '인터넷 연결이 불안정해요', desc: '연결 상태를 확인하고 다시 시도해 주세요', btns: '<button class="btn btn--primary" data-dismiss>확인</button>' }), { type: 'popup' });
  }

  async function submitInquiry(btn) {
    const v = view, f = {
      type: $('#iqType', v).value, body: $('#iqBody', v).value.trim(), email: $('#iqEmail', v).value.trim(), agree: $('#iqAgree', v).checked
    };
    const bad = [];
    if (!f.type) bad.push('type');
    if (f.body.length < 10) bad.push('body');
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) bad.push('email');
    if (!f.agree) bad.push('agree');
    $$('.field[data-f]', v).forEach((el) => { const on = bad.includes(el.dataset.f); el.classList.remove('is-error'); void el.offsetWidth; el.classList.toggle('is-error', on); $$('.err', el).forEach((x) => { x.hidden = !on; }); });
    if (bad.length) {
      buzz([20, 40, 20]);
      const first = $(`.field[data-f="${bad[0]}"]`, v);
      first.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
      const inp = $('input, select, textarea', first); inp && inp.focus({ preventScroll: true });
      return;
    }
    btn.classList.add('is-loading'); await wait(900); btn.classList.remove('is-loading');
    const now = new Date();
    D.inquiries.unshift({ id: 'q' + now.getTime().toString(36), status: '답변 대기', tone: 'warning', title: f.body.slice(0, 30), cat: f.type, date: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`, body: f.body });
    delete v.dataset.dirty;
    openLayer(popup({ icon: 'st-check', t: 'success', title: '문의를 접수했어요', desc: '영업일 기준 1~2일 안에 답변드릴게요.\n답변이 오면 알림으로 알려드려요.', btns: '<button class="btn btn--primary" data-act="list">내 문의 내역 보기</button><button class="text-btn" data-act="close">닫기</button>', vertical: true }), { type: 'popup', dismissible: false });
    $('[data-act=list]', layer).onclick = () => { closeLayer(true); location.replace('#/my/inquiries'); };
    $('[data-act=close]', layer).onclick = () => { closeLayer(true); location.replace('#/my'); };
  }

  /* ---------- 첫 방문 선물 ---------- */
  let welcomeShown = false;
  function maybeWelcome() {
    if (welcomeShown || store.get('welcomed', false) || qs.has('nowelcome') || (current && current.route.bridge)) return;
    welcomeShown = true;
    setTimeout(() => {
      if (layer.innerHTML || (current && current.route.bridge)) return;
      openLayer(sheet({ title: '첫 방문 선물로\n티켓 5장을 드려요', desc: '받은 티켓으로 바로 5룰렛을 돌려볼 수 있어요', close: false, center: true,
        body: `<div class="vis vis--brand" style="animation:popIn .5s var(--ease-spring) .2s both">${im('gift')}</div>`,
        foot: '<button class="btn btn--primary btn--block btn--shine" data-act="take">5장 받고 바로 돌려보기</button>' }), { onDismiss: () => store.set('welcomed', true) });
      $('[data-act=take]', layer).onclick = async () => {
        store.set('welcomed', true);
        const tmp = proxyAt($('.sheet .vis', layer).getBoundingClientRect());
        await closeLayer(); confetti(70);
        await grantTickets(5, tmp); tmp.remove();
        state.rIdx = 0; location.hash = '#/roulette';
      };
    }, 900);
  }

  /* ==========================================================
     이벤트
     ========================================================== */
  const actions = {
    back: () => goBack(),
    exit: () => confirmPopup({ title: '행운룰렛을 닫을까요?', desc: '모은 티켓과 미션 기록은 그대로 저장돼요', ok: '닫기', cancel: '더 둘러보기' }).then((ok) => ok && toast('채널사 앱으로 돌아가요 (데모)')),
    mission: (el) => startMission(el.dataset.id, el),
    attend: (el) => doAttend(el),
    attendPop: () => openAttend(),
    bridgeStart: () => startFromBridge(),
    spin: (el) => { const r = D.roulettes[state.rIdx]; if (state.tickets < r.cost) lackSheet(r); else spin(el); },
    rtab: (el) => switchRoulette(+el.dataset.i),
    game: (el) => toast(`${el.dataset.title} 페이지로 이동해요`),
    toast: (el) => toast(el.dataset.msg),
    copy: (el) => { (navigator.clipboard ? navigator.clipboard.writeText(el.dataset.text) : Promise.reject()).then(() => toast('거래 번호를 복사했어요', 'toast-check'), () => toast('복사하지 못했어요', 'toast-warn')); },
    submitInquiry: (el) => submitInquiry(el),
    install: async () => { if (!deferredInstall) return; deferredInstall.prompt(); const { outcome } = await deferredInstall.userChoice; deferredInstall = null; const c = $('#installCard'); if (c) c.hidden = true; if (outcome === 'accepted') toast('홈 화면에 추가했어요', 'toast-check'); }
  };

  document.addEventListener('click', (e) => {
    const d = e.target.closest('[data-dismiss]');
    if (d && layer.contains(d)) { e.preventDefault(); dismiss(!d.classList.contains('dim')); return; }
    const a = e.target.closest('[data-action]');
    if (a && actions[a.dataset.action]) { e.preventDefault(); actions[a.dataset.action](a, e); return; }
    const tab = e.target.closest('.tab');
    if (tab && tab.classList.contains('is-active')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' }); }
    const link = e.target.closest('a[href^="#"]');
    if (link && layer.contains(link)) closeLayer(true);
  });
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn'); if (!b || RM.matches || b.disabled) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), sp = document.createElement('span');
    sp.className = 'ripple'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.append(sp); setTimeout(() => sp.remove(), 620);
  }, { passive: true });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && layer.innerHTML) dismiss(); });
  let ticking = false;
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { header.classList.toggle('is-scrolled', scrollY > 4); ticking = false; }); }, { passive: true });

  /* 오프라인 배너 — 필요할 때만 DOM에 붙인다.
     (화면 밖에 숨겨 둔 어두운 고정 요소가 있으면 iOS Safari 등이 상태바 색을 그 색으로 물들일 수 있음) */
  const off = document.createElement('div');
  off.className = 'offline'; off.setAttribute('role', 'status');
  off.innerHTML = `${im('st-warncircle')}<span>오프라인이에요. 연결되면 다시 불러올게요</span>`;
  let offT;
  const showOffline = () => { clearTimeout(offT); if (!off.isConnected) document.body.append(off); requestAnimationFrame(() => requestAnimationFrame(() => off.classList.add('is-on'))); };
  const hideOffline = () => { off.classList.remove('is-on'); clearTimeout(offT); offT = setTimeout(() => off.remove(), 500); };
  addEventListener('offline', showOffline);
  addEventListener('online', () => { if (!off.isConnected) return; hideOffline(); toast('다시 연결됐어요', 'toast-check'); });
  if (!navigator.onLine) showOffline();

  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; const c = $('#installCard'); if (c) c.hidden = false; });
  /* ---------- PWA 업데이트: 새 버전 감지 → 알림 → 안전한 순간에 자동 적용 ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    const AUTO_SEC = 5;
    let reloading = false, upd = null;
    // 룰렛 회전·팝업/시트·광고·콘텐츠 화면 중에는 기다렸다가 적용
    const isBusy = () => state.spinning || !!layer.innerHTML || !!$('.cpage');
    const apply = (w) => {
      if (reloading) return;
      upd && upd.classList.add('is-busy');
      w.postMessage({ type: 'SKIP_WAITING' });
    };
    const showUpdate = (w) => {
      if (upd || reloading) return;
      upd = document.createElement('div');
      upd.className = 'upd'; upd.setAttribute('role', 'status');
      upd.innerHTML = `<div class="upd__main"><span class="upd__ic" aria-hidden="true"></span><span class="upd__txt"><b>새 버전이 준비됐어요</b><small><span class="upd__sec">${AUTO_SEC}</span>초 후 자동으로 업데이트돼요</small></span><button class="upd__btn" type="button">지금 업데이트</button></div><i class="upd__bar" style="animation-duration:${AUTO_SEC}s"></i>`;
      document.body.appendChild(upd);
      requestAnimationFrame(() => requestAnimationFrame(() => upd.classList.add('is-on')));
      $('.upd__btn', upd).onclick = () => apply(w);
      let left = AUTO_SEC;
      const timer = setInterval(() => {
        left = Math.max(0, left - 1);
        const sec = $('.upd__sec', upd); if (sec) sec.textContent = left;
        if (left > 0) return;
        if (isBusy()) { upd.classList.add('is-wait'); $('small', upd).textContent = '지금 하던 걸 마치면 바로 업데이트돼요'; return; }
        clearInterval(timer); apply(w);
      }, 1000);
      // 앱을 내려두면(백그라운드) 바로 적용
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && !state.spinning) apply(w); });
      buzz(10);
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; location.reload(); });
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').then((reg) => {
      const ask = (w) => { if (w && navigator.serviceWorker.controller) showUpdate(w); };
      if (reg.waiting) ask(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w && w.addEventListener('statechange', () => { if (w.state === 'installed') ask(w); });
      });
      // 켜둔 채로 오래 쓰거나 다시 앱으로 돌아올 때 새 버전 확인
      const check = () => reg.update().catch(() => {});
      setInterval(check, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      addEventListener('online', check);
    }).catch(() => {}));
  }

  addEventListener('hashchange', route);
  /* 첫 진입: 회원가입 브릿지 먼저 (?nowelcome / ?nobridge 로 건너뛰기) */
  if (!store.get('bridged', false) && !qs.has('nowelcome') && !qs.has('nobridge') && location.hash !== '#/bridge') {
    try { if (location.hash && location.hash !== '#/home') sessionStorage.setItem('rp_after_bridge', location.hash); } catch (e) { /* noop */ }
    location.replace('#/bridge');
  }
  route();
})();
