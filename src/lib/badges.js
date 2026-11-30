export const CATEGORY_META = {
  cafe: { label: '카페', emoji: '☕', color: '#C68B59', tint: '#FBF0E2', ink: '#8A5A2B' },
  restaurant: { label: '식당', emoji: '🍲', color: '#CE8A63', tint: '#FBEADF', ink: '#96502C' },
  park: { label: '공원·산책', emoji: '🌿', color: '#8CA779', tint: '#EDF4E6', ink: '#4E6B3E' },
  stay: { label: '숙소', emoji: '🏡', color: '#E3B24F', tint: '#FDF3D6', ink: '#8A6A12' }
}

export const SIZE_TONE = (sizeLimit) => {
  if (!sizeLimit) return { label: '크기 미확인', tone: 'neutral' }
  if (sizeLimit.includes('제한 없음') || sizeLimit.includes('견종 제한 없음') || sizeLimit.includes('전 견종')) {
    return { label: '전 견종 OK', tone: 'good' }
  }
  if (sizeLimit.includes('대형견 가능') || sizeLimit.includes('중형견')) {
    return { label: sizeLimit, tone: 'good' }
  }
  if (sizeLimit.includes('미확인')) return { label: '크기 미확인', tone: 'neutral' }
  return { label: sizeLimit, tone: 'warn' }
}

/**
 * 장소 하나에서 화면에 보여줄 뱃지 목록을 만든다.
 * mode 를 주면 그 모드에서 먼저 봐야 할 조건이 앞으로 온다(아이 뱃지 ↔ 강아지 뱃지).
 */
export function placeBadges(place, mode = 'both') {
  const babyBadges = []
  const dogBadges = []
  const { baby, dog } = place

  if (baby.stroller) babyBadges.push({ key: 'stroller', label: '유모차 OK', tone: 'baby' })
  if (baby.kidsChair) babyBadges.push({ key: 'chair', label: '유아 의자', tone: 'chair' })
  if (baby.kidsZone) babyBadges.push({ key: 'kidszone', label: '키즈 공간', tone: 'kids' })
  if (dog.indoor) dogBadges.push({ key: 'indoor', label: '실내 동반', tone: 'dog' })
  if (dog.outdoor) dogBadges.push({ key: 'outdoor', label: '야외 동반', tone: 'good' })
  if (dog.leash) dogBadges.push({ key: 'leash', label: '목줄 필수', tone: 'neutral' })

  const size = SIZE_TONE(dog.sizeLimit)
  if (size.tone !== 'neutral') dogBadges.push({ key: 'size', label: size.label, tone: size.tone })

  const badges = mode === 'dog' ? [...dogBadges, ...babyBadges] : [...babyBadges, ...dogBadges]
  return badges
}

/** 목록 필터에 쓰는 조건 키. */
export const CONDITION_FILTERS = [
  { id: 'stroller', label: '유모차 OK', group: 'baby' },
  { id: 'kidsChair', label: '유아 의자', group: 'baby' },
  { id: 'kidsZone', label: '키즈 공간', group: 'baby' },
  { id: 'indoor', label: '실내 동반', group: 'dog' },
  { id: 'outdoor', label: '야외 동반', group: 'dog' },
  { id: 'bigDog', label: '대형견 가능', group: 'dog' }
]

export function matchesCondition(place, id) {
  switch (id) {
    case 'stroller':
      return place.baby.stroller
    case 'kidsChair':
      return place.baby.kidsChair
    case 'kidsZone':
      return place.baby.kidsZone
    case 'indoor':
      return place.dog.indoor
    case 'outdoor':
      return place.dog.outdoor
    case 'bigDog':
      return /대형견|전 견종|제한 없음|중형견/.test(place.dog.sizeLimit || '') && !/13kg 미만|15kg 미만|10kg 미만/.test(place.dog.sizeLimit || '')
    default:
      return true
  }
}

export function kakaoLink(place) {
  return `https://map.kakao.com/link/to/${encodeURIComponent(place.name)},${place.lat},${place.lng}`
}

export function naverLink(place) {
  return `https://map.naver.com/p/search/${encodeURIComponent(place.name + ' ' + place.region)}`
}

export const CONFIDENCE_LABEL = {
  official: '공식 안내 확인',
  'official+tour': '공식 안내·관광공사 데이터',
  listing: '업소 정보 등록 확인',
  review: '방문 후기 기반'
}
