# v6 QA — 실서비스 모던 리뉴얼 (2026-11-30)

목표: v5의 "AI가 만든 티(밤티)"를 없애고, 한국 상용 앱(캐치테이블·오늘의집·트립닷컴) 수준의 화면으로 바꾼다.
데이터·기능은 v5와 100% 같게 유지한다.

## 1. 무엇을 걷어냈나

| v5 | v6 |
|---|---|
| 카테고리별 파스텔 수채화 6종을 모든 카드에 반복 사용 | 장소 39곳 **각각 다른 실사 사진**(무료 라이선스, 로컬 번들) |
| 노란 그라데이션 히어로 + 둥둥 떠다니는 스티커 2개 | 흰 바탕 + 워드마크 + 검색 + 3단 탭 |
| 점선 테두리, 무지개빛 알약 배지, 24px 둥근 카드 뭉치 | 1px 보더, 8~12px 라운드, 태그 1색 |
| `좋은 저녁이에요` / `오늘은 누구랑 나들이 갈까요?` / `별점·리뷰 수는 아직 없어요` | `이번 주 추천` / `카테고리` / `저장한 곳` / `큐레이션` / `인기 스팟`, 하단 `공식 안내 기준 · 방문 전 영업 여부 확인` |
| Gowun Dodum(손글씨 느낌 제목체) | Pretendard (SIL OFL, 앱에 포함) |
| 핀 위 캐릭터 배지, 눌림 팝(emoji pop), 스티커 히어로 | 제거. 캐릭터는 3단 탭 라벨 앞 18px 아이콘으로만 |
| 컬러 OSM 타일 + 카테고리 색 핀 6색 | 채도 낮춘 차분한 타일 + 흑백 원형 핀 + 숫자 클러스터 |

## 2. 그대로 지킨 것

- 검증한 39곳(카페 17 · 식당 3 · 체험관 6 · 공원 5 · 숙소 3 · 지역행사 5), 확인 근거·출처 링크
- `홈 · 지도 · 목록 · 제보` 4탭, 3단 동반 모드(전체/애기어디가/강아지어디가)
- 스포트라이트 3곳 + `featured`/`sponsored`/`spotlight{order,line}` 규칙(광고 표기는 sponsored 일 때만)
- ♡ 저장 → `localStorage`(`aegae-odiga:likes:v1`), 목록 '저장한 곳' 필터
- 6대 카테고리 숫자 = 실제 목록 결과, 큐레이션 숫자 = 실제 결과
- **허위 별점·리뷰 수 0건**: 인기 스팟은 대표 명소(`signature`) + 내 저장 신호로만 순위를 만든다

## 3. 실행한 검증

```
npm run validate      → 검사 통과 (39곳)
npm run build         → vite build 성공
python3 scripts/smoke.py            → 37개 점검 전부 PASS
python3 scripts/shots6.py           → 390×844 스크린샷 9장
```

smoke.py 점검 항목(전부 PASS):

- 첫 화면 = 홈, 하단 탭 4개, 라벨 잘림/화면 밖 넘침 없음
- 스포트라이트 3곳, 6대 카테고리, 저장 0개 안내, 큐레이션 3개, 인기 스팟 4곳
- 광고 표기는 광고주가 있을 때만(`sponsored` 0곳) / 허위 별점·리뷰 수 없음
- 저장 0개 빈 안내 → 스포트라이트에서 저장 → localStorage 저장 → 새로고침 후 유지
- 홈에서 상세 시트 열림, 시트에서 저장/해제/재저장
- 빠른 메뉴 숫자 = 목록 결과, 모드별 숫자 일치, 큐레이션 숫자 = 결과, 큐레이션이 지역을 전국으로 풀기
- 지도 핀/클러스터 렌더, 미니 카드 저장, 목록과 저장 상태 동기화, 핀 → 상세
- 상세 시트 아이·반려견 카드 2개, 모드 변경 시 결과 변화
- 제보 저장, 가로 스크롤 없음(docW == winW == 390), 콘솔 에러 0

## 4. 스크린샷 (390×844 · DPR 2)

`docs/screenshots/` — home.png, home-sections.png, home-popular.png, home-liked.png,
list.png, list-dog.png, map.png, detail.png, detail-info.png, report.png

## 5. 사진 라이선스

전체 목록: [`docs/PHOTO-CREDITS.md`](PHOTO-CREDITS.md)
- Stocksnap(CC0) — 표기 불필요
- Flickr CC BY / Wikimedia Commons CC BY·BY-SA — 상세 시트 하단에 `사진 저작자 (라이선스)` 한 줄 표기

## 6. 남은 일 (승인 후)

- `npx cap sync android` → `./gradlew assembleDebug` → `downloads/aegae-odiga/aegae-odiga-debug-v6-20261130.apk`
- GitHub `in4moa/aegae-odiga` 푸시
- APK를 Google Drive에 올려 테스트 링크 전달(공개 배포 금지)

버전은 미리 `package.json 6.0.0`, `android/app/build.gradle versionCode 60 / versionName "6.0"` 으로 올려 두었습니다.
