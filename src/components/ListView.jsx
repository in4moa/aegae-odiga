import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { illustFor } from '../lib/illustrations.js'
import { ChevronRightIcon } from '../lib/icons.jsx'
import EventBadge from './EventBadge.jsx'
import LikeButton from './LikeButton.jsx'
import { CompanionIcon } from './CompanionIcons.jsx'

/**
 * 목록 카드 (v5: 오른쪽 ♡ 찜 버튼 — 카드 본문 버튼과 형제로 둬서 중첩 버튼을 피한다)
 */
export default function ListView({ places, mode, onSelect, emptyTitle, emptyHint, now, likedSet, onToggleLike }) {
  if (places.length === 0) {
    return (
      <div className="empty">
        <CompanionIcon id="baby_sulk" size={112} className="empty__illust" />
        <p className="empty__title">{emptyTitle || '조건에 맞는 곳이 아직 없어요'}</p>
        <p className="empty__hint">{emptyHint || '조건을 하나 풀거나 다른 동네를 골라 보세요.'}</p>
      </div>
    )
  }
  return (
    <div className="list">
      {places.map((place) => {
        const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
        const badges = placeBadges(place, mode).slice(0, 2)
        const liked = Boolean(likedSet && likedSet.has(place.id))
        return (
          <article
            key={place.id}
            className={`card ${liked ? 'is-liked' : ''}`}
            data-cat={place.category}
            style={{ '--cat': meta.color, '--cat-tint': meta.tint }}
          >
            <span className="card__stripe" aria-hidden="true" />

            <button type="button" className="card__open" onClick={() => onSelect(place.id)} aria-label={`${place.name} 상세보기`}>
              <span className="card__thumbwrap">
                <img className="card__thumb" src={illustFor(place.category)} alt="" />
              </span>
              <span className="card__body">
                <span className="card__top">
                  <span className="card__cat" style={{ background: meta.tint, color: meta.ink }}>
                    {meta.emoji} {meta.label}
                  </span>
                  <span className="card__region">{place.region}</span>
                </span>
                <span className="card__name">{place.name}</span>
                {place.event ? <EventBadge place={place} now={now} size="sm" /> : null}
                <span className="card__summary">{place.summary}</span>
                <span className="card__tags">
                  {badges.map((b) => (
                    <span key={b.key} className={`tag tag--${b.tone}`}>{b.label}</span>
                  ))}
                </span>
              </span>
              <span className="card__chev" aria-hidden="true"><ChevronRightIcon /></span>
            </button>

            <LikeButton
              size="md"
              className="card__like"
              liked={liked}
              name={place.name}
              onToggle={(e) => onToggleLike && onToggleLike(e, place.id)}
            />
          </article>
        )
      })}
    </div>
  )
}
