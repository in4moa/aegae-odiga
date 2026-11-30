import { CONDITION_FILTERS } from './badges.js'

/**
 * 동반 대상 3단 모드 — v4 포인트 컬러 + v4.1 세용님 캐릭터 스티커.
 * both  허니 앰버/골드 · baby 스카이 블루 · dog 코랄 피치
 *
 * chars      : 탭 라벨에 붙는 캐릭터 (CompanionIcons 의 id)
 * popChars   : 모드 탭·지역 칩을 눌렀을 때 톡 튀는 캐릭터 (웃음)
 * loveChars  : 카테고리 칩을 눌렀을 때 (하트눈)
 * pinPopChars: 지도 핀을 눌렀을 때 (놀람)
 * badgeChars : 선택된 지도 핀 위에 붙는 미니 배지
 */
export const COMPANION_MODES = [
  {
    id: 'both',
    label: '전체',
    sub: '아기랑 강아지',
    tone: 'both',
    tint: '#FFF3D6',
    ink: '#7A4A00',
    accent: '#F5A623',
    on: '#5C3A00',
    chars: ['baby_happy', 'dog_happy'],
    popChars: ['baby_happy', 'dog_happy'],
    loveChars: ['baby_happy', 'dog_heart'],
    pinPopChars: ['baby_surprise', 'dog_surprise'],
    badgeChars: ['baby_happy', 'dog_happy']
  },
  {
    id: 'baby',
    label: '애기어디가',
    sub: '애기 혼자',
    tone: 'baby',
    tint: '#E7F4FD',
    ink: '#17567F',
    accent: '#3B9AE1',
    on: '#FFFFFF',
    chars: ['baby_happy'],
    popChars: ['baby_happy'],
    loveChars: ['baby_happy'],
    pinPopChars: ['baby_surprise'],
    badgeChars: ['baby_happy']
  },
  {
    id: 'dog',
    label: '강아지어디가',
    sub: '강아지 혼자',
    tone: 'dog',
    tint: '#FFEBE6',
    ink: '#8A3320',
    accent: '#FF785A',
    on: '#FFFFFF',
    chars: ['dog_happy'],
    popChars: ['dog_happy'],
    loveChars: ['dog_heart'],
    pinPopChars: ['dog_surprise'],
    badgeChars: ['dog_heart']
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

export const modeEyebrow = (mode) => {
  if (mode === 'baby') return '애기랑 가기 좋은 곳'
  if (mode === 'dog') return '강아지랑 가기 좋은 곳'
  return '아기랑 강아지, 같이 가기 좋은 곳'
}
