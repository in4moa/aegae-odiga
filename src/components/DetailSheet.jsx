import { CATEGORY_META, kakaoLink, naverLink, placeBadges, CONFIDENCE_LABEL } from '../lib/badges.js'
import { photoFor, photoCredit } from '../lib/photos.js'
import { MODE_META } from '../lib/modes.js'
import { eventFullRange, eventState } from '../lib/events.js'
import { CloseIcon, PhoneIcon } from '../lib/icons.jsx'
import EventBadge from './EventBadge.jsx'
import LikeButton from './LikeButton.jsx'

export default function DetailSheet({ place, mode = 'both', closing = false, onClose, now, liked = false, onToggleLike }) {
  if (!place) return null
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const badges = placeBadges(place, mode)
  const evState = eventState(place, now)
  const credit = photoCredit(place)

  const petSections = [
    {
      key: 'baby',
      head: '아이 동반',
      body: place.baby.note,
      dim: mode === 'dog'
    },
    {
      key: 'dog',
      head: '반려견 동반',
      body: place.dog.note,
      dim: mode === 'baby'
    }
  ].sort((a, b) => (mode === 'dog' ? (a.key === 'dog' ? -1 : 1) : 0))

  return (
    <div
      className={`sheet ${closing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${place.name} 상세`}
    >
      <div className="sheet__grip" aria-hidden="true"><span /></div>
      <div className="sheet__scroll">
        <div className="sheet__cover">
          <img src={photoFor(place)} alt="" />
          <LikeButton size="lg" className="sheet__like" liked={liked} name={place.name} onToggle={onToggleLike} />
          <button type="button" className="sheet__x" onClick={onClose} aria-label="닫기">
            <CloseIcon />
          </button>
        </div>

        <div className="sheet__head">
          <span className="sheet__cat">{meta.label}</span>
          <div className="sheet__titlerow">
            <h2 className="sheet__title">{place.name}</h2>
            {mode !== 'both' && <span className="sheet__mode">{MODE_META[mode].short}</span>}
          </div>
          <p className="sheet__region">{place.region} · {place.address}</p>
        </div>

        <p className="sheet__summary">{place.summary}</p>

        <div className="badges">
          {badges.map((b) => (
            <span key={b.key} className="tag">{b.label}</span>
          ))}
        </div>

        {place.event && (
          <section className="eventcard">
            <div className="eventcard__head">
              <span className="eventcard__label">행사 기간</span>
              <EventBadge place={place} now={now} />
            </div>
            <p className="eventcard__period">{eventFullRange(place.event)}</p>
            <div className="eventcard__rows">
              <div className="eventrow">
                <span className="eventrow__k">장소</span>
                <span className="eventrow__v">{place.event.venue}</span>
              </div>
              <div className="eventrow">
                <span className="eventrow__k">입장료</span>
                <span className="eventrow__v">{place.event.fee}</span>
              </div>
            </div>
          </section>
        )}

        <dl className="rows">
          <div className="row">
            <dt>{place.event ? '운영 시간' : '영업시간'}</dt>
            <dd>{place.hours}</dd>
          </div>
          <div className="row">
            <dt>주차</dt>
            <dd>{place.parking}</dd>
          </div>
          <div className="row">
            <dt>반려견 크기</dt>
            <dd>{place.dog.sizeLimit}</dd>
          </div>
          <div className="row">
            <dt>확인 근거</dt>
            <dd>{CONFIDENCE_LABEL[place.confidence] || '확인'}</dd>
          </div>
          {place.phone && place.phone !== '미확인' && (
            <div className="row">
              <dt>전화</dt>
              <dd>{place.phone}</dd>
            </div>
          )}
        </dl>

        <div className="petcards">
          {petSections.map((s) => (
            <section key={s.key} className={`petcard ${s.dim ? 'is-dim' : ''}`}>
              <h3 className="petcard__head">{s.head}</h3>
              <p className="petcard__body">{s.body}</p>
            </section>
          ))}
        </div>

        {place.sources?.length > 0 && (
          <section className="sources-card">
            <h3 className="sources-card__title">확인한 자료</h3>
            <ul className="sources">
              {place.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer noopener">{s.label}</a>
                </li>
              ))}
            </ul>
            <p className="verified">
              최종 확인 {place.verifiedAt}
              {credit ? ` · 사진 ${credit.artist} (${credit.license.toUpperCase()})` : ''}
            </p>
          </section>
        )}
      </div>

      <div className="sheet__actions">
        <a className="btn btn--primary" href={kakaoLink(place)} target="_blank" rel="noreferrer noopener">
          카카오맵 길찾기
        </a>
        <a className="btn btn--ghost" href={naverLink(place)} target="_blank" rel="noreferrer noopener">
          네이버지도
        </a>
        {place.phone && place.phone !== '미확인' ? (
          <a className="btn btn--icon" href={`tel:${place.phone.replace(/[^0-9+]/g, '')}`} aria-label="전화">
            <PhoneIcon />
          </a>
        ) : (
          <button className="btn btn--icon" disabled aria-label="전화">
            <PhoneIcon />
          </button>
        )}
      </div>
    </div>
  )
}
