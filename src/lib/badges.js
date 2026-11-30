export const CATEGORY_META = {
  cafe: { label: '카페', emoji: '☕', color: '#B8743B', tint: '#FFF1E0', ink: '#8A4E17', deep: '#8E5525' },
  restaurant: { label: '식당', emoji: '🍲', color: '#FF6B57', tint: '#FFEDE9', ink: '#B23722', deep: '#C24633' },
  experience: { label: '체험관', emoji: '🧪', color: '#25B5A2', tint: '#E4F8F4', ink: '#0E7A6C', deep: '#0E8577' },
  park: { label: '공원·산책', emoji: '🌿', color: '#49A86D', tint: '#E8F6EC', ink: '#2B7043', deep: '#2F7D4A' },
  stay: { label: '숙소', emoji: '🏡', color: '#8A76D6', tint: '#F1EEFC', ink: '#5B47A8', deep: '#6A56C4' },
  event: { label: '지역행사', emoji: '🎪', color: '#E85A97', tint: '#FDEAF3', ink: '#B02E67', deep: '#C93C7C' }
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
