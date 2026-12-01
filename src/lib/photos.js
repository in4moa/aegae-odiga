/**
 * 장소 사진 — 라이선스가 확인된 실사 사진을 앱에 함께 넣고(로컬 번들) 장소마다 한 장씩만 쓴다.
 * 같은 그림이 여러 카드에 반복되던 v5 의 문제를 없애기 위해 1:1 로 매핑한다.
 * 출처·라이선스 전체 목록은 docs/PHOTO-CREDITS.md.
 */
import credits from '../data/photo-credits.json'

const modules = import.meta.glob('../assets/web/photos/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default'
})

const BY_ID = {}
for (const [path, url] of Object.entries(modules)) {
  const id = path.split('/').pop().replace(/\.jpg$/, '')
  BY_ID[id] = url
}

/** 사진이 빠진 장소를 위한 대체 이미지 */
const FALLBACK = BY_ID['bs-sasang-samnak'] || Object.values(BY_ID)[0]

export function photoFor(placeOrId) {
  const id = typeof placeOrId === 'string' ? placeOrId : placeOrId?.id
  return BY_ID[id] || FALLBACK
}

/** 앱 안에서 한 줄로 표기할 사진 저작자·라이선스 (CC0 는 표기가 필요 없어 null) */
export function photoCredit(placeOrId) {
  const id = typeof placeOrId === 'string' ? placeOrId : placeOrId?.id
  const c = credits[id]
  if (!c || !c.license || /^cc0/i.test(c.license)) return null
  return c
}
