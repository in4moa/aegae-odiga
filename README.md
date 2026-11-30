# 애개어디가 (애개어디가 · aegae-odiga)

아이(유아·어린이)와 반려견을 **함께** 데려갈 수 있는 장소를 지도에서 찾는 모바일 앱입니다.
Capacitor + Vite/React + Leaflet(OpenStreetMap) 구조라 **외부 API 키 없이** GitHub Actions에서 바로 APK를 만들 수 있습니다.

## 지금 들어 있는 것 (v5)

- **v5 — 홈 화면 · 스포트라이트(광고 자리) · ❤️ 찜**: 하단 탭을 **`홈 · 지도 · 목록 · 제보` 4개**로 두고 앱을 열면 **홈**이 먼저 뜹니다. 홈은 ① 웰컴 헤더 + 3단 동반 모드 ② 메인 스포트라이트(가로 스와이프) ③ 6대 카테고리 둥근 빠른 메뉴 ④ 내가 찜한 곳 ⑤ 테마 큐레이션 ⑥ 많이 찾는 대표 스팟으로 구성됩니다.
  - **찜**: 지도 미니 카드·목록 카드·상세 시트 헤더·홈 카드에 `♡ / ❤️` 토글이 있고, 누를 때마다 `dog_heart` 스티커가 톡 튀고 하트가 바운스합니다. 찜은 `localStorage`(`aegae-odiga:likes:v1`)에만 남고 서버로 나가지 않습니다. 목록 탭에는 **`찜한 곳만 보기`** 칩이 있습니다.
  - **스포트라이트 = 광고 자리**: `places.json`의 선택 필드 `featured` / `sponsored` / `spotlight{order,line}`으로만 결정됩니다. 지금은 광고주가 없으므로 `sponsored`가 0곳이고 배지는 **`진행 중 행사` · `곧 시작 · D-11` · `이번 주 추천`** 만 붙습니다. 나중에 데이터에서 `sponsored: true`를 켜면 그 카드만 자동으로 **`AD · 추천 스팟`** 배지로 바뀝니다(거짓 광고 표기 없음).
  - **많이 찾는 대표 스팟**: 자체 리뷰·별점 DB가 아직 없으므로 **별점(★)·리뷰 수·방문자 수를 하나도 지어내지 않습니다.** 공식·관광공사 자료로 확인된 대표 명소(`signature: true`, `signatureOrder`)와 이 기기에서 찜한 곳만으로 순위를 만들고(`src/lib/popular.js`), 나중에 서버 찜·조회 집계를 `rankPopular(places, { likedSet, views })`에 넘기면 같은 구조로 이어집니다.

- **v4.1 — 캐릭터 + 맑은 화면**: 지도에 덮여 있던 세피아(황사) 필터를 걷어내고 OpenStreetMap 순정 색감으로 되돌렸습니다. 바탕은 맑은 화이트(#FBFCFE), 선은 쿨 그레이(#E3EAF2).
  아이·강아지는 **직접 그린 캐릭터 스티커**(`src/assets/stickers/`, 8종)로 표시합니다 — OS·기기 이모지에 기대지 않아 어느 폰에서나 같게 보입니다. 핀·모드 탭·지역/카테고리 칩을 누르면 그 자리에서 캐릭터가 0.45초 톡 튀어오르고(`popEmoji`), 고른 핀에는 캐릭터 배지가 붙습니다. 스티커 파일만 같은 이름으로 갈아끼우면 캐릭터가 바뀝니다.


- **멀티 포인트 컬러**: 바탕은 아이보리(#FFFDF9)로 두고 색을 두 축으로 나눴습니다. 모드(전체=허니 앰버 #F5A623 · 애기=스카이 블루 #3B9AE1 · 강아지=코랄 피치 #FF785A)는 상단 바 포인트 라인, 3단 필, 지역 칩, 지도 핀 링, 결과 수, 탭바, 상세 배지까지 한 번에 흐르고, 카테고리(카페=캐러멜 #B8743B · 식당=웜코랄 #FF6B57 · 체험관=민트틸 #25B5A2 · 공원=그린 #49A86D · 숙소=라벤더 #8A76D6 · 지역행사=베리 #E85A97)는 칩·핀·카드 띠·카테고리 배지에 각각 다른 색으로 들어갑니다.
- **동반 대상 3단 탭**: `전체(아기랑 강아지)` · `애기어디가(애기 혼자)` · `강아지어디가(강아지 혼자)` — 선택한 모드의 포인트 컬러로 채워지는 슬라이딩 필, 선택한 칸 아래 서브 라벨, 모드에 따라 지도 핀 링·결과 수·카드 배지 순서·필터 항목·상세 섹션 순서가 함께 바뀝니다.
- **6대 카테고리**: 카페 · 식당 · **체험관** · 공원·산책 · 숙소 · **지역행사** — 칩과 핀, 카드 띠, 배지가 카테고리 색으로 구분됩니다.
- **지역행사 날짜 배지**: 행사 카드·미니 카드·상세 시트에 `12.11 ~ 12.13` 기간과 `D-11`·`진행 중`·`종료` 상태가 뜨고, 상세에는 기간·장소·입장료 카드가 따로 나옵니다.
- **지도**: Leaflet + OpenStreetMap 표준 타일(키 불필요), 카테고리별 커스텀 핀. 하단에 현재 장소 **플로팅 미니 카드**(일러스트 썸네일 + 카테고리 + 핵심 태그 2개 + 상세보기), 오른쪽 아래 내 위치 버튼.
- **필터**: 검색창 옆 **필터 토글**을 열 때만 조건 칩(유모차 OK·유아 의자·키즈 공간·실내 동반·야외 동반·대형견 가능)이 나옵니다. 선택 개수는 버튼 배지로 표시됩니다.
- **목록**: 왼쪽 일러스트 썸네일 카드, 모드에 맞는 배지 우선 노출, 조건에 맞는 곳이 없을 때 일러스트 안내.
- **상세 시트**: 상단 일러스트 커버(둥근 배너), 아이콘 행(영업시간·주차·반려견 크기·확인 근거), 둥근 아이/강아지 섹션 카드(현재 모드에 맞는 쪽을 강조), 확인 자료 링크.
- **검색**: 지역·이름·주소 문자열 검색
- **길찾기 연동**: 카카오맵 길찾기, 네이버지도 검색, 전화 걸기
- **제보하기**: 일러스트 히어로 + 장소 제보 폼(현재는 기기 로컬 저장 + 전체 복사. 서버 접수는 다음 단계)
- **디자인**: 감성 파스텔 일러스트 6종(카페·식당·체험관·공원·숙소·지역행사), 아이보리 바탕 + 모드/카테고리 포인트 컬러, Gowun Dodum 제목체(앱에 폰트 포함, 오프라인 OK), 모든 버튼·칩·카드에 `active:scale` 터치 피드백, 시트 열림/닫힘 애니메이션

## 장소 데이터

- 39곳 수록 (카페 17 · 식당 3 · 체험관 6 · 공원 5 · 숙소 3 · 지역행사 5)
- 지역행사는 `event.start`·`event.end`·`event.venue`·`event.fee`를 함께 저장하고, `npm run validate`가 이미 끝난 행사를 오류로 잡습니다.
- 데이터 파일: `src/data/places.json`
- 검증 근거와 제외한 후보: `docs/VERIFICATION.md`
- 조건은 매장·공원 사정으로 바뀔 수 있어 화면에도 "방문 전 확인" 안내를 넣었습니다.

## 로컬 실행

```bash
npm install
npm run dev        # http://localhost:5173
npm run validate   # 장소 데이터 구조 검사
npm run build      # 데이터 검사 + dist/ 생성
```

## APK 빌드 (GitHub Actions)

`main` 브랜치에 푸시하면 `.github/workflows/build-apk.yml`이 실행됩니다.

1. Node 20 · JDK 17 · Android SDK 34 준비
2. `npm ci` → `npm run build` → `npx cap sync android`
3. `android/`에서 `./gradlew assembleDebug`
4. `app-debug.apk`를 아티팩트 `aegae-odiga-debug-apk`로 업로드

로컬에서 굽고 싶다면 Android SDK와 JDK 17이 필요합니다.

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

## 구조

```
aegae-odiga/
├─ src/
│  ├─ App.jsx                 # 화면 골격 · 4탭(홈·지도·목록·제보) · 필터 · 찜 상태
│  ├─ components/
│  │  ├─ HomeView.jsx         # v5 홈 화면(헤더·스포트라이트·카테고리·찜·큐레이션·대표 스팟)
│  │  ├─ LikeButton.jsx       # ♡/❤️ 찜 토글 버튼
│  │  ├─ MapView.jsx          # Leaflet 지도와 핀
│  │  ├─ DetailSheet.jsx      # 장소 상세 시트
│  │  ├─ ListView.jsx         # 목록 카드
│  │  ├─ CompanionSwitch.jsx  # 전체·애기어디가·강아지어디가 3단 탭
│  │  ├─ FilterPanel.jsx      # 조건 필터 패널
│  │  ├─ MiniCard.jsx         # 지도 하단 미니 카드
│  │  ├─ EventBadge.jsx       # 지역행사 기간·상태 배지
│  │  └─ ReportForm.jsx       # 제보 폼
│  ├─ data/places.json        # 검증된 장소 데이터
│  ├─ assets/illust_*.png     # 감성 일러스트 원본(1024px) + web/ 웹용 JPEG
│  ├─ assets/fonts/           # Gowun Dodum woff2 (한글·라틴)
│  ├─ lib/icons.jsx           # 선 아이콘(탭·핀·검색·필터·행사)
│  ├─ lib/events.js           # 행사 기간·D-day 계산
│  ├─ lib/likes.js            # ❤️ 찜 — localStorage 저장/불러오기
│  ├─ lib/spotlight.js        # 스포트라이트(광고 자리) 선택과 배지 규칙
│  ├─ lib/popular.js          # 대표 스팟 순위(대표 명소 + 내 찜, 지어낸 지표 없음)
│  ├─ lib/curations.js        # 테마 큐레이션 정의
│  └─ styles.css              # 아이보리 바탕 + 모드/카테고리 포인트 컬러 테마
├─ android/                   # Capacitor Android 프로젝트
├─ .github/workflows/build-apk.yml
├─ docs/VERIFICATION.md       # 장소 검증 기록
├─ docs/QA-v3.md              # v3 점검 기록
├─ docs/QA-v4.md              # v4 점검 기록(빌드·화면·APK 해시)
├─ docs/QA-v4.1.md            # v4.1 점검 기록
├─ docs/QA-v5.md              # v5 점검 기록(홈·찜·스포트라이트·APK)
└─ scripts/make_assets.py     # 앱 아이콘·스플래시 생성
```

## 다음 단계 후보

1. 제보 서버 접수(현재 로컬 저장) + 관리자 검수 화면
2. **찜·조회 집계 서버 연결** — `rankPopular` 에 실제 지표를 넘기고, 찜 목록을 기기 간 동기화
3. 스포트라이트 입점 상품 정의(노출 위치·기간·단가)와 `sponsored` 데이터 입력
4. 조건 데이터 확장(유아 의자·기저귀 교환대·실내 동반 구역) 채우기
5. 현재 위치 기준 거리순 정렬
6. 매장 확인 전화 대신 사장님 셀프 등록 페이지
