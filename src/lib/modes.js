import { CONDITION_FILTERS } from './badges.js'

/**
 * 동반 대상 3단 모드 — v4 포인트 컬러.
 * both  허니 앰버/골드 · baby 스카이 블루 · dog 코랄 피치
 */
export const COMPANION_MODES = [
  { id: 'both', label: '전체', sub: '아기랑 강아지', emoji: '🐾', tone: 'both', tint: '#FFF3D6', ink: '#7A4A00', accent: '#F5A623', on: '#5C3A00' },
  { id: 'baby', label: '애기어디가', sub: '애기 혼자', emoji: '👶', tone: 'baby', tint: '#E7F4FD', ink: '#17567F', accent: '#3B9AE1', on: '#FFFFFF' },
  { id: 'dog', label: '강아지어디가', sub: '강아지 혼자', emoji: '🐶', tone: 'dog', tint: '#FFEBE6', ink: '#8A3320', accent: '#FF785A', on: '#FFFFFF' }
]

export const MODE_META = COMPANION_MODES.reduce((acc, m) => ((acc[m.id] = m), acc), {})

export const modeIndex = (mode) => Math.max(0, COMPANION_MODES.findIndex((m) => m.id === mode))

/** 이 장소가 해당 모드에서 의미가 있는지 */
export function fitsMode(place, mode) {
  if (mode === 'baby') return place.baby.stroller || place.baby.kidsChair || place.baby.kidsZone
  if (mode === 'dog') return place.dog.indoor || place.dog.outdoor
  return true
}

/** 모드별 조건 필터 (관련 있는 조건만 노출) */
export function conditionsForMode(mode) {
  const pick = {
    both: ['stroller', 'kidsChair', 'kidsZone', 'indoor', 'bigDog', 'outdoor'],
    baby: ['stroller', 'kidsChair', 'kidsZone'],
    dog: ['indoor', 'outdoor', 'bigDog']
  }[mode] || []
  return pick
    .map((id) => CONDITION_FILTERS.find((c) => c.id === id))
    .filter(Boolean)
}

export const modeEyebrow = (mode) => {
  if (mode === 'baby') return '애기랑 가기 좋은 곳'
  if (mode === 'dog') return '강아지랑 가기 좋은 곳'
  return '아기랑 강아지, 같이 가기 좋은 곳'
}
