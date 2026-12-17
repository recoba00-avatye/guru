/* Figma 시안 문구 그대로의 목업 데이터 — 실제 연동 시 API 응답으로 교체 */
window.DATA = {
  /* 채널사(제휴 앱) 표기 — 특정 채널명을 쓰지 않고 공통으로 「채널」 */
  channel: '채널',
  unit: 'P',
  missions: [
    { id: 'tube', pose: 'tube', title: '튜브 고르기', cta: '튜브 고르고', desc: '미션완료 시 티켓 1장 지급', icon: 'mi-tube' },
    { id: 'net', pose: 'net', title: '뜰채 낚시', cta: '뜰채 낚시하고', desc: '미션완료 시 티켓 1장 지급', icon: 'mi-net' },
    { id: 'trap', pose: 'trap', title: '통발 낚시', cta: '통발 낚시하고', desc: '미션완료 시 티켓 1장 지급', icon: 'mi-trap' },
    { id: 'repair', pose: 'repair', title: '통발 수리', cta: '통발 수리하고', desc: '미션완료 시 티켓 1장 지급', icon: 'mi-repair' },
    { id: 'fortune', pose: 'fortune', title: '운세보기', cta: '운세 보고', desc: '미션완료 시 티켓 1장 지급', icon: 'mi-fortune' }
  ],
  /* 혜택 상단 콘텐츠 슬라이더 — 미션 순서와 동일(최대 5개 운영) */
  contents: [
    { id: 'tube', title: '튜브 고르기', desc: '미션완료 시 티켓 1장!', img: 'assets/img/ct-tube.jpg' },
    { id: 'net', title: '뜰채 낚시', desc: '미션완료 시 티켓 1장!', img: 'assets/img/ct-net.jpg' },
    { id: 'trap', title: '통발 낚시', desc: '미션완료 시 티켓 1장!', img: 'assets/img/ct-trap.jpg' },
    { id: 'repair', title: '통발 수리', desc: '미션완료 시 티켓 1장!', img: 'assets/img/ct-repair.jpg' },
    { id: 'fortune', title: '운세보기', desc: '미션완료 시 티켓 1장!', img: 'assets/img/ct-fortune.jpg' }
  ],
  /* 회원가입 브릿지(첫 진입 소개) */
  bridge: { maxDaily: 1000, topPrize: 40000 },
  newGames: [
    { title: '사신키우기', genre: 'MMORPG', img: 'assets/img/app-0.jpg' },
    { title: '디스컨트리', genre: '퍼즐', img: 'assets/img/app-1.jpg' },
    { title: '블러드나이츠', genre: '방치형 디펜스', img: 'assets/img/app-2.jpg' },
    { title: '사신키우기', genre: 'MMORPG', img: 'assets/img/app-3.jpg' }
  ],
  games: [
    { title: '프렌즈팝콘', img: 'assets/img/thumb-2.jpg' },
    { title: '펭귄 대모험:꽁꽁 방어전', img: 'assets/img/thumb-3.jpg' },
    { title: '냥코 대전쟁:전쟁의서막', img: 'assets/img/thumb-4.jpg' },
    { title: '좋은 피자, 위대한 피자: 힐링 피자가게', img: 'assets/img/thumb-5.jpg' },
    { title: '탕탕에이스', img: 'assets/img/thumb-6.jpg' }
  ],
  attendance: { done: 1, reward: [10, 10, 20, 20, 30, 30, 100] },
  roulettes: [
    { id: '5', name: '5룰렛', cost: 5 },
    { id: '10', name: '10룰렛', cost: 10 },
    { id: '50', name: '50룰렛', cost: 50 },
    { id: 'lucky', name: '럭키룰렛', cost: 30 }
  ],
  /* 12시 방향부터 시계 방향 (Figma 휠 순서) */
  segments: [40000, 30, 30, 30, 500, 500, 500, 500],
  rewards: [
    { id: 'r1', date: '12.15 (화)', time: '14:32', title: '10룰렛 당첨', amount: 500, status: '처리 중', no: 'RL-20261215-000482', game: '10룰렛 (티켓 10장 사용)' },
    { id: 'r2', date: '12.15 (화)', time: '11:05', title: '5룰렛 당첨', amount: 50, status: '지급 완료', no: 'RL-20261215-000311', game: '5룰렛 (티켓 5장 사용)' },
    { id: 'r3', date: '12.14 (월)', time: '21:47', title: '럭키룰렛 당첨', amount: 2000, status: '지급 완료', no: 'RL-20261214-000932', game: '럭키룰렛 (티켓 30장 사용)' },
    { id: 'r4', date: '12.14 (월)', time: '09:12', title: '10룰렛 당첨', amount: 100, status: '지급 실패', no: 'RL-20261214-000117', game: '10룰렛 (티켓 10장 사용)' },
    { id: 'r5', date: '12.10 (목)', time: '18:30', title: '5룰렛 당첨', amount: 30, status: '지급 완료', no: 'RL-20261210-000044', game: '5룰렛 (티켓 5장 사용)' }
  ],
  tickets: [
    { date: '12.15 (화)', time: '15:02 · 광고 보고 받음', title: '뜰채 낚시 미션', amount: 3, type: 'plus', icon: 'hist-t0' },
    { date: '12.15 (화)', time: '14:32', title: '10룰렛 참여', amount: -10, type: 'minus', icon: 'hist-t1' },
    { date: '12.14 (월)', time: '08:40', title: '출석체크 7일차', amount: 1, type: 'plus', icon: 'hist-t2' },
    { date: '12.01 (화)', time: '2024.12.01에 받은 티켓', title: '기간 만료', amount: -2, type: 'expired', icon: 'hist-t3' }
  ],
  inquiries: [
    { id: 'q1', status: '답변 대기', tone: 'warning', title: '광고를 끝까지 봤는데 티켓이 안 들어왔어요', cat: '티켓 지급', date: '2026.12.15', body: '뜰채 낚시 미션에서 광고를 끝까지 봤는데 티켓이 들어오지 않았어요. 확인 부탁드려요.' },
    { id: 'q2', status: '답변 완료', tone: 'brand', title: '룰렛 당첨 포인트가 들어오지 않았어요', cat: '리워드 지급', date: '2026.12.14', time: '09:30',
      body: '10룰렛에서 100P 당첨됐는데 지급 실패로 떠요. 언제 다시 들어오나요?', related: '12.14 10룰렛 당첨 +100P', no: 'RL-20261214-000117',
      answer: '불편을 드려 죄송해요. 채널사 포인트 서버 점검으로 지급이 실패했어요. 오늘 16시에 100P를 다시 지급했고, 리워드 내역에서 지급 완료로 확인할 수 있어요.', answeredAt: '2026.12.14 16:20' },
    { id: 'q3', status: '답변 완료', tone: 'brand', title: '티켓이 언제 사라지는지 궁금해요', cat: '티켓', date: '2026.11.30', body: '받은 티켓은 언제까지 쓸 수 있나요?',
      answer: '티켓은 받은 날부터 2년 동안 보관돼요. 사라지기 30일 전부터 마이 탭과 티켓 내역에서 미리 알려드려요.', answeredAt: '2026.11.30 18:02' }
  ],
  notices: [
    { id: 'n1', title: '룰렛 확률표 변경 안내 (12/20 적용)', date: '2026.12.15', pinned: true, isNew: true },
    { id: 'n2', title: '12월 연속 출석체크 이벤트 안내', date: '2026.12.10', isNew: true },
    { id: 'n3', title: '서비스 점검 안내 (12/20 02:00~06:00)', date: '2026.12.08' },
    { id: 'n4', title: '티켓 보관 기간 정책 안내', date: '2026.12.01' },
    { id: 'n5', title: '개인정보 처리방침 개정 안내', date: '2026.11.20' },
    { id: 'n6', title: '광고 참여 보상 기준 변경 안내', date: '2026.11.02' }
  ],
  faq: [
    { cat: '티켓', q: '티켓은 언제 사라지나요?', a: '티켓은 받은 날부터 최대 2년 동안 보관돼요. 먼저 받은 티켓부터 사용되고, 사라지기 30일 전부터 마이 탭과 티켓 내역에서 미리 알려드려요.' },
    { cat: '광고', q: '광고를 끝까지 봤는데 티켓을 못 받았어요', a: '광고 차단 앱이나 VPN이 켜져 있으면 보상이 지급되지 않을 수 있어요. 계속 문제가 있으면 1:1 문의로 알려주세요.' },
    { cat: '리워드', q: '룰렛 당첨 포인트는 언제 들어오나요?', a: '당첨 즉시 채널 포인트로 지급돼요. 채널사 사정으로 늦어지면 리워드 내역에 처리 중으로 표시되고, 보통 10분 안에 들어와요.' },
    { cat: '룰렛', q: '룰렛마다 필요한 티켓 수가 왜 달라요?', a: '룰렛마다 당첨 범위가 달라요. 티켓을 많이 쓰는 룰렛일수록 큰 리워드가 나올 확률이 높아요.' },
    { cat: '광고', q: '광고가 나오지 않아요', a: '볼 수 있는 광고가 없을 때는 기본 티켓 1장을 바로 받을 수 있어요.' },
    { cat: '룰렛', q: '당첨 확률은 어디서 볼 수 있나요?', a: '공지사항의 「룰렛 확률표 변경 안내」에서 룰렛별 확률을 확인할 수 있어요.' }
  ],
  my: [
    { title: '내역', items: [
      { label: '리워드 내역', icon: 'my-receipt', href: '#/my/rewards', badge: '처리 중 1' },
      { label: '티켓 내역', icon: 'my-ticket', href: '#/my/tickets' }
    ]},
    { title: '고객지원', items: [
      { label: '1:1 문의하기', icon: 'my-chattext', href: '#/my/inquiry/new' },
      { label: '내 문의 내역', icon: 'my-chat', href: '#/my/inquiries', badge: '처리 중 1' },
      { label: '공지사항', icon: 'my-megaphone', href: '#/my/notices' },
      { label: '자주 묻는 질문', icon: 'my-question', href: '#/my/faq' },
      { label: '서비스 이용 가이드', icon: 'my-book', href: '#/my/guide' }
    ]},
    { title: '정보', items: [
      { label: '이용약관', icon: 'my-file', href: '#/my/terms' },
      { label: '개인정보 처리방침', icon: 'my-shield', href: '#/my/privacy' },
      { label: '광고 보상 유의사항', icon: 'my-file', href: '#/my/ad-policy' },
      { label: '버전 정보', icon: 'my-info', value: '1.0.0' }
    ]}
  ]
};
