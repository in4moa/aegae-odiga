/**
 * 홈 '테마로 골라보기' — 말로 고르는 대신 상황으로 좁혀 주는 큐레이션.
 *
 * 카드의 'N곳'은 지금 데이터로 실제 세어 본 값이다(지어낸 숫자 없음).
 * 누르면 이 조건 그대로 목록 탭이 열린다 — 모드·지역은 '전체'로 풀어서
 * 카드에 적힌 숫자와 목록 결과가 어긋나지 않게 한다.
 */
import { matchesCondition } from './badges.js'

export const CURATIONS = [
  {
    id: 'park-stroller-bigdog',
    title: '유모차 + 대형견 OK 공원',
    note: '바퀴 밀기 편한 길에 큰 강아지도 들어가는 곳',
    color: '#49A86D',
    tint: '#E8F6EC',
    ink: '#2B7043',
    category: 'park',
    conditions: ['stroller', 'bigDog']
  },
  {
    id: 'rainy-indoor-cafe',
    title: '비 오는 날 실내 동반 카페',
    note: '비 와도 우산 없이 강아지랑 앉는 실내 + 유아 의자',
    color: '#B8743B',
    tint: '#FFF1E0',
    ink: '#8A4E17',
    category: 'cafe',
    conditions: ['indoor', 'kidsChair']
  },
  {
    id: 'dog-stay',
    title: '강아지랑 1박 2일 숙소',
    note: '반려동물 동반이 확인된 독채·펜션만',
    color: '#8A76D6',
    tint: '#F1EEFC',
    ink: '#5B47A8',
    category: 'stay',
    conditions: []
  }
]

/** 이 큐레이션에 걸리는 장소 수 (지역·모드 무관 전체 데이터 기준) */
export function countCuration(places, curation) {
  return places.filter((p) => {
    if (curation.category && p.category !== curation.category) return false
    return (curation.conditions || []).every((c) => matchesCondition(p, c))
  }).length
}
