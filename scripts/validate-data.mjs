/**
 * places.json 구조와 값 범위를 검사한다.
 * 실행: node scripts/validate-data.mjs
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(here, '..', 'src', 'data', 'places.json'), 'utf8'))

const CATEGORIES = new Set(['cafe', 'restaurant', 'park', 'stay'])
const REGION_GROUPS = new Set(['busan', 'seoul', 'gyeonggi'])
const REQUIRED = ['id', 'name', 'category', 'region', 'regionGroup', 'address', 'lat', 'lng', 'hours', 'parking', 'summary', 'baby', 'dog', 'verifiedAt', 'confidence', 'sources']

const errors = []
const ids = new Set()

for (const [i, p] of data.places.entries()) {
  const where = `#${i} ${p.name || '(이름 없음)'}`
  for (const key of REQUIRED) {
    if (p[key] === undefined || p[key] === null || p[key] === '') errors.push(`${where}: ${key} 누락`)
  }
  if (ids.has(p.id)) errors.push(`${where}: id 중복 ${p.id}`)
  ids.add(p.id)

  if (!CATEGORIES.has(p.category)) errors.push(`${where}: 잘못된 category ${p.category}`)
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
  if (p.baby.stroller !== true && p.category !== 'park') {
    // 유모차 불가로 명시한 곳이 아니라면 알려만 준다(오류 아님)
  }
}

const by = (fn) => data.places.reduce((acc, p) => ((acc[fn(p)] = (acc[fn(p)] || 0) + 1), acc), {})
const both = data.places.filter((p) => (p.baby.stroller || p.baby.kidsChair || p.baby.kidsZone) && (p.dog.indoor || p.dog.outdoor))
const unknownSize = data.places.filter((p) => !p.dog.sizeLimit || p.dog.sizeLimit.includes('미확인'))

console.log('장소 수:', data.places.length)
console.log('카테고리:', by((p) => p.category))
console.log('지역:', by((p) => p.regionGroup))
console.log('아이·반려견 조건이 모두 확인된 곳:', both.length)
console.log('반려견 크기 미확인:', unknownSize.length, unknownSize.map((p) => p.name).join(', '))
console.log('확인 등급:', by((p) => p.confidence))

if (errors.length) {
  console.error(`\n검사 실패 ${errors.length}건`)
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}
console.log('\n검사 통과')
