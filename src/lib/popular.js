/**
 * '많이 찾는 대표 스팟' 순위 — 지어낸 지표를 쓰지 않기 위한 구조.
 *
 * 지금 이 앱에는 자체 회원·리뷰 DB 가 없다. 그래서 별점(★4.9)이나
 * "리뷰 1,204개"·"이번 주 3,820명 방문" 같은 숫자는 **하나도 만들지 않는다.**
 *
 * 대신 실제로 확인 가능한 두 가지 신호만 더한다.
 *   signature: 데이터에서 '대표'로 고른 곳 (+20) — 공식·관광공사 자료로 동반 조건까지 확인된 명소
 *   내 찜    : 이 기기에서 실제로 찜한 곳 (+30) — 사용자가 직접 남긴 신호
 *   views    : (연결 준비) 기기에서 이 장소를 연 횟수 — 지금은 넘기지 않으므로 0
 *
 * 나중에 서버에 찜 수·조회 수가 쌓이면 signals 에 { serverLikes, views } 만 넘기면
 * 같은 정렬 함수가 그대로 순위를 만든다. 화면 문구·카드 구조는 바꿀 필요가 없다.
 */
export const POPULAR_LIMIT = 4

export const POPULAR_WEIGHT = { liked: 30, signature: 20, view: 1 }

export function rankPopular(places, { likedSet, views = {} } = {}) {
  return places
    .map((place) => {
      const liked = Boolean(likedSet && likedSet.has(place.id))
      const score =
        (liked ? POPULAR_WEIGHT.liked : 0) +
        (place.signature ? POPULAR_WEIGHT.signature : 0) +
        (views[place.id] || 0) * POPULAR_WEIGHT.view
      return { place, score, liked }
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      const byOrder = (a.place.signatureOrder ?? 99) - (b.place.signatureOrder ?? 99)
      if (byOrder !== 0) return byOrder
      return a.place.name.localeCompare(b.place.name, 'ko')
    })
    .slice(0, POPULAR_LIMIT)
    .map((row, i) => ({ ...row.place, rank: i + 1, likedNow: row.liked }))
}
