import { CATEGORY_META, placeBadges } from '../lib/badges.js'

export default function ListView({ places, onSelect, emptyHint }) {
  if (places.length === 0) {
    return <div className="empty">{emptyHint || '조건에 맞는 장소가 없어요.\n조건을 하나 풀어 보세요.'}</div>
  }
  return (
    <div className="list">
      {places.map((place) => {
        const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
        const badges = placeBadges(place).slice(0, 4)
        return (
          <button key={place.id} className="card" onClick={() => onSelect(place.id)}>
            <div className="card__top">
              <span className="card__cat" style={{ background: meta.tint, color: meta.ink }}>
                {meta.emoji} {meta.label}
              </span>
              <span className="card__region">{place.region}</span>
            </div>
            <h3 className="card__name">{place.name}</h3>
            <p className="card__summary">{place.summary}</p>
            <div className="badges badges--tight">
              {badges.map((b) => (
                <span key={b.key} className={`badge badge--${b.tone}`}>{b.label}</span>
              ))}
            </div>
          </button>
        )
      })}
    </div>
  )
}
