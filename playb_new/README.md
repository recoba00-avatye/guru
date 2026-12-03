# 플레이비 — 행운상자 앱 (playb_new)

토스 미니앱용 정적 웹앱입니다. 폴더째 업로드하면 바로 동작합니다(빌드 없음).

- 진입: `index.html` (홈 · 게임 · 마이 탭, 해시 라우팅)
- 인터스티셜 광고 + 행운상자 연출: `open.html`
- 광고 타입 전환: `index.html?ad=interstitial` / `index.html?ad=rewarded`
- 상태 초기화: `index.html?reset=1`
- 테스트 상태 시트: 마이 > `앱 버전` 5번 탭
- 상단 마리: 실제 시각 기준 06:00~17:59 낮, 18:00~05:59 밤 / 타이머 미션 ON(3초 꾹 누르기)
- 지원 폭: 모바일 ~ 태블릿 세로(콘텐츠 최대 768px, 그 이상은 좌우 여백)
- 배포 시 `sw.js`의 `VERSION`을 올려야 캐시가 갱신됩니다.

## 앱처럼 보기 (PWA)

- GitHub Pages 주소: `https://recoba00-avatye.github.io/guru/playb_new/`
- Android(Chrome): 하단 안내의 `추가` 또는 메뉴 → 홈 화면에 추가
- iPhone(Safari): 공유 버튼 → 홈 화면에 추가
- 홈 화면 아이콘으로 열면 주소창 없이 전체 화면으로 실행되고, 한 번 연 뒤에는 오프라인에서도 열립니다.
