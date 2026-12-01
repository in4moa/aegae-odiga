import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { photoFor } from '../lib/photos.js'
import { ChevronRightIcon } from '../lib/icons.jsx'
import EventBadge from './EventBadge.jsx'
import LikeButton from './LikeButton.jsx'

/**
 * 지도 아래에 붙는 현재 장소 카드.
 * 버튼 안에 버튼을 넣지 않도록 카드 본문과 찜 버튼을 나란히 둔다.
 */
export default function MiniCard({ place, mode, onOpen, now, liked = false, onToggleLike }) {
  if (!place) return null
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const tags = placeBadges(place, mode).slice(0, 2)

  return (
    <div className="mini">
      <button type="button" className="mini__main" onClick={onOpen} aria-label={`${place.name} 상세보기`}>
        <span className="mini__thumbwrap">
          <img className="mini__thumb" src={photoFor(place)} alt="" />
        </span>
        <span className="mini__body">
          <span className="mini__name">{place.name}</span>
          <span className="mini__meta">
            {meta.label} · {place.region}
          </span>
          <span className="mini__tags">
            {place.event ? (
              <EventBadge place={place} now={now} size="sm" />
            ) : (
              tags.map((b) => (
                <span key={b.key} className="tag">{b.label}</span>
              ))
            )}
          </span>
        </span>
        <span className="mini__go" aria-hidden="true">
          <ChevronRightIcon />
        </span>
      </button>

      <LikeButton size="sm" className="mini__like" liked={liked} name={place.name} onToggle={onToggleLike} />
    </div>
  )
}
