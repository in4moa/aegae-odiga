import cafe from '../assets/web/illust_cafe.jpg'
import restaurant from '../assets/web/illust_restaurant.jpg'
import park from '../assets/web/illust_park.jpg'
import stay from '../assets/web/illust_stay.jpg'

/** 카테고리별 감성 일러스트 — 목록·지도 미니카드·상세 시트 커버에 함께 쓴다. */
export const CATEGORY_ILLUST = { cafe, restaurant, park, stay }

export function illustFor(category) {
  return CATEGORY_ILLUST[category] || CATEGORY_ILLUST.cafe
}
