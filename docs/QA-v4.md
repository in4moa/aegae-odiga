# v4 점검 기록 — 멀티 포인트 컬러 · 체험관 · 지역행사

점검일: 2026-11-30 (Asia/Seoul)

## 1. 데이터 검사

```
$ npm run validate
장소 수: 39
카테고리: { park: 5, cafe: 17, restaurant: 3, stay: 3, experience: 6, event: 5 }
지역: { busan: 22, seoul: 9, gyeonggi: 8 }
아이·반려견 조건이 모두 확인된 곳: 33
확인 등급: { official: 15, listing: 13, review: 7, 'official+tour': 4 }
지역행사 기간:
  · 크리스마스 빌리지 부산 2026 — 2026-11-26 ~ 2026-12-25 @ 영화의전당 야외광장
  · 2026 케이펫페어 부산 시즌2 — 2026-12-11 ~ 2026-12-13 @ 벡스코 제2전시장 4홀
  · 2026 광화문 마켓 — 2026-12-11 ~ 2027-01-10 @ 광화문광장·세종로공원 일대
  · 2026 크리스마스 서울펫쇼 — 2026-12-11 ~ 2026-12-13 @ 세텍(SETEC) 1·2·3전시실
  · 2026 펫앤모어 수원 반려동물 박람회 — 2026-12-18 ~ 2026-12-20 @ 수원컨벤션센터(SCC)
검사 통과
```

v4에서 검사 항목을 늘렸습니다.

- `experience`·`event` 카테고리를 허용 목록에 추가하고, `meta.categories`에 없는 카테고리는 오류로 잡습니다.
- 지역행사는 `event.start`·`event.end`(YYYY-MM-DD)·`event.venue`·`event.fee`가 모두 있어야 하고, `start > end`면 오류입니다.
- **이미 끝난 행사**(`event.end` < `verifiedAt`)는 오류로 잡습니다. 행사가 지나면 데이터가 썩는 것을 검사 단계에서 막습니다.
- 지역행사가 아닌 장소에 `event`가 붙어 있어도 오류입니다.

## 2. 프로덕션 빌드

```
$ npm run build
✓ 54 modules transformed.
dist/assets/index-*.css        43.6 kB │ gzip 12.9 kB
dist/assets/index-*.js        356.5 kB │ gzip 115.5 kB
dist/assets/illust_cafe.jpg         151.0 kB
dist/assets/illust_park.jpg         171.0 kB
dist/assets/illust_restaurant.jpg   183.0 kB
dist/assets/illust_stay.jpg         190.1 kB
dist/assets/illust_experience.png   354.3 kB   ← 신규(민트 틸 수채화)
dist/assets/illust_event.png        396.7 kB   ← 신규(베리 핑크 수채화)
dist/assets/gowun-dodum-*.woff2  406.5 kB + 13.8 kB
✓ built in 3.58s
```

일러스트는 760×760 팔레트 PNG로 줄여 웹 자산 6종 합계 약 1.45 MB입니다(원본 PNG 2.7~3.1 MB에서 축소). 앱 아이콘·스플래시는 v3 리소스를 그대로 씁니다.

## 3. 화면 점검 (390×844, device scale 2, Playwright)

| 파일 | 확인한 것 |
| --- | --- |
| `docs/screenshots/map.png` | 전체(허니 골드) 모드, 카테고리 6색 핀(카페 캐러멜·식당 코랄·체험관 민트·공원 그린·숙소 라벤더·행사 베리), 카테고리 칩 7개가 두 줄로 모두 보임, 하단 미니 카드 |
| `docs/screenshots/list.png` | 목록 카드의 카테고리 색 띠·색 배지, 태그 색 구분(유모차=스카이, 야외=그린, 실내=코랄) |
| `docs/screenshots/detail.png` | 상세 시트 커버·배지 4색, 카테고리 색 아이콘 행, 카카오/네이버 브랜드 색 버튼 |
| `docs/screenshots/detail-lower.png` | 아이 카드(스카이 블루) / 반려견 카드(코랄 피치) 색 분리, 확인 자료 링크 |
| `docs/screenshots/events.png` | 애기어디가(스카이 블루) 모드 + 지역행사 카테고리: 행사 카드의 `11.26 ~ 12.25 진행 중`, `12.11 ~ 12.13 D-11` 배지 |
| `docs/screenshots/event-detail.png` | 행사 상세의 기간 카드(`2026.11.26 ~ 12.25`, 상태 배지, 장소, 입장료) |
| `docs/screenshots/experience.png` | 체험관 카테고리 목록(민트 틸) |
| `docs/screenshots/experience-detail.png` | 새싹누리관 상세 — 민트 커버·배지, "야외만 반려견" 안내 |
| `docs/screenshots/map-dog-mode.png` | 강아지어디가(코랄 피치) 모드 전환 시 상단 라인·필·칩·핀 링·탭바가 함께 바뀜 |
| `docs/screenshots/map-filter.png` | 조건 필터 패널(모드별 항목), 체험관 필터 결과 1곳 |
| `docs/screenshots/report.png` | 제보 폼 카테고리 6종(2줄 배치) |

레이아웃 검사 결과: `docW 390 / winW 390`, 화면 밖으로 넘친 요소 0개, 콘솔 오류·경고 없음.

## 4. APK

```
$ cd android && ./gradlew assembleDebug
BUILD SUCCESSFUL in 1m 27s
82 actionable tasks: 4 executed, 78 up-to-date

$ ls -l app-debug.apk
5,878,047 bytes (5.6 MB)

$ sha256sum aegae-odiga-debug-v4-20261130.apk
a747ad07776e55a9ad79684f4c60c4401b4832c41dea55f54972f630b8525169
```

- 저장 위치: `/workspace/downloads/aegae-odiga/aegae-odiga-debug-v4-20261130.apk`
- APK 안에 `assets/public/index.html`, `illust_event-*.png`, `illust_experience-*.png`가 들어간 것을 zip 목록으로 확인했습니다.
- `npx cap sync android`가 실행 환경의 passwd 항목 부재(`uv_os_get_passwd ENOENT`)로 실패해, 동기화가 하는 일(빌드된 `dist/`를 `android/app/src/main/assets/public/`로 복사)을 직접 수행한 뒤 빌드했습니다. 결과물은 워크플로가 만드는 것과 같은 구조입니다.

## 5. 남은 확인

1. 지역행사 5곳은 12월 일정이라 2027년 1월 이후에는 앱에서 내리거나 다음 회차로 교체해야 합니다. `npm run validate`가 지난 행사를 잡아 줍니다.
2. 광화문 마켓의 반려동물 규칙은 2025년 공식 FAQ 기준입니다. 2026년 규칙이 공지되면 `src/data/places.json`의 `dog.note`를 갱신해야 합니다.
3. 부산박물관 어린이박물관은 반려동물 동반 여부를 공식 안내에서 확인하지 못해 "미확인"으로 두었습니다.
4. 실기기에서 지도 타일 로딩·핀 겹침은 확인하지 않았습니다(웹 미리보기 기준).
