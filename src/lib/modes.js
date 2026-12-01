import { CONDITION_FILTERS } from './badges.js'

/**
 * 동반 대상 3단 모드 — 전체 / 애기어디가 / 강아지어디가
 *
 * chars : 탭 라벨 앞에 붙는 아주 작은 캐릭터 아이콘 (CompanionIcons 의 id)
 * short : 지도·목록에서 숫자 옆에 붙는 짧은 설명
 */
export const COMPANION_MODES = [
  {
    id: 'both',
    label: '전체',
    sub: '아기랑 강아지',
    short: '아이 · 반려견',
    chars: ['baby_happy', 'dog_happy']
  },
  {
    id: 'baby',
    label: '애기어디가',
    sub: '애기 혼자',
    short: '아이 동반',
    chars: ['baby_happy']
  },
  {
    id: 'dog',
    label: '강아지어디가',
    sub: '강아지 혼자',
    short: '반려견 동반',
    chars: ['dog_heart']
  }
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

/** 목록 상단 한 줄 — 화면 낭비 없이 사실만 */
export const modeEyebrow = (mode) => {
  if (mode === 'baby') return '아이 동반 조건이 확인된 곳'
  if (mode === 'dog') return '반려견 동반 조건이 확인된 곳'
  return '아이와 반려견 동반 조건이 모두 확인된 곳'
}
