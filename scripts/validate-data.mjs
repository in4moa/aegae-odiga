/**
 * places.json 구조와 값 범위를 검사한다.
 * 실행: node scripts/validate-data.mjs
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'places.json'), 'utf8'))

const CATEGORIES = new Set(['cafe', 'restaurant', 'experience', 'park', 'stay', 'event'])
const REGION_GROUPS = new Set(['busan', 'seoul', 'gyeonggi'])
const REQUIRED = ['id', 'name', 'category', 'region', 'regionGroup', 'address', 'lat', 'lng', 'hours', 'parking', 'summary', 'baby', 'dog', 'verifiedAt', 'confidence', 'sources']
const DATE = /^\d{4}-\d{2}-\d{2}$/

const errors = []
const ids = new Set()
const metaCategoryIds = new Set((data.meta?.categories || []).map((c) => c.id))

for (const [i, p] of data.places.entries()) {
  const where = `#${i} ${p.name || '(이름 없음)'}`
  for (const key of REQUIRED) {
    if (p[key] === undefined || p[key] === null || p[key] === '') errors.push(`${where}: ${key} 누락`)
  }
  if (ids.has(p.id)) errors.push(`${where}: id 중복 ${p.id}`)
  ids.add(p.id)

  if (!CATEGORIES.has(p.category)) errors.push(`${where}: 잘못된 category ${p.category}`)
  if (!metaCategoryIds.has(p.category)) errors.push(`${where}: meta.categories 에 없는 category ${p.category} (${Array.from(metaCategoryIds).join(', ')})`)
  if (!REGION_GROUPS.has(p.regionGroup)) errors.push(`${where}: 잘못된 regionGroup ${p.regionGroup}`)

  if (typeof p.lat !== 'number' || p.lat < 33 || p.lat > 39) errors.push(`${where}: lat 범위 이상(${p.lat})`)
  if (typeof p.lng !== 'number' || p.lng < 124 || p.lng > 132) errors.push(`${where}: lng 범위 이상(${p.lng})`)

  for (const key of ['indoor', 'outdoor', 'leash', 'carrier']) {
    if (typeof p.dog[key] !== 'boolean') errors.push(`${where}: dog.${key} 는 boolean 이어야 함`)
  }
  for (const key of ['stroller', 'kidsChair', 'kidsZone']) {
    if (typeof p.baby[key] !== 'boolean') errors.push(`${where}: baby.${key} 는 boolean 이어야 함`)
  }
  if (!p.baby.note) errors.push(`${where}: baby.note 비어 있음`)
  if (!p.dog.note) errors.push(`${where}: dog.note 비어 있음`)
  if (!Array.isArray(p.sources) || p.sources.length === 0) errors.push(`${where}: sources 비어 있음`)
  for (const s of p.sources || []) {
    if (!s.url || !/^https?:\/\//.test(s.url)) errors.push(`${where}: 출처 URL 형식 오류(${s.url})`)
  }

  // 홈 스포트라이트(선택) — featured/sponsored 는 boolean, spotlight 는 { order, line }
  for (const key of ['featured', 'sponsored', 'signature']) {
    if (p[key] !== undefined && typeof p[key] !== 'boolean') errors.push(`${where}: ${key} 는 boolean 이어야 함`)
  }
  if (p.signatureOrder !== undefined && !Number.isInteger(p.signatureOrder)) {
    errors.push(`${where}: signatureOrder 는 정수여야 함`)
  }
  if (p.signatureOrder !== undefined && !p.signature) {
    errors.push(`${where}: signatureOrder 가 있는데 signature 가 꺼져 있음`)
  }
  if (p.spotlight !== undefined) {
    if (!p.spotlight || typeof p.spotlight !== 'object' || Array.isArray(p.spotlight)) {
      errors.push(`${where}: spotlight 는 객체여야 함`)
    } else {
      if (p.spotlight.order !== undefined && !Number.isInteger(p.spotlight.order)) {
        errors.push(`${where}: spotlight.order 는 정수여야 함`)
      }
      if (p.spotlight.line !== undefined && (typeof p.spotlight.line !== 'string' || !p.spotlight.line.trim())) {
        errors.push(`${where}: spotlight.line 은 비어 있지 않은 문자열이어야 함`)
      }
    }
  }
  if ((p.featured || p.sponsored) && !p.spotlight?.line) {
    errors.push(`${where}: 스포트라이트 후보인데 spotlight.line 이 없음`)
  }

  // 지역행사: 기간(start~end)·장소·요금이 모두 있어야 하고, 이미 끝난 행사는 싣지 않는다.
  if (p.category === 'event') {
    const e = p.event
    if (!e || typeof e !== 'object') {
      errors.push(`${where}: 지역행사인데 event 기간 정보가 없음`)
    } else {
      if (!DATE.test(e.start || '')) errors.push(`${where}: event.start 형식 오류(${e.start})`)
      if (!DATE.test(e.end || '')) errors.push(`${where}: event.end 형식 오류(${e.end})`)
      if (DATE.test(e.start || '') && DATE.test(e.end || '') && e.start > e.end) errors.push(`${where}: event.start 가 event.end 보다 늦음`)
      if (!e.venue) errors.push(`${where}: event.venue 누락`)
      if (!e.fee) errors.push(`${where}: event.fee 누락`)
      const verifiedAt = p.verifiedAt || data.meta?.verifiedAt
      if (DATE.test(e.end || '') && verifiedAt && e.end < verifiedAt) {
        errors.push(`${where}: 이미 끝난 행사(event.end ${e.end} < 확인일 ${verifiedAt})`)
      }
    }
  } else if (p.event) {
    errors.push(`${where}: 지역행사가 아닌데 event 기간 정보가 있음`)
  }
}

const by = (fn) => data.places.reduce((acc, p) => ((acc[fn(p)] = (acc[fn(p)] || 0) + 1), acc), {})
const both = data.places.filter((p) => (p.baby.stroller || p.baby.kidsChair || p.baby.kidsZone) && (p.dog.indoor || p.dog.outdoor))
const unknownSize = data.places.filter((p) => !p.dog.sizeLimit || p.dog.sizeLimit.includes('미확인'))
const events = data.places.filter((p) => p.category === 'event')

console.log('장소 수:', data.places.length)
console.log('카테고리:', by((p) => p.category))
console.log('지역:', by((p) => p.regionGroup))
console.log('아이·반려견 조건이 모두 확인된 곳:', both.length)
console.log('반려견 크기 미확인:', unknownSize.length, unknownSize.map((p) => p.name).join(', '))
console.log('확인 등급:', by((p) => p.confidence))
console.log(
  '홈 스포트라이트 후보:',
  data.places.filter((p) => p.featured || p.sponsored).length,
  `(광고·입점 ${data.places.filter((p) => p.sponsored).length}곳)`
)
console.log('대표 스팟(signature):', data.places.filter((p) => p.signature).length)
console.log('지역행사 기간:')
for (const e of events) console.log(`  · ${e.name} — ${e.event.start} ~ ${e.event.end} @ ${e.event.venue}`)

if (errors.length) {
  console.error(`\n검사 실패 ${errors.length}건`)
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}
console.log('\n검사 통과')
