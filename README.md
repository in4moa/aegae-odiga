# 애개어디가 (애개어디가 · aegae-odiga)

아이(유아·어린이)와 반려견을 **함께** 데려갈 수 있는 장소를 지도에서 찾는 모바일 앱입니다.
Capacitor + Vite/React + Leaflet(OpenStreetMap) 구조라 **외부 API 키 없이** GitHub Actions에서 바로 APK를 만들 수 있습니다.

## 지금 들어 있는 것

- **지도**: Leaflet + OpenStreetMap 표준 타일(키 불필요), 카테고리별 커스텀 핀
- **필터**: 지역(부산·서울·경기) / 카테고리(카페·식당·공원·숙소) / 조건(유모차 OK·유아 의자·키즈 공간·실내 동반·대형견 가능)
- **검색**: 지역·이름·주소 문자열 검색
- **상세 카드**: 아이 동반 조건, 반려견 동반 조건, 영업시간, 주차, 크기 제한, 확인 근거 링크
- **길찾기 연동**: 카카오맵 길찾기, 네이버지도 검색, 전화 걸기
- **제보하기**: 장소 제보 폼(현재는 기기 로컬 저장 + 전체 복사. 서버 접수는 다음 단계)
- **디자인**: 아이보리(#FFFDF8) + 버터 옐로우 + 캐러멜 브라운 톤. 밝은 컴팩트 헤더 · 알약형 검색창 · 한 줄 가로 스크롤 필터 칩 · 지도 하단 플로팅 조건 칩 · 흰색 블러 하단 탭바 · 하단 시트형 상세

## 장소 데이터

- 28곳 수록 (카페 17 · 식당 3 · 공원 5 · 숙소 3)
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
│  ├─ App.jsx                 # 화면 골격·필터·탭
│  ├─ components/
│  │  ├─ MapView.jsx          # Leaflet 지도와 핀
│  │  ├─ DetailSheet.jsx      # 장소 상세 시트
│  │  ├─ ListView.jsx         # 목록 카드
│  │  └─ ReportForm.jsx       # 제보 폼
│  ├─ data/places.json        # 검증된 장소 데이터
│  ├─ lib/icons.jsx           # 선 아이콘(탭·핀·검색)
│  └─ styles.css              # 아이보리/버터 옐로우/캐러멜 브라운 테마
├─ android/                   # Capacitor Android 프로젝트
├─ .github/workflows/build-apk.yml
├─ docs/VERIFICATION.md       # 장소 검증 기록
└─ scripts/make_assets.py     # 앱 아이콘·스플래시 생성
```

## 다음 단계 후보

1. 제보 서버 접수(현재 로컬 저장) + 관리자 검수 화면
2. 조건 데이터 확장(유아 의자·기저귀 교환대·실내 동반 구역) 채우기
3. 현재 위치 기준 거리순 정렬, 즐겨찾기
4. 매장 확인 전화 대신 사장님 셀프 등록 페이지
