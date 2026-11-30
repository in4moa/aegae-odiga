# 애개어디가 v5 점검 기록

- 점검일: 2026-11-30 (Asia/Seoul)
- 범위: 홈 화면 신설 · 하단 4탭 · 스포트라이트(광고 자리) 구조 · ❤️ 찜(localStorage) · 6대 카테고리 빠른 메뉴 · 테마 큐레이션 · 많이 찾는 대표 스팟
- 기준 데이터: `src/data/places.json` 39곳 (v4.1과 동일, 선택 필드만 추가)

## 1. 자동 점검

| 항목 | 명령 | 결과 |
| --- | --- | --- |
| 데이터 구조 검사 | `npm run validate` | 통과 (39곳 · 스포트라이트 후보 3 · 광고 0 · 대표 스팟 6) |
| 웹 빌드 | `npm run build` (validate 포함) | 통과 |
| 기능 스모크(Playwright 390×844) | `python3 scripts/smoke.py` | **전 항목 PASS** |
| 화면 캡처 | `python3 scripts/shots.py` | 16장 저장 · 콘솔 에러 0 · 깨진 이미지 0 |

### 스모크 점검 항목 (모두 PASS)

1. 첫 화면이 **홈** 탭이다
2. 하단 탭이 **4개**(홈·지도·목록·제보)이고 라벨이 잘리지 않으며 화면 밖으로 넘치지 않는다
3. 홈 구성: 스포트라이트 3곳 · 빠른 메뉴 6개 · 찜 0개 안내(스티커 2장) · 테마 큐레이션 3개 · 대표 스팟 4곳
4. 광고 배지(`AD · 추천 스팟`)는 `sponsored` 데이터가 있을 때만 나온다 — 현재 0곳
5. 화면에 **허위 별점(★)·리뷰 수·방문자 수가 없다** (정규식 검사)
6. 찜 0개에서 `찜한 곳만 보기` → "아직 찜한 곳이 없어요" 안내
7. 스포트라이트 카드에서 찜 → 버튼 `aria-pressed=true`, `localStorage['aegae-odiga:likes:v1']` 저장
8. 새로고침 후에도 찜이 남는다(기기 영속화)
9. 홈 카드 → 상세 시트가 **홈 위에** 열리고, 탭은 홈에 그대로 머문다
10. 시트 상단 찜 상태가 목록과 일치하고, 시트에서 켜기/끄기가 된다
11. 빠른 메뉴 → 카테고리 필터가 걸린 목록 탭으로 이동하고, **버튼에 적힌 숫자와 결과 수가 같다**(모드를 바꿔도 — 강아지 모드 체험관 1곳)
12. 큐레이션 카드의 `N곳`과 실제 목록 결과 수가 같고, 지역이 '전국'으로 풀린다
13. 지도 핀·미니 카드 찜이 목록 카드와 동기화된다
14. 핀 → 상세 시트, 아이·반려견 카드 2개
15. 모드를 바꾸면 결과 수·서브 라벨·앱 포인트 컬러가 함께 바뀐다
16. 제보 저장, 가로 스크롤 없음, 콘솔 에러 없음

## 2. 육안 검수 (390×844 · device_scale_factor 2)

| 파일 | 확인한 것 |
| --- | --- |
| `docs/screenshots/home.png` | 웰컴 헤더(날짜·인사·제목) + 스티커 2장, 3단 모드 필, 스포트라이트 카드, 빠른 메뉴 3×2, 하단 4탭 |
| `docs/screenshots/home-sections.png` | 빠른 메뉴 6개(카테고리 색) · 찜 0개 안내(아기 놀람 + 강아지 하트) · 테마 큐레이션 3장 |
| `docs/screenshots/home-popular.png` | 테마 큐레이션 3장 · 많이 찾는 대표 스팟 4곳(1 삼락 · 2 포레스트3002 · 3 프루터리 · 4 서울숲) · 하단 고지 문구 |
| `docs/screenshots/home-like-pop.png` | 스포트라이트 하트를 누른 순간 `dog_heart` 스티커 팝 + 하트 채워짐 |
| `docs/screenshots/home-liked.png` | 내가 찜한 곳 가로 카드(썸네일·카테고리·이름·지역·❤️) |
| `docs/screenshots/home-liked-top.png` | 찜이 쌓인 뒤 홈 첫 화면(하트 유지 확인) |
| `docs/screenshots/list.png` | 목록 카드 오른쪽 ♡/❤️, 찜한 카드는 분홍 테두리, 상단 `찜한 곳만 보기 4` 칩 |
| `docs/screenshots/list-liked.png` | `찜한 곳만 보기` 결과 4곳 + 안내 문구 |
| `docs/screenshots/detail.png` | 상세 시트 커버 위 ❤️(닫기 왼쪽) — 찜한 곳 |
| `docs/screenshots/detail-unliked.png` | 찜하지 않은 곳의 ♡ 상태 |
| `docs/screenshots/map.png` | 지도 + 하단 미니 카드의 ♡ 버튼 |
| `docs/screenshots/home-quick-list.png` | 빠른 메뉴 '공원' → 목록(공원·산책 필터 적용) |
| `docs/screenshots/events.png` | 지역행사 목록 — 행사 이름은 두 줄까지, `11.26 ~ 12.25 진행 중` 배지 |
| `docs/screenshots/event-detail.png` | 행사 상세 — 기간 카드 + ❤️ |
| `docs/screenshots/pin-badge.png` | 고른 핀에 캐릭터 배지 |
| `docs/screenshots/map-filter.png` | 조건 필터를 연 지도 |
| `docs/screenshots/report.png` | 제보 탭(4탭 안에서 그대로 동작) |
| `docs/screenshots/empty.png` | 검색 결과 없음 안내 |

레이아웃 검사 결과: 하단 탭 4개 모두 390px 안(`left 16 ~ right 374`), 라벨 잘림 없음, 가로 넘침 `bad: []`. 콘솔 에러 0 · 깨진 스티커/일러스트 0.

## 3. 구조 — 데이터로 여는 자리(광고·순위)

### 스포트라이트 (광고·입점 자리)

`places.json` 의 **선택 필드**만으로 결정한다.

```json
"featured": true,
"spotlight": { "order": 1, "line": "영화의전당 3,000평이 크리스마스 마을로 · 36개월 미만 무료" },
"sponsored": false
```

- `sponsored: true` → 배지가 **`AD · 추천 스팟`**, 다른 카드보다 먼저 노출
- `featured: true` → 후보. 배지는 사실에 따라 `진행 중 행사` / `곧 시작 · D-11` / `이번 주 추천`
- 광고주가 없는데 광고처럼 보이는 표기는 하지 않는다. 현재 `sponsored` 0곳, 후보 3곳
- 노출 순서: `sponsored` → 진행 중 행사 → 임박 행사 → 추천(`src/lib/spotlight.js`)

### 많이 찾는 대표 스팟 (순위)

```js
rankPopular(places, { likedSet, views })   // src/lib/popular.js
```

- 지금 신호: `signature`(대표 명소, `signatureOrder` 순) +20점, 이 기기에서 찜한 곳 +30점
- **별점·리뷰 수·방문자 수는 만들지 않는다.** 화면 고지: "별점·리뷰 수는 아직 없어요. 공식·관광공사 자료로 확인된 대표 명소를 세우고, 찜한 곳은 위로 올려 두었어요."
- 서버 집계가 생기면 `views`(또는 서버 찜 수)만 넘기면 같은 정렬이 그대로 이어진다 — 카드·문구 수정 없음
- 대표 명소 6곳: 삼락생태공원 · 포레스트3002 · 프루터리포레스트 해운대달맞이점 · 서울숲 · 국립부산과학관 새싹누리관 · 윤스테이 in 기장

## 4. 찜 저장

- 키: `localStorage['aegae-odiga:likes:v1']`, 값: 장소 id 배열(최근 찜이 앞)
- 서버·계정 없음. 앱 삭제·저장소 정리 시 사라진다(기기 안에만 남는다)
- 저장 실패(사생활 보호 모드·용량 초과)해도 앱은 그대로 뜬다(`src/lib/likes.js` 의 try/catch)

## 5. 알려진 한계 (다음 단계 후보)

1. **카테고리 일러스트 재사용** — 같은 카테고리 카드는 같은 그림을 쓴다(지역행사 2장이 특히 비슷). 카드별 사진이 없어서 생기는 한계로, 스포트라이트는 `object-position` 만 달리해 크롭을 나눴다.
2. **스포트라이트 지역 편중** — 지금 후보 3곳이 모두 부산(앱 기본 지역과 동일). 서울·경기용 후보를 데이터에 추가하면 그대로 반영된다.
3. **찜 기기 간 동기화 없음** — 서버 계정이 생기면 `src/lib/likes.js` 한 곳만 바꾸면 된다.
4. **대표 스팟 기준은 사람이 고른 목록** — 실제 이용 데이터가 아니므로 화면에서도 그렇게 밝힌다.

## 6. APK

- 빌드: `npm run build` → `npx cap sync android` → `./gradlew assembleDebug` (Gradle 8.2.1 · JDK 17 · compileSdk 34)
- 버전: `versionName "5.0"` · `versionCode 50` (aapt2 로 확인)
- 산출물: `downloads/aegae-odiga/aegae-odiga-debug-v5-20261130.apk`
- 크기: **7,014,945 바이트 (6.7MB)**
- SHA-256: `0a615a8510b4d507350da05d571996119bd1478a2825977e4ac31a1b88f8d9d2`
- APK 내부 웹 번들 `assets/public/assets/index-ByeE9zvo.js` 에 v5 코드(`home-hero`, `aegae-odiga:likes:v1`, `많이 찾는 대표 스팟`, `AD · 추천 스팟`)가 들어간 것을 확인

> 이전 버전 스크린샷(`pop-tab.png`·`pin-badge.png` 일부 등 v4.1 시절 3탭 화면)이
> `docs/screenshots/` 에 남아 있습니다. v5 기준은 이 문서의 표에 적힌 파일입니다.
> `pin-badge.png` 는 v5에서 다시 촬영했습니다.
