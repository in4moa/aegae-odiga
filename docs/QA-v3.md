# v3 점검 기록 — 감성 일러스트 · 터치감 · 3단 동반 대상 탭

점검일: 2026-11-30 (Asia/Seoul)

## 1. 데이터 검사

```
$ npm run validate
장소 수: 28
카테고리: { park: 5, cafe: 17, restaurant: 3, stay: 3 }
지역: { busan: 18, seoul: 5, gyeonggi: 5 }
아이·반려견 조건이 모두 확인된 곳: 28
검사 통과
```

## 2. 프로덕션 빌드

```
$ npm run build
✓ 50 modules transformed.
dist/assets/index-*.js        340 kB │ gzip 109 kB
dist/assets/index-*.css        40 kB │ gzip  12 kB
dist/assets/illust_*.jpg   151~190 kB × 4
dist/assets/gowun-dodum-*.woff2  406 kB + 14 kB
✓ built
```

Gowun Dodum 한글 서브셋과 라틴 서브셋을 앱에 포함해 오프라인에서도 제목체가 유지됩니다(없으면 시스템 폰트로 폴백).

## 3. 화면 점검 (390×844, device scale 2, Playwright)

| 파일 | 화면 |
|---|---|
| `docs/screenshots/map.png` | 지도 · 3단 탭(전체/아기랑 강아지) · mini 카드 |
| `docs/screenshots/list.png` | 목록 · 일러스트 썸네일 카드 · 모드 배지 |
| `docs/screenshots/detail.png` | 상세 시트 상단(일러스트 커버 · 아이콘 행) |
| `docs/screenshots/detail-lower.png` | 상세 시트 하단(아이/반려견 섹션 카드 · 확인 자료) |
| `docs/screenshots/report.png` | 제보 · 일러스트 히어로 · 폼 |
| `docs/screenshots/map-dog-mode.png` | 강아지어디가 모드(핀 링 · 미니 카드 모드 배지) |
| `docs/screenshots/map-filter.png` | 필터 패널 열린 상태 |

겹침·잘림·가로 스크롤 없음(`documentElement.scrollWidth === 390`), 콘솔 에러 0건.

## 4. 동작 점검 (scripts/smoke.py)

- 지도 핀 18개 렌더 → 핀 클릭으로 상세 시트 열림, 커버 일러스트 표시
- 시트 스크롤 시 아이·반려견 섹션 카드 2개 + 확인 자료 카드 표시
- X 버튼으로 닫힘(닫힘 애니메이션 후 언마운트)
- 미니 카드 탭 → 같은 장소 상세 열림(카드 이름 = 시트 제목)
- 3단 탭 전환 시 결과 수 변화, 선택한 칸의 서브 라벨이 `애기 혼자` / `강아지 혼자`로 표시
- 카드 배지 순서가 모드를 따라감(`['실내 동반','목줄 필수']` ↔ `['유모차 OK','실내 동반']`)
- 애기 모드 필터는 `유모차 OK·유아 의자·키즈 공간`만, 강아지 모드는 `실내 동반·야외 동반·대형견 가능`만 노출
- 조건 선택 시 결과 수 감소 + 필터 버튼 배지 `1`
- 모드 전환 시 그 모드에 없는 조건은 자동 해제
- 카테고리(식당 1곳)·검색(해운대 4곳)·지역(서울 5곳) 필터 동작
- 목록에서 카드 선택 시 지도 + 상세 시트로 이동
- 제보 저장(로컬스토리지) 및 내 제보 목록 표시
- 가로 스크롤 없음, 콘솔 에러 0건

## 5. APK

```
파일: downloads/aegae-odiga/aegae-odiga-debug-v3-20261130.apk
크기: 5,088,415 bytes (4.85 MiB)
버전: versionCode 3 / versionName "3.0" (com.aegae.odiga)
MD5:    6577922705810f3773efc25f712c87dd
SHA256: 3e3d916dad61797155077b3eb91ecc4233588f27593e5329d4da0b8ccb402b2d
빌드: Gradle 8.2.1 + JDK 17 + Android SDK 34, assembleDebug
APK 내 웹 자산: index.html, index-*.js/css, illust_*.jpg × 4, gowun-dodum-*.woff2 × 2 확인
```

## 6. 남은 한계 / 다음 단계

- 지도 타일은 OpenStreetMap 온라인 타일이라 **인터넷이 있어야** 지도가 그려집니다(장소 목록·카드·상세는 오프라인에서도 표시).
- 일러스트는 카테고리(4종) 단위입니다. 장소별 사진은 없습니다.
- 제보는 아직 기기 로컬 저장만 되고 서버 접수는 없습니다.
- 반려견 크기 정보가 미확인인 장소가 18곳 있습니다(데이터 한계, 화면에는 '크기 미확인'으로 표시).
