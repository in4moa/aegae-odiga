# v4.1 점검 기록 — 지도 황사 필터 제거 · 캐릭터 스티커 · 눌림 팝

점검일: 2026-11-30 (Asia/Seoul)

## 0. 이번에 고친 것 (요청 → 처리)

| 요청 | 처리 |
| --- | --- |
| "색깔이 무슨 황사 낀 것 같다" | 지도 타일에 걸려 있던 `saturate(0.26) sepia(0.46) brightness(1.08) contrast(0.88)` 필터를 **완전히 제거**. 타일은 OpenStreetMap 순정 색감 + `brightness(1.04) saturate(1.04)`만 남겼다. 아이보리 바탕(#FFFDF9)도 맑은 화이트(#FBFCFE)·쿨 라인(#E3EAF2)으로 교체했다. |
| "눌렀을 때 애기랑 강아지가 톡 튀어오르면 좋겠다" | 핀·모드 탭·지역 칩·카테고리 칩을 누르면 그 자리에서 캐릭터가 **0.45초 팝**(`@keyframes popEmoji`)으로 튀어오르고, 선택된 핀에는 캐릭터 **배지**가 붙는다(펄스 대신). |
| "이모티콘 그대로 쓰면 문제 있지 않나" | OS 유니코드 이모지(👶 🐶)를 **앱에서 직접 그린 자체 캐릭터**로 교체. |
| "제작 이모티콘은 내가 줄게" | 세용님 스티커 시트(`attachments/2026-11-30/…jpg`)에서 8개를 투명 PNG로 분리해 `src/assets/stickers/`에 넣고 전부 연결. |

## 1. 스티커 분리 (원본 크로마키)

- 원본: 1254×1254 JPEG, 2열×4행 = 8개.
  - 1행 `baby_happy`(웃음) · `baby_surprise`(놀람)
  - 2행 `baby_sulk`(새침) · `baby_sleep`(잠)
  - 3행 `dog_happy`(웃음) · `dog_surprise`(놀람)
  - 4행 `dog_heart`(하트눈) · `dog_sleep`(잠)
- 배경(크림 #FDF4ED)은 **가장자리에서 이어진 영역만** flood-fill로 지웠다. 그래서
  - 스티커의 **흰 다이컷 테두리**는 남고,
  - 눈 흰자·치아 같은 **닫힌 흰 영역**은 뚫리지 않는다.
- 판별식: `배경색과의 거리 < 30` **그리고** `R−B > 5`(크림은 따뜻하고 흰 테두리는 중성) → 크림만 지운다.
- 25px 이하 잡티(JPEG 노이즈) 제거 → 행 경계는 픽셀 수 최소 지점(328 / 647 / 952행)에서 분할
  (원본에서 스티커끼리 테두리가 닿아 있어 고정 격자로는 잘린다) → 8px 여백 → 정사각 캔버스 → 360×360 PNG.
- 결과물은 체커보드 위에 붙여 `read_file`로 눈으로 확인했고, 어느 스티커도 찌그러지거나 배경이 남지 않았다.

## 2. 화면 적용 지점

| 위치 | 스티커 |
| --- | --- |
| 3단 탭 `전체` | baby_happy + dog_happy (22px) |
| 3단 탭 `애기어디가` / `강아지어디가` | baby_happy / dog_happy |
| 지도 결과 수 배지 | 현재 모드 캐릭터 |
| 핀 클릭 팝 | 놀람 — baby_surprise·dog_surprise (모드별) |
| 모드 탭·지역 칩 팝 | 웃음 — baby_happy·dog_happy |
| 카테고리 칩 팝 | 하트눈 — dog_heart (강아지 모드) |
| 선택된 핀 배지 | baby_happy + dog_happy |
| 브랜드 마크 | baby_happy + dog_happy 두 명 나란히 |
| 상세 시트 아이/반려견 카드 | baby_happy / dog_happy 워터마크 |
| 제보 히어로 | baby_happy + dog_heart |
| 빈 화면 | baby_sulk |

- 상세를 **닫아도 고른 핀이 남도록** `sheetOpen` 상태를 분리했다. v4까지는 시트를 닫으면 선택이 풀려
  핀 강조(그리고 새 배지)가 볼 수 없었다.

## 3. 빌드·검증

```
$ npm run validate   → 검사 통과 (39곳)
$ npm run build      → ✓ built in 3.84s
$ npx vite preview / python -m http.server dist
$ python3 scripts/shots.py (390×844 @2x)
map ok / pop-tab ok / pin-badge ok / list ok / detail ok / detail-lower ok /
events ok / event-detail ok / dog mode ok / pop-love ok / experience ok /
filter ok / report ok / empty ok
layout: {'docW': 390, 'winW': 390, 'bad': []}
broken images: []
console issues: none
```

- 지도 타일 계산 필터 확인: `brightness(1.04) saturate(1.04)` (sepia 없음)
- APK: `versionCode 41 · versionName 4.1`, `android/app/build/outputs/apk/debug/app-debug.apk` (7,004,444 B)
  → `downloads/aegae-odiga/aegae-odiga-debug-v4.1-20261130.apk`

## 4. 남은 것 / 다음에 볼 것

- 스티커 원본이 작아 22px 탭에서는 표정 구분이 어렵다(캐릭터 구분은 됨). 더 큰 그림이 오면 그대로 갈아끼우면 된다.
- 팝은 모드 탭처럼 화면 위쪽 요소에서 위로 튀므로 0.45초 동안 검색창을 살짝 스친다. 실제 사용에서는 순간이라 괜찮지만, 원하면 튀는 높이를 줄일 수 있다.
- 스티커 파일 교체만으로 캐릭터를 바꿀 수 있다: `src/assets/stickers/<같은 이름>.png` (코드 수정 없음).
