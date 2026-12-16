# 행운룰렛 PWA 마크업

피그마 「룰렛 UI/UX 개편」(Section 2·3·4·5) 기준으로 만든 반응형 PWA 마크업이에요. 빌드 도구 없이 정적 파일만으로 동작해요.

## 실행

```bash
npx serve .            # 또는 python3 -m http.server 8080
```

- 서비스워커는 https 또는 localhost에서만 등록돼요.
- `?env=toss` → 토스 미니앱 모드: 자체 헤더를 숨기고, 하위 페이지는 하단 「돌아가기」로만 이동해요.
- `?nowelcome` → 첫 방문 환영 시트를 건너뛰어요. (상태 초기화: localStorage의 `rp_*` 키 삭제)

## 구조

```
index.html               앱 셸 (헤더 · 뷰 · 탭바 · 레이어 · 토스트 · 꽃가루 캔버스)
css/tokens.css           Design System 토큰 (색 · 간격 8pt · 모서리 · 타이포 M/SB · 모션)
css/app.css              레이아웃 · 컴포넌트 · 인터랙션 · 반응형
js/icons.js              SVG 아이콘 스프라이트 + icon() 헬퍼
js/data.js               목업 데이터 (실제 연동 시 API 응답으로 교체)
js/app.js                해시 라우터 · 화면 · 플로우 · 마이크로 인터랙션
manifest.webmanifest     PWA 매니페스트 (아이콘, 바로가기: 룰렛/출석체크)
sw.js                    HTML 네트워크 우선, 정적 파일 캐시 우선
assets/img, assets/icons 피그마에서 추출한 이미지, 앱 아이콘
```

## 화면 (해시 라우트)

| 탭 | 하위 페이지 (하단 「돌아가기」 CTA, 상단 32px 페이드) |
|---|---|
| `#/home` `#/benefit` `#/roulette` `#/my` | `#/my/rewards(/:id)` `#/my/tickets` `#/my/inquiry/new` `#/my/inquiries(/:id)` `#/my/notices(/:id)` `#/my/faq` `#/my/guide` `#/my/terms` `#/my/privacy` `#/my/ad-policy` |

## 반응형

360 Figma 시안 그대로의 1단 레이아웃을 쓰고, 태블릿에서는 단을 나누지 않고 가로로만 늘어나요. 카드·리스트·탭바·Bottom CTA는 화면 폭을 채우고, 룰렛 휠(280×288)과 팝업(328)은 고정 크기로 가운데에 놓여요.

## Figma 에셋

- `assets/svg/` — 탭·헤더·미션·마이 메뉴·상태 아이콘 등 Figma 노드를 SVG로 그대로 내보낸 파일
- `assets/wheel/` — 룰렛 휠을 레이어별로 분리한 파일 (회전판 disc / 테두리 base / 전구 bulbs / 가운데 center / 핀 pin), 5·10·50·럭키 4색

## 인터랙션

- 미션: 참여하기 → 보상 선택 시트(1장 / 광고 보고 3장) → 광고 재생(진행 링, 중간 이탈 확인) → 티켓 지급 팝업(숫자 롤링) → 헤더 티켓칩으로 「+N」이 날아가며 칩 바운스
- 룰렛: 탭 전환 시 휠 색 교체·스프링 등장, 4.6초 감속 회전(살짝 뒤로 감았다 출발), 칸 넘어갈 때 포인터 흔들림, 회전 중 테두리 조명 빨라짐, 당첨 팝업 + 꽃가루(최고 상금은 2연발), 티켓 부족 시트
- 출석: 광고 후 도장 찍힘, 게이지 채움, 탭바 빨간 점 사라짐
- 공통: 화면 첫 진입 스켈레톤(450ms), 목록 순차 등장, 하위 페이지 좌우 슬라이드, 버튼 눌림·리플, 바텀시트 끌어서 닫기, 아코디언 높이 애니메이션, 필터칩, 폼 오류 흔들림·글자 수, 작성 중 이탈 확인, 오프라인 배너, 진동(지원 기기), 홈 화면 추가 카드
- `prefers-reduced-motion`이면 모든 모션 최소화

## 연동 시 바꿀 곳

- `js/data.js` 목업 → API
- `playAd()` → 실제 광고 SDK의 보상형 광고 콜백
- `pickSegment()` 확률 → 서버에서 당첨 결과를 받아 해당 칸으로 회전 (클라이언트 확률은 데모용)
- `actions.exit` → 채널사 앱 브리지(웹뷰 닫기)
- 재화명·단위 → `js/data.js`의 `channel`(하나머니) · `unit`(P)
