/**
 * 홈 '스포트라이트' 슬롯 — 나중에 유료 광고·입점 스폰서가 들어갈 자리.
 *
 * 데이터 규칙 (places.json, 모두 선택 항목)
 *   featured: true          → 홈 스포트라이트 후보로 올린다 (지금은 광고주가 없어 추천·행사용)
 *   sponsored: true         → 광고·입점 자리. 켜는 순간 배지가 'AD · 추천 스팟' 으로 바뀐다.
 *   spotlight: { order, line } → 순서와 한 줄 소개. line 이 없으면 대표 summary 를 쓴다.
 *
 * 배지는 데이터가 아니라 '사실'로 정한다. 광고 표기는 sponsored 일 때만 붙이고,
 * 나머지는 행사 상태(진행 중 / 곧 시작 D-n)와 추천으로만 적는다 — 거짓 광고 표기 금지.
 */
import { eventState } from './events.js'

export const SPOTLIGHT_LIMIT = 3

/** 이 카드에 붙일 배지 문구와 색(tone) */
export function spotlightLabel(place, now = new Date()) {
  if (place?.sponsored) return { text: 'AD · 추천 스팟', tone: 'ad' }
  const ev = place?.event ? eventState(place, now) : null
  if (ev?.status === 'live') return { text: '진행 중 행사', tone: 'live' }
  if (ev?.status === 'upcoming') return { text: `곧 시작 · ${ev.label}`, tone: 'soon' }
  return { text: '이번 주 추천', tone: 'pick' }
}

const rank = (place, now) => {
  if (place.sponsored) return 0
  const status = place.event ? eventState(place, now)?.status : null
  if (status === 'live') return 1
  if (status === 'upcoming') return 2
  return 3
}

/** 홈 스포트라이트에 띄울 카드(최대 3곳) — sponsored 먼저, 그다음 진행 중 → 임박 → 추천 순. */
export function pickSpotlight(places, now = new Date()) {
  return places
    .filter((p) => p.sponsored || p.featured)
    .slice()
    .sort((a, b) => {
      const byRank = rank(a, now) - rank(b, now)
      if (byRank !== 0) return byRank
      const byOrder = (a.spotlight?.order ?? 99) - (b.spotlight?.order ?? 99)
      if (byOrder !== 0) return byOrder
      return a.name.localeCompare(b.name, 'ko')
    })
    .slice(0, SPOTLIGHT_LIMIT)
}
