import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { MODE_META } from '../lib/modes.js'
import { illustFor } from '../lib/illustrations.js'
import { ChevronRightIcon } from '../lib/icons.jsx'
import EventBadge from './EventBadge.jsx'
import LikeButton from './LikeButton.jsx'

/**
 * 지도 아래에 살짝 떠 있는 현재 장소 미니 카드 (v5: ♡ 찜 버튼 추가)
 * 버튼 안에 버튼을 넣지 않도록 카드 본문과 찜 버튼을 나란히 둔다.
 */
export default function MiniCard({ place, mode, onOpen, now, liked = false, onToggleLike }) {
  if (!place) return null
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const tags = placeBadges(place, mode).slice(0, 2)

  return (
    <div className="mini" data-cat={place.category} style={{ '--cat': meta.color, '--cat-tint': meta.tint }}>
      <button type="button" className="mini__main" onClick={onOpen} aria-label={`${place.name} 상세보기`}>
        <span className="mini__thumbwrap">
          <img className="mini__thumb" src={illustFor(place.category)} alt="" />
        </span>
        <span className="mini__body">
          <span className="mini__top">
            <span className="mini__cat" style={{ background: meta.tint, color: meta.ink }}>
              {meta.emoji} {meta.label}
            </span>
            {place.event ? (
              <EventBadge place={place} now={now} size="sm" />
            ) : mode !== 'both' ? (
              <span className="mini__mode" data-tone={mode}>{MODE_META[mode].sub}</span>
            ) : null}
          </span>
          <span className="mini__name">{place.name}</span>
          <span className="mini__tags">
            {tags.map((b) => (
              <span key={b.key} className={`tag tag--${b.tone}`}>{b.label}</span>
            ))}
          </span>
        </span>
        <span className="mini__go">
          상세보기
          <ChevronRightIcon />
        </span>
      </button>

      <LikeButton size="sm" className="mini__like" liked={liked} name={place.name} onToggle={onToggleLike} />
    </div>
  )
}
