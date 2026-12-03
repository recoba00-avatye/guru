/* 하단 탭 + 화면 이동 (홈 · 게임 · 마이 · 공지사항 · 1:1 문의 · 게임 상세 · 게임 플레이) */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const reward = '<div class="reward t-sm-m"><span class="reward__i"><img src="assets/ic/coin.svg" alt="포인트">10</span><span class="reward__sep"></span><span class="reward__i"><img src="assets/ic/clover.svg" alt="클로버">10</span></div>';
  const btnLine = '<div class="btn-type"><button class="btn-sm btn-sm--line t-xs-sb" type="button" data-go="#game/1">게임하기</button></div>';
  const btnFill = '<div class="btn-type"><button class="btn-sm btn-sm--fill t-xs-sb" type="button">보상받기</button></div>';
  const RANK = ['#f97316', '#0ea5e9', '#6366f1'];

  /* ---------- 게임 탭 ---------- */
  const mission = (title, icon) => `<li class="item"><div class="thumb"><img src="assets/ic/${icon}.svg" alt=""></div><div class="info"><p class="info__title info__title--wrap t-base-m">${title}</p>${reward}</div>${btnFill}</li>`;
  const missionCard = (items) => `<section class="card-sec"><div class="card-sec__box"><h2 class="sec-title t-lg-sb">오늘의 미션</h2><ul class="mission__list">${items.join('')}</ul></div></section>`;
  const gameItem = (rank) => `<div class="li"><div class="item"><div class="thumb thumb--img${rank ? ' thumb--rank' : ''}"><img src="assets/thumb.webp" alt="">${rank ? `<span class="rank" style="background:${RANK[rank - 1]}"><b>${rank}</b></span>` : ''}</div><div class="info"><p class="info__title t-base-m ellipsis">Title Text Area</p>${reward}</div>${btnLine}</div></div>`;
  const top3 = (title, ranked) => `<section class="g-art"><h2 class="g-art__title t-lg-sb">${title}</h2><div class="games__list">${[1, 2, 3].map((r) => gameItem(ranked ? r : 0)).join('')}</div></section>`;
  const recentThumbs = () => Array.from({ length: 8 }, () => '<li><a href="#game/1"><img src="assets/thumb.webp" alt=""></a><p class="t-sm-m ellipsis">게임제목영역</p></li>').join('');
  const recent = () => `<section class="recent"><div class="recent__card"><div class="recent__head"><h2 class="sec-title t-lg-sb">최근 플레이한 게임</h2><button class="recent__more" type="button" aria-label="최근 플레이한 게임 더보기" data-go="#my"><img src="assets/ic/caret-right.svg" alt=""></button></div><div class="recent__scroll"><ul class="recent__list">${recentThumbs()}</ul><div class="recent__fade"></div></div></div></section>`;
  const newGame = () => `<section class="g-art"><h2 class="g-art__title t-lg-sb">신규 게임</h2><div class="li-lg"><div class="li-lg__thumb"><img src="assets/lg-thumb.webp" alt="" loading="lazy"></div><div class="item"><div class="thumb thumb--img"><img src="assets/thumb.webp" alt=""></div><div class="info"><p class="info__title t-base-m ellipsis">Title Text Area</p>${reward}</div>${btnLine}</div></div></section>`;
  const attend = () => missionCard([mission('{게임명} 출석하기', 'mission-bus'), mission('{게임이름이 길어지면} 출석하기', 'mission-bus'), mission('{게임명} 출석하기', 'mission-bus')]);
  const CATES = [['전체', 'all'], ['인기', 'hot'], ['액션', 'action'], ['RPG', 'rpg'], ['전략·시뮬', 'strategy'], ['어드벤처', 'adventure'], ['스포츠·레이싱', 'sports'], ['퍼즐·보드', 'puzzle'], ['캐주얼', 'casual']];
  $('#panel-game').innerHTML =
    `<nav class="cate" aria-label="게임 카테고리"><div class="cate__list" role="tablist">${CATES.map(([n, k], i) => `<button class="chip t-sm-sb${i === 0 ? ' is-active' : ''}" type="button" role="tab" aria-selected="${i === 0}"><svg class="chip__ic" aria-hidden="true"><use href="#i-cate-${k}"/></svg>${n}</button>`).join('')}</div><div class="cate__mask"></div></nav>
    <div class="g-inner">${missionCard([mission('{게임명} 플레이하기', 'mission-pad'), mission('{게임이름이 길어지면} 방문하기', 'mission-game'), mission('{게임명} 출석하기', 'mission-bus')])}${top3('실시간 인기 게임 TOP.3', true)}${recent()}${newGame()}${attend()}${top3('{카테고리} 인기게임 TOP3', false)}${top3('{카테고리} 인기게임 TOP3', false)}${attend()}${top3('{카테고리} 인기게임 TOP3', false)}${attend()}</div>`;
  const cate = $('.cate__list');
  cate.addEventListener('click', (e) => {
    const c = e.target.closest('.chip'); if (!c) return;
    cate.querySelectorAll('.chip').forEach((x) => { x.classList.toggle('is-active', x === c); x.setAttribute('aria-selected', String(x === c)); });
  });

  /* ---------- 데이터 (시안 예시) ---------- */
  const NOTICES = [
    { id: 1, title: '12월 5일(토) 02:00~05:00 서버 정기 점검 안내', date: '2026.12.01', isNew: true,
      body: '<p>안녕하세요, 플레이비입니다.<br>더 안정적인 서비스 제공을 위해 아래와 같이 시스템 정기 점검을 진행할 예정입니다.</p><ul><li>점검 일시: 2026년 12월 5일(토) 02:00 ~ 05:00 (약 3시간)</li><li>점검 내용: 서버 안정화 및 보안 업데이트</li><li>중단 서비스: 홈페이지 및 모바일 앱 전체 기능</li></ul><p>유의사항</p><ul><li>점검 시간 동안 로그인, 결제, 조회 등 모든 서비스 이용이 제한됩니다.</li><li>작업 진행 상황에 따라 점검 종료 시간은 다소 변경될 수 있습니다.</li></ul><p>서비스 이용에 불편을 드려 죄송하며, 더욱 나은 서비스로 보답하겠습니다.<br>감사합니다.</p>' },
    { id: 2, title: '플레이비 서비스 이용약관 개정 안내 (2026년 12월 15일 시행) 및 개인정보 처리방침 변경 사항', date: '2026.11.28', isNew: true,
      body: '<p>안녕하세요, 플레이비입니다.<br>서비스 이용약관과 개인정보 처리방침이 아래와 같이 개정될 예정입니다.</p><ul><li>시행일: 2026년 12월 15일</li><li>주요 내용: 리워드 지급 기준 명확화, 개인정보 보관 기간 조정</li></ul><p>개정 내용은 마이 &gt; 약관 및 정책에서 확인할 수 있습니다.<br>감사합니다.</p>' },
    { id: 3, title: '신규 게임 출시 기념 플레이 이벤트 안내', date: '2026.11.20', body: '<p>신규 게임 출시를 기념해 플레이 이벤트를 진행합니다.</p><ul><li>기간: 2026년 11월 20일 ~ 12월 20일</li><li>내용: 신규 게임 5판 플레이 시 클로버 2배 지급</li></ul>' },
    { id: 4, title: '출석체크 보상 지급 기준 변경 안내', date: '2026.11.12', body: '<p>출석체크 보상 지급 기준이 변경되었습니다.</p><ul><li>변경 일자: 2026년 11월 12일</li><li>변경 내용: 연속 출석 7일 달성 시 추가 보상 지급</li></ul>' },
    { id: 5, title: '앱 2.0.01 업데이트 안내', date: '2026.11.03', body: '<p>앱 2.0.01 버전이 업데이트되었습니다.</p><ul><li>오늘의 행운 상자 기능 추가</li><li>일부 화면 안정성 개선</li></ul>' },
  ];
  const IKEY = 'playb.inquiries.v1', NKEY = 'playb.noticeRead.v1';
  const DEF_INQ = [
    { id: 1, title: '어제 미션을 달성했는데 리워드가 아직 들어오지 않았어요. 확인 부탁드려요.', date: '2026.12.01', status: 'done', isNew: true, answer: '안녕하세요. 플레이비입니다. 확인 결과 미션 보상 지급이 지연되어 12월 2일에 지급을 완료했어요. 이용에 불편을 드려 죄송합니다.', answerDate: '2026.12.01' },
    { id: 2, title: '출석체크 보상이 두 번 지급된 것 같아요. 어떻게 처리하면 될까요? 확인 부탁드려요.', date: '2026.11.30', status: 'wait' },
    { id: 3, title: '게임 실행 중 화면이 멈추는 현상이 있어요.', date: '2026.11.28', status: 'done', answer: '안녕하세요. 플레이비입니다. 앱을 최신 버전으로 업데이트한 뒤 다시 실행해 주세요. 같은 문제가 계속되면 기기 정보를 남겨 주세요.', answerDate: '2026.11.29' },
    { id: 4, title: '포인트 내역에서 적립 내역이 보이지 않아요.', date: '2026.11.20', status: 'done', answer: '안녕하세요. 플레이비입니다. 포인트 적립 내역은 지급 후 최대 1일 뒤에 표시돼요.', answerDate: '2026.11.21' },
    { id: 5, title: '다른 기기로 로그인하면 기록이 이어지나요?', date: '2026.11.12', status: 'done', answer: '안녕하세요. 플레이비입니다. 같은 토스 계정으로 로그인하면 기록이 그대로 이어져요.', answerDate: '2026.11.13' },
  ];
  const ls = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* noop */ } } };
  const inquiries = () => ls.get(IKEY, DEF_INQ);
  /* 테스트 상태 (마이 > 앱 버전 5번 탭) */
  const SKEY = 'playb.sim.v1';
  const sim = (k) => !!ls.get(SKEY, {})[k];
  const setSim = (k, v) => { const s = ls.get(SKEY, {}); s[k] = v; ls.set(SKEY, s); };
  const errCard = (msg, k) => `<div class="err-card"><p class="t-base-m">${msg}</p><button class="btn-weak t-sm-sb" type="button" data-retry="${k}">새로고침</button></div>`;
  const noticeRead = () => ls.get(NKEY, []);
  const today = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
  const hasNewNotice = () => NOTICES.some((n) => n.isNew && !noticeRead().includes(n.id));
  const hasNewInquiry = () => inquiries().some((q) => q.isNew);
  const statusBadge = (q) => `<div class="badges">${q.isNew ? '<span class="bdg bdg--new t-xs-sb">N</span>' : ''}${q.status === 'done' ? '<span class="bdg bdg--done t-xs-sb">답변완료</span>' : '<span class="bdg bdg--wait t-xs-sb">접수완료</span>'}</div>`;

  /* ---------- 마이 탭 ---------- */
  const myState = (title, sub, btn, attr) => `<div class="my-state"><span class="mari64"><span><img src="assets/mari.webp" alt=""></span></span><div><p class="t-lg-sb">${title}</p><p class="my-state__sub t-sm-m">${sub}</p></div><button class="btn-line t-sm-sb" type="button" ${attr}>${btn}</button></div>`;
  function renderMy() {
    const row = (t, href, n) => `<li><a class="menu__row" href="${href}"><span class="t-base-m ellipsis">${t}</span>${n ? '<span class="bdg bdg--new t-xs-sb">N</span>' : ''}<img src="assets/ic/caret-sm.svg" alt=""></a></li>`;
    $('#panel-my').innerHTML =
      `<section class="my-sec" aria-labelledby="myInfo"><p class="my-label t-sm-m" id="myInfo">내 정보</p><div class="card-sec"><div class="card-sec__box">${sim('myError') ? myState('게임 불러오기 실패', '아래 버튼을 눌러 다시 연결해 주세요.', '새로고침', 'data-retry="myError"') : sim('myEmpty') ? myState('플레이한 게임이 없어요', '플레이하고 보상 받아요', '게임 플레이하기', 'data-go="#game"') : `<h2 class="sec-title t-lg-sb">최근 플레이한 게임</h2><ul class="grid4">${recentThumbs()}</ul>`}</div></div></section>
      <section class="my-sec" aria-labelledby="mySupport"><p class="my-label t-sm-m" id="mySupport">고객지원</p><ul class="menu">${row('공지사항', '#notice', hasNewNotice())}${row('1:1 문의', '#inquiry', hasNewInquiry())}${row('약관 및 정책', '#terms', false)}${row('탈퇴하기', '#withdraw', false)}<li><div class="menu__row" id="appVer"><span class="t-base-m">앱 버전</span><span class="menu__ver t-sm-m">2.0.01</span></div></li></ul></section>`;
  }

  /* ---------- 서브 페이지 ---------- */
  const sub = $('#panel-sub');
  const fixedBtn = (html, mod) => `<div class="fixed-btn"><div class="fixed-btn__fade"></div><div class="fixed-btn__row${mod ? ' fixed-btn__row--' + mod : ''}">${html}</div></div>`;
  const VIEWS = {
    notice() {
      if (sim('noticeError')) return { tab: 'my', bar: true, html: `<div class="page"><div class="page-title"><h2 class="t-lg-sb">공지사항</h2></div>${errCard('공지사항을 불러오지 못했어요.', 'noticeError')}</div>` };
      if (sim('noticeEmpty')) return { tab: 'my', bar: true, html: `<div class="page"><div class="page-title"><h2 class="t-lg-sb">공지사항</h2></div><p class="empty-card t-sm-m">등록된 공지사항이 없어요</p></div>` };
      return { tab: 'my', bar: true, html: `<div class="page"><div class="page-title"><h2 class="t-lg-sb">공지사항</h2></div><ul class="cards">${NOTICES.map((n) => `<li><a class="card-row" href="#notice/${n.id}"><span class="card-row__top"><span class="card-row__title t-base-m">${esc(n.title)}</span>${n.isNew && !noticeRead().includes(n.id) ? '<span class="bdg bdg--new t-xs-sb">N</span>' : ''}</span><span class="card-row__date t-sm-m">${n.date}</span></a></li>`).join('')}</ul>${sim('noticeMore') ? '<div class="more-err"><p class="t-sm-m">목록을 더 불러오지 못했어요.</p><button class="btn-weak t-sm-sb" type="button" data-retry="noticeMore">다시 시도</button></div>' : ''}</div>` };
    },
    noticeView(id) {
      if (sim('noticeViewError')) return { tab: 'my', bar: true, html: `<div class="page">${errCard('공지사항을 불러오지 못했어요.', 'noticeViewError')}</div>` };
      const n = NOTICES.find((x) => x.id === +id); if (!n) return VIEWS.notice();
      const r = noticeRead(); if (!r.includes(n.id)) { r.push(n.id); ls.set(NKEY, r); }
      return { tab: 'my', bar: false, html: `<div class="page page--fixed"><div class="notice-head"><h2 class="t-xl-sb">${esc(n.title)}</h2><p class="t-sm-m">${n.date}</p></div><div class="divider"></div><div class="notice-body">${n.body}</div></div>${fixedBtn('<button class="btn-cta" type="button" data-back="#notice"><span class="t-lg-sb">목록으로</span></button>')}` };
    },
    inquiry() {
      const list = sim('inquiryEmpty') ? [] : inquiries();
      if (sim('inquiryError')) return { tab: 'my', bar: true, html: `<div class="page"><div class="page-title"><h2 class="t-lg-sb">1:1 문의</h2></div>${errCard('문의 내역을 불러오지 못했어요.', 'inquiryError')}</div><a class="fab" href="#inquiry/new" aria-label="문의하기"><img src="assets/ic/pencil.svg" alt=""></a>` };
      return { tab: 'my', bar: true, html: `<div class="page"><div class="page-title"><h2 class="t-lg-sb">1:1 문의</h2></div>${list.length ? `<ul class="cards">${list.map((q) => `<li><a class="card-row" href="#inquiry/${q.id}"><span class="card-row__top"><span class="card-row__title t-base-sb">${esc(q.title)}</span>${statusBadge(q)}</span><span class="card-row__date t-sm-m">${q.date}</span></a></li>`).join('')}</ul>` : '<p class="empty-card t-sm-m">아직 접수한 문의가 없어요.</p>'}</div><a class="fab" href="#inquiry/new" aria-label="문의하기"><img src="assets/ic/pencil.svg" alt=""></a>` };
    },
    inquiryView(id) {
      if (sim('inquiryViewError')) return { tab: 'my', bar: false, html: `<div class="page page--fixed"><div class="page-title"><h2 class="t-lg-sb">문의 상세</h2></div>${errCard('문의 내역을 불러오지 못했어요.', 'inquiryViewError')}</div>${fixedBtn('<button class="btn-cta" type="button" data-back="#inquiry"><span class="t-lg-sb">목록으로</span></button>')}` };
      const list = inquiries(); const q = list.find((x) => x.id === +id); if (!q) return VIEWS.inquiry();
      if (q.isNew) { q.isNew = false; ls.set(IKEY, list); }
      const ans = q.status === 'done' ? `<p class="answer__t t-base-sb">${esc(q.answer)}</p><p class="card-row__date t-sm-m">${q.answerDate}</p>` : '<p class="answer__t is-pending t-base-m">문의 내용을 확인하고 있어요.</p>';
      return { tab: 'my', bar: false, html: `<div class="page page--fixed"><div class="page-title"><h2 class="t-lg-sb">문의 상세</h2></div><div class="detail"><div class="card-row"><span class="card-row__full t-base-sb">${esc(q.title)}</span><span class="card-row__meta"><span class="card-row__date t-sm-m">${q.date}</span>${q.status === 'done' ? '<span class="bdg bdg--done t-xs-sb">답변완료</span>' : '<span class="bdg bdg--wait t-xs-sb">접수완료</span>'}</span></div><div class="answer"><p class="answer__h t-sm-sb">플레이비 답변</p>${ans}</div></div></div>${fixedBtn('<button class="btn-cta" type="button" data-back="#inquiry"><span class="t-lg-sb">목록으로</span></button>')}` };
    },
    inquiryNew() {
      return { tab: 'my', bar: false, write: true, html: `<div class="page page--fixed"><div class="page-title"><h2 class="t-lg-sb">1:1 문의</h2><p class="t-sm-m">문의 내용을 남겨주시면 5영업일 이내에 답변드려요.<br>답변은 1:1 문의 내역에서 확인할 수 있어요.</p></div><div class="form"><label class="form__label t-sm-sb" for="qText">문의 내용</label><div class="field"><textarea id="qText" maxlength="1000" placeholder="문의 내용을 작성해주세요"></textarea><p class="field__count t-sm-m" id="qCount">0/1000</p></div><div class="privacy t-sm-m"><p>주민등록번호, 비밀번호 등 불필요한 개인정보는 입력하지 말아 주세요.</p><p>문의 처리를 위해 계정 정보와 문의 내용을 수집해요.</p><a class="t-sm-sb" href="#terms/privacy" id="qMore">자세히 보기</a></div></div></div>${fixedBtn('<button class="btn-cta btn-cta--sub" type="button" id="qCancel"><span class="t-lg-sb">취소하기</span></button><button class="btn-cta" type="button" id="qSubmit" disabled><span class="t-lg-sb">문의 접수하기</span></button>')}` };
    },
    inquiryDone() {
      return { tab: 'my', bar: false, html: `<div class="page page--fixed"><div class="complete"><img src="assets/ic/check-circle.svg" alt=""><h2>문의가 접수됐어요</h2><p class="t-base-m">답변은 1:1 문의 내역에서 확인할 수 있어요.</p></div></div>${fixedBtn('<button class="btn-cta" type="button" data-replace="#inquiry"><span class="t-lg-sb">네, 확인했어요</span></button>')}` };
    },
    terms(which) {
      const svc = which !== 'privacy';
      const body = svc
        ? '<p><b>제1조 (목적)</b><br>이 약관은 플레이비가 제공하는 제반 서비스의 이용과 관련하여 회사와 회원 간의 권리, 의무 및 책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.</p><p><b>제2조 (용어의 정의)</b></p><ol><li>"서비스"라 함은 회사가 운영하는 웹사이트 및 모바일 애플리케이션 등을 통해 제공하는 모든 온라인 서비스를 의미합니다.</li><li>"회원"이라 함은 본 약관에 동의하고 회원가입을 완료하여 회사가 제공하는 서비스를 이용하는 자를 말합니다.</li></ol><p><b>제3조 (약관의 게시와 개정)</b></p><ol><li>회사는 이 약관의 내용을 회원이 쉽게 알 수 있도록 서비스 초기 화면 또는 연결 화면에 게시합니다.</li><li>회사는 「약관의 규제에 관한 법률」, 「정보통신망 이용촉진 및 정보보호 등에 관한 법률」 등 관련 법령을 위배하지 않는 범위에서 이 약관을 개정할 수 있습니다.</li></ol>'
        : '<p><b>제1조 (목적)</b><br>이 방침은 플레이비가 제공하는 서비스 이용 과정에서 수집하는 개인정보의 항목, 이용 목적, 보관 기간을 안내함을 목적으로 합니다.</p><p><b>제2조 (수집하는 개인정보)</b></p><ol><li>회원 식별을 위한 토스 계정 식별값</li><li>문의 처리를 위한 계정 정보와 문의 내용</li></ol><p><b>제3조 (보관 및 파기)</b></p><ol><li>회사는 회원 탈퇴 시 관련 법령에 따라 보관이 필요한 정보를 제외하고 개인정보를 지체 없이 파기합니다.</li><li>문의 내용은 처리 완료 후 3년간 보관 후 파기합니다.</li></ol>';
      return { tab: 'my', bar: false, html: `<div class="page page--fixed"><div class="seg" role="tablist"><a class="seg__i t-lg-sb${svc ? '' : ' is-on'}" href="#terms/privacy" data-replace="#terms/privacy" role="tab" aria-selected="${!svc}">개인정보 처리방침</a><a class="seg__i t-lg-sb${svc ? ' is-on' : ''}" href="#terms" data-replace="#terms" role="tab" aria-selected="${svc}">서비스 이용약관</a></div><div class="page-title page-title--16"><h2 class="t-xl-sb">${svc ? '서비스 이용약관' : '개인정보 처리방침'}</h2></div><div class="terms">${body}</div></div>${fixedBtn('<button class="btn-cta" type="button" data-back="#my"><span class="t-lg-sb">돌아가기</span></button>')}` };
    },
    withdraw(step) {
      const head = '<div class="toss-head"><button class="toss-head__back" type="button" data-back="#my" aria-label="뒤로 가기"><img src="assets/ic/arrow-left.svg" alt=""></button><img class="toss-head__logo" src="assets/logo-lite.png" alt="PlayB Lite"></div>';
      if (step === 'done') return { tab: null, bar: false, bare: true, html: `<div class="wd">${head}<div class="wd__done"><img src="assets/ic/check-circle.svg" alt=""><h2>탈퇴가 완료됐어요</h2><p class="t-sm-m">그동안 플레이비 라이트를 이용해 주셔서 감사합니다</p></div><div class="wd__btns"><button class="btn-cta" type="button" id="wdOk"><span class="t-lg-sb">확인</span></button></div></div>` };
      return { tab: null, bar: false, bare: true, html: `<div class="wd">${head}<div class="wd__body"><h2 class="wd__title">탈퇴하기 전에<br>꼭 확인해 주세요</h2><ul class="wd__box t-sm-m"><li>모든 미션 진행 내역이 삭제돼요</li><li>탈퇴 후 7일 동안 다시 가입할 수 없어요</li></ul><p class="wd__note t-sm-m">플레이비 라이트에서만 탈퇴돼요.<br>토스 계정과 각 게임의 진행 기록은 그대로 유지돼요.</p></div><div class="wd__foot"><button class="wd__check t-base-m" type="button" id="wdCheck" role="checkbox" aria-checked="false"><img src="assets/ic/check-off.svg" alt="">안내 내용을 모두 확인했어요</button><div class="wd__btns"><button class="btn-cta btn-cta--white" type="button" data-back="#my"><span class="t-lg-sb">계속 이용하기</span></button><button class="btn-cta btn-cta--danger" type="button" id="wdGo" aria-disabled="true"><span class="t-lg-sb">탈퇴하기</span></button></div></div></div>` };
    },
    bridge() {
      const ms = (t) => `<li class="bm__item"><img src="assets/ic/coin-toss.svg" alt=""><span class="bm__t t-base-m ellipsis">${t}</span><span class="bm__bdg t-sm-sb">NP</span></li>`;
      const shot = (n) => `<li><img src="assets/shot${n}.webp" alt="게임 스크린샷 ${n}" loading="lazy"></li>`;
      return { tab: null, bar: false, bare: true, html: `<div class="bridge">
        <div class="toss-head"><button class="toss-head__back" type="button" data-back="#home" aria-label="뒤로 가기"><img src="assets/ic/arrow-left.svg" alt=""></button><h1 class="toss-head__title ellipsis">한입컷 (게임이름출력)</h1></div>
          <div class="bridge__top">
          <div class="bg-card"><div class="bg-card__thumb"><img src="assets/game-thumb.webp" alt=""></div><div class="bg-card__txt"><div><p class="bg-card__title ellipsis">게임타이틀 최대 한 줄까지</p><p class="bg-card__desc t-sm-m">게임소개글 공백포함 12자</p></div><span class="bg-card__chip t-xs-sb">캐주얼</span></div></div></div>
        <div class="tipcard"><div class="tipcard__h"><span class="thumb__mari"><span><img src="assets/mari.webp" alt=""></span></span><p class="t-base-m">마리의 꿀팁</p></div><p class="tipcard__p t-sm-m">게임에만 집중하세요!<br>여러 번 이어서 플레이해도 미션은 한 번에 완료돼요.<br>별도 설치 없이 바로 시작할 수 있고,<br>앱에서 플레이하면 클로버를 2배로 받을 수 있어요!</p></div>
        <section class="bsec"><h2 class="bsec__h t-lg-sb">매일 참여 가능한 미션</h2><ul class="bm">${['1판', '5판', '20판', '50판', '100판'].map((n) => ms(n + ' 플레이하기')).join('')}</ul></section>
        <section class="bsec"><h2 class="bsec__h t-lg-sb">스크린샷</h2><ul class="shots">${shot(1)}${shot(2)}${shot(3)}</ul></section></div>${fixedBtn('<button class="btn-cta" type="button" id="playApp"><span class="t-lg-sb">앱으로 플레이하면 보상이 2배!</span></button><button class="btn-cta btn-cta--line" type="button" id="playBtn"><span class="t-lg-sb">웹으로 플레이하기</span></button><button class="btn-cta btn-cta--sub" type="button" data-back="#home"><span class="t-lg-sb">돌아가기</span></button>', 'col')}` };
    },
  };

  /* ---------- 라우터 ---------- */
  const panels = { home: $('#panel-home'), game: $('#panel-game'), my: $('#panel-my') };
  const tabbar = $('.tabbar'), tabs = document.querySelectorAll('.tab');
  const pos = {}; let current = null; const header = $('.header');
  function parse(h) {
    const p = h.replace(/^#/, '').split('/');
    if (p[0] === 'notice') return p[1] ? ['noticeView', p[1]] : ['notice'];
    if (p[0] === 'inquiry') return p[1] === 'new' ? ['inquiryNew'] : p[1] === 'done' ? ['inquiryDone'] : p[1] ? ['inquiryView', p[1]] : ['inquiry'];
    if (p[0] === 'game' && p[1]) return ['bridge', p[1]];
    if (p[0] === 'terms') return ['terms', p[1]];
    if (p[0] === 'withdraw') return ['withdraw', p[1]];
    if (p[0] === 'game' || p[0] === 'my') return [p[0]];
    return ['home'];
  }
  function setTab(name) { tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); }); }
  let leaving = false; // 작성 화면 나가기 확정 후 popstate 가드 1회 건너뛰기
  function route() {
    const [view, arg] = parse(location.hash);
    const key = location.hash || '#home';
    if (current) pos[current] = window.scrollY;
    if (panels[view]) {
      if (view === 'my') renderMy();
      Object.entries(panels).forEach(([k, el]) => { el.hidden = k !== view; });
      sub.hidden = true; sub.innerHTML = ''; tabbar.hidden = false; setTab(view);
      if (view === 'game') { const d = $('.tab__dot'); if (d) d.remove(); ls.set('playb.gameVisited', 1); }
      window.scrollTo(0, 0);
      header.hidden = false;
    } else {
      const v = VIEWS[view](arg);
      Object.values(panels).forEach((el) => { el.hidden = true; });
      sub.innerHTML = v.html; sub.hidden = false; tabbar.hidden = !v.bar; setTab(v.tab);
      header.hidden = !!v.bare;
      if (v.write) bindWrite();
      if (view === 'withdraw') bindWithdraw();
      window.scrollTo(0, 0);
    }
    current = key; leaving = false;
    window.dispatchEvent(new Event('pb:route'));
  }
  function go(hash, replace) {
    if (hash === (location.hash || '#home')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (replace) history.replaceState({ d: depth }, '', hash === '#home' ? location.pathname : hash);
    else { depth++; history.pushState({ d: depth }, '', hash === '#home' ? location.pathname : hash); }
    route();
  }
  let depth = (history.state && history.state.d) || 0;
  window.addEventListener('popstate', (e) => { depth = (e.state && e.state.d) || 0; if (writeGuard()) return; route(); });
  function back(fallback) { if (depth > 0) history.back(); else go(fallback || '#home', true); }

  /* 링크·버튼 공통 처리 */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const b = e.target.closest('[data-go],[data-back],[data-replace]');
    if (b) { e.preventDefault(); if (b.dataset.go) go(b.dataset.go); else if (b.dataset.back) back(b.dataset.back); else go(b.dataset.replace, true); return; }
    if (a && !a.closest('.tabbar')) { e.preventDefault(); const h = a.getAttribute('href'); go(h); return; }
    const t = e.target.closest('.tab');
    if (t) { e.preventDefault(); go('#' + t.dataset.tab); }
  });
  /* 새로고침/다시 시도 → 성공으로 처리 */
  document.addEventListener('click', (e) => { const r = e.target.closest('[data-retry]'); if (!r) return; setSim(r.dataset.retry, false); route(); });
  /* 이용 불가 공지 · 접근 불가 문의 (테스트 상태) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a.card-row'); if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith('#notice/') && sim('noticeGone')) { e.stopImmediatePropagation(); e.preventDefault(); PB.toast('이용할 수 없는 공지예요.', { icon: false, close: false }); }
    if (h.startsWith('#inquiry/') && sim('inquiryGone')) { e.stopImmediatePropagation(); e.preventDefault(); PB.toast('삭제되었거나 볼 수 없는 문의예요.', { icon: false, close: false }); }
  }, true);
  /* 마이 > 앱 버전 5번 탭 → 테스트 상태 */
  let verTaps = 0, verTimer = null;
  document.addEventListener('click', (e) => { if (!e.target.closest('#appVer')) return; verTaps++; clearTimeout(verTimer); verTimer = setTimeout(() => { verTaps = 0; }, 1200); if (verTaps >= 5) { verTaps = 0; openSim(); } });
  const SIMS = [['myEmpty', '마이 · 플레이한 게임 없음'], ['myError', '마이 · 게임 불러오기 실패'], ['noticeEmpty', '공지사항 · 목록 없음'], ['noticeError', '공지사항 · 목록 조회 실패'], ['noticeMore', '공지사항 · 추가 조회 실패'], ['noticeViewError', '공지사항 · 상세 조회 실패'], ['noticeGone', '공지사항 · 이용 불가 공지'], ['inquiryEmpty', '1:1 문의 · 목록 없음'], ['inquiryError', '1:1 문의 · 목록 조회 실패'], ['inquiryViewError', '1:1 문의 · 상세 조회 실패'], ['inquiryGone', '1:1 문의 · 접근 불가 문의'], ['inquirySubmitError', '1:1 문의 · 접수 실패']];
  function openSim() {
    const d = document.createElement('div'); d.className = 'dimmed';
    const rowsHtml = () => SIMS.map(([k, l]) => `<li><button class="sim__row t-base-m" type="button" data-sim="${k}" role="checkbox" aria-checked="${sim(k)}"><img src="assets/ic/check-${sim(k) ? 'on' : 'off'}.svg" alt="">${l}</button></li>`).join('');
    d.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="simT"><p class="dialog__title t-xl-sb" id="simT">테스트 상태</p><ul class="sim">${rowsHtml()}</ul><div class="dialog__btns"><button class="btn-cta btn-cta--sub" type="button" data-k="reset"><span class="t-lg-sb">기록 초기화</span></button><button class="btn-cta" type="button" data-k="close"><span class="t-lg-sb">닫기</span></button></div></div>`;
    d.addEventListener('click', (e) => {
      const r = e.target.closest('[data-sim]'); if (r) { setSim(r.dataset.sim, !sim(r.dataset.sim)); d.querySelector('.sim').innerHTML = rowsHtml(); return; }
      const k = e.target.closest('[data-k]');
      if (k && k.dataset.k === 'reset') { try { Object.keys(localStorage).filter((x) => x.startsWith('playb.')).forEach((x) => localStorage.removeItem(x)); } catch (er) { /* noop */ } location.replace(location.pathname); return; }
      if (k || e.target === d) { d.remove(); route(); }
    });
    document.body.appendChild(d);
  }
  /* 회원탈퇴 */
  function bindWithdraw() {
    const chk = $('#wdCheck'), goBtn = $('#wdGo'), ok = $('#wdOk');
    if (ok) { ok.addEventListener('click', () => { try { Object.keys(localStorage).filter((x) => x.startsWith('playb.')).forEach((x) => localStorage.removeItem(x)); } catch (er) { /* noop */ } location.replace(location.pathname); }); return; }
    chk.addEventListener('click', () => { const on = chk.getAttribute('aria-checked') !== 'true'; chk.setAttribute('aria-checked', String(on)); chk.querySelector('img').src = `assets/ic/check-${on ? 'on' : 'off'}.svg`; goBtn.setAttribute('aria-disabled', String(!on)); });
    goBtn.addEventListener('click', () => {
      if (goBtn.getAttribute('aria-disabled') === 'true') return;
      const d = document.createElement('div'); d.className = 'dimmed dimmed--center';
      d.innerHTML = '<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="wdT"><p class="dialog__title t-xl-sb" id="wdT">정말 탈퇴하시나요?</p><p class="dialog__sub t-base-m">미션 진행 내역이 삭제되며<br>7일 동안 다시 가입할 수 없어요</p><div class="dialog__btns"><button class="btn-cta btn-cta--sub" type="button" data-k="no"><span class="t-lg-sb">취소</span></button><button class="btn-cta btn-cta--danger" type="button" data-k="yes"><span class="t-lg-sb">탈퇴하기</span></button></div></div>';
      d.addEventListener('click', (e) => { const k = e.target.closest('[data-k]'); if (!k && e.target !== d) return; d.remove(); if (k && k.dataset.k === 'yes') go('#withdraw/done', true); });
      document.body.appendChild(d);
    });
  }
  /* 헤더 뒤로 가기 */
  $('.header__back').addEventListener('click', () => { const [v] = parse(location.hash); if (v === 'home' || v === 'game' || v === 'my') return; if (v === 'inquiryNew' && hasDraft()) { confirmLeave(() => back('#inquiry')); return; } back(v.startsWith('inquiry') ? '#inquiry' : v.startsWith('notice') ? '#notice' : '#home'); });

  /* ---------- 1:1 문의 작성 ---------- */
  const hasDraft = () => { const t = $('#qText'); return !!(t && t.value.trim()); };
  function writeGuard() {
    // 작성 중에 브라우저 뒤로 가기를 누르면 확인 다이얼로그
    if (leaving || !$('#qText') || !hasDraft()) return false;
    history.pushState({ d: ++depth }, '', '#inquiry/new');
    confirmLeave(() => history.go(-2));
    return true;
  }
  function confirmLeave(onLeave) {
    if (document.querySelector('.dimmed--leave')) return; // 중복 노출 방지
    const d = document.createElement('div'); d.className = 'dimmed dimmed--center dimmed--leave';
    d.innerHTML = '<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="lvT"><p class="dialog__title t-xl-sb" id="lvT">작성 중인 내용을 삭제할까요?</p><p class="dialog__sub t-base-m">지금 나가면 작성한 문의 내용이 사라져요.</p><div class="dialog__btns"><button class="btn-cta btn-cta--sub" type="button" data-k="stay"><span class="t-lg-sb">계속 작성</span></button><button class="btn-cta" type="button" data-k="leave"><span class="t-lg-sb">삭제하고 나가기</span></button></div></div>';
    d.addEventListener('click', (e) => { const k = e.target.closest('[data-k]'); if (!k && e.target !== d) return; d.remove(); if (k && k.dataset.k === 'leave') { leaving = true; onLeave(); } });
    document.body.appendChild(d);
  }
  function bindWrite() {
    const ta = $('#qText'), cnt = $('#qCount'), submit = $('#qSubmit');
    ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length}/1000`; submit.disabled = !ta.value.trim(); ta.closest('.field').classList.toggle('is-filled', !!ta.value); });
    $('#qCancel').addEventListener('click', () => { if (hasDraft()) confirmLeave(() => back('#inquiry')); else back('#inquiry'); });
    submit.addEventListener('click', () => {
      if (sim('inquirySubmitError')) { PB.toast('문의를 접수하지 못했어요. 다시 시도해 주세요.', { icon: false, close: false }); return; }
      const list = inquiries(); const id = Math.max(0, ...list.map((q) => q.id)) + 1;
      list.unshift({ id, title: ta.value.trim(), date: today(), status: 'wait' }); ls.set(IKEY, list);
      ta.value = ''; go('#inquiry/done', true);
    });
  }

  /* ---------- 게임 플레이 (헤더 변경 + 닫기) ---------- */
  const play = document.createElement('div'); play.className = 'play'; play.hidden = true; play.setAttribute('role', 'dialog'); play.setAttribute('aria-label', '게임 플레이');
  play.innerHTML = '<div class="play__head"><div class="header__title"><img class="header__logo" src="assets/logo.png" alt=""><span class="header__name">플레이비</span></div><button class="play__close" type="button" aria-label="게임 닫기"><img src="assets/ic/x-white.svg" alt=""></button></div><div class="play__view t-sm-m">Game View</div>';
  document.body.appendChild(play);
  const mrew = document.createElement('div'); mrew.className = 'dimmed'; mrew.hidden = true;
  mrew.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="mrT"><p class="dialog__title t-xl-sb" id="mrT">미션 보상을 받았어요</p><div class="dialog__inner"><div class="bubble"><p class="t-base-m">10원, 10 클로버가 지급되었어요!</p><img src="assets/ic/tail-down-white.svg" alt=""></div><span class="mari80"><span><img src="assets/mari.webp" alt=""></span></span></div><button class="btn-cta" type="button" id="mrOk"><span class="t-lg-sb">확인했어요</span></button></div>';
  document.body.appendChild(mrew);
  /* 앱으로 플레이: 실제로는 플레이비 앱 딥링크로 이동 (프로토타입에서는 안내 토스트) */
  document.addEventListener('click', (e) => { if (e.target.closest('#playApp')) PB.toast('플레이비 앱으로 이동해요 (프로토타입)', { icon: false }); });
  document.addEventListener('click', (e) => { if (e.target.closest('#playBtn')) { play.hidden = false; document.documentElement.style.overflow = 'hidden'; } });
  play.querySelector('.play__close').addEventListener('click', () => { play.hidden = true; document.documentElement.style.overflow = ''; mrew.hidden = false; });
  $('#mrOk', mrew).addEventListener('click', () => {
    mrew.hidden = true;
    if (window.PB) { const S = PB.load(); if (!S.complete) { S.clovers = Math.min(PB.cap(S), S.clovers + 10); S.notice = null; PB.save(S); } if (window.PBHome) PBHome.reload(); }
  });

  /* 홈 미션 '방문하기' → 게임 탭 */
  window.PBTabs = { go };
  /* ---------- 홈 화면에 추가 안내 ----------
     브라우저에서 열었을 때만 홈 탭에 표시. 설치(홈 화면 실행) 후에는 주소창 없이 앱처럼 열려요. */
  (function install() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    document.documentElement.classList.toggle('is-standalone', standalone);
    if (standalone || window.top !== window || ls.get('playb.installDismissed')) return;
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferred = null;
    const el = document.createElement('div'); el.className = 'install'; el.hidden = true;
    const render = () => {
      el.innerHTML = `<div class="install__card" role="dialog" aria-label="홈 화면에 추가"><img src="icons/icon-192.png" alt=""><p class="install__txt t-sm-m"><b>앱처럼 사용하기</b><span>${deferred ? '홈 화면에 추가하면 주소창 없이 열려요' : ios ? '공유 버튼 → ‘홈 화면에 추가’를 눌러 주세요' : '브라우저 메뉴 → ‘홈 화면에 추가’를 눌러 주세요'}</span></p>${deferred ? '<button class="install__btn t-sm-sb" type="button" data-k="add">추가</button>' : ''}<button class="install__x" type="button" data-k="x" aria-label="닫기"><img src="assets/ic/x-white.svg" alt=""></button></div>`;
    };
    const sync = () => { el.hidden = !(location.hash === '' || location.hash === '#home' || location.hash === '#reward'); };
    el.addEventListener('click', async (e) => {
      const k = e.target.closest('[data-k]'); if (!k) return;
      if (k.dataset.k === 'add' && deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; if (r && r.outcome === 'accepted') { el.remove(); return; } render(); return; }
      ls.set('playb.installDismissed', 1); el.remove();
    });
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; render(); });
    window.addEventListener('appinstalled', () => el.remove());
    window.addEventListener('pb:route', sync);
    render(); document.body.appendChild(el); setTimeout(sync, 1200);
  })();
  try { if (localStorage.getItem('playb.gameVisited')) { const d = $('.tab__dot'); if (d) d.remove(); } } catch (e) { /* noop */ }
  route();
})();
