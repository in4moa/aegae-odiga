import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { MODE_META } from '../lib/modes.js'
import { illustFor } from '../lib/illustrations.js'
import { ChevronRightIcon } from '../lib/icons.jsx'
import EventBadge from './EventBadge.jsx'

/** 지도 아래에 살짝 떠 있는 현재 장소 미니 카드 */
export default function MiniCard({ place, mode, onOpen, now }) {
  if (!place) return null
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const tags = placeBadges(place, mode).slice(0, 2)

  return (
    <button
      type="button"
      className="mini"
      data-cat={place.category}
      style={{ '--cat': meta.color, '--cat-tint': meta.tint }}
      onClick={onOpen}
      aria-label={`${place.name} 상세보기`}
    >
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
  )
}
