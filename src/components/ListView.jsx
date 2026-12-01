import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { photoFor } from '../lib/photos.js'
import { eventRange, eventState } from '../lib/events.js'
import LikeButton from './LikeButton.jsx'

/**
 * 목록 카드 — 사진 한 장 + 이름 + 카테고리·지역 + 동반 조건.
 * 오른쪽 ♡ 는 카드 본문 버튼과 형제로 둔다(중첩 버튼 금지).
 */
export default function ListView({ places, mode, onSelect, emptyTitle, emptyHint, now, likedSet, onToggleLike }) {
  if (places.length === 0) {
    return (
      <div className="empty">
        <p className="empty__title">{emptyTitle || '조건에 맞는 곳이 없어요'}</p>
        <p className="empty__hint">{emptyHint || '필터를 하나 풀거나 다른 지역을 골라 보세요.'}</p>
      </div>
    )
  }
  return (
    <div className="list">
      {places.map((place) => {
        const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
        const badges = placeBadges(place, mode).slice(0, 3)
        const liked = Boolean(likedSet && likedSet.has(place.id))
        const ev = place.event ? eventState(place, now) : null
        return (
          <article key={place.id} className={`card ${liked ? 'is-liked' : ''}`}>
            <button type="button" className="card__open" onClick={() => onSelect(place.id)} aria-label={`${place.name} 상세보기`}>
              <span className="card__thumbwrap">
                <img className="card__thumb" src={photoFor(place)} alt="" loading="lazy" />
              </span>
              <span className="card__body">
                <span className="card__name">{place.name}</span>
                <span className="card__meta">
                  {meta.label} · {place.region}
                </span>
                <span className="card__tags">
                  {ev && (
                    <span className={`tag tag--event tag--${ev.status}`}>
                      {eventRange(place.event)} {ev.label}
                    </span>
                  )}
                  {badges.map((b) => (
                    <span key={b.key} className="tag">{b.label}</span>
                  ))}
                </span>
              </span>
            </button>

            <LikeButton
              size="md"
              className="card__like"
              liked={liked}
              name={place.name}
              onToggle={() => onToggleLike && onToggleLike(place.id)}
            />
          </article>
        )
      })}
    </div>
  )
}
