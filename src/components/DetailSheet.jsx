import { CATEGORY_META, kakaoLink, naverLink, placeBadges, CONFIDENCE_LABEL } from '../lib/badges.js'
import { illustFor } from '../lib/illustrations.js'
import { CompanionIcon } from './CompanionIcons.jsx'
import { MODE_META } from '../lib/modes.js'
import { eventFullRange, eventState } from '../lib/events.js'
import { CloseIcon, PhoneIcon, ClockIcon, CarIcon, RulerIcon, ShieldIcon, CalendarIcon, TicketIcon, PinIcon } from '../lib/icons.jsx'
import EventBadge from './EventBadge.jsx'
import LikeButton from './LikeButton.jsx'

export default function DetailSheet({ place, mode = 'both', closing = false, onClose, now, liked = false, onToggleLike }) {
  if (!place) return null
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const badges = placeBadges(place, mode)
  const evState = eventState(place, now)

  const babyCard = (
    <section key="baby" className={`petcard petcard--baby ${mode === 'dog' ? 'is-dim' : ''}`}>
      <CompanionIcon id="baby_happy" size={50} className="petcard__water" />
      <h3 className="petcard__head">아이와 함께</h3>
      <p className="petcard__body">{place.baby.note}</p>
    </section>
  )
  const dogCard = (
    <section key="dog" className={`petcard petcard--dog ${mode === 'baby' ? 'is-dim' : ''}`}>
      <CompanionIcon id="dog_happy" size={50} className="petcard__water" />
      <h3 className="petcard__head">반려견과 함께</h3>
      <p className="petcard__body">{place.dog.note}</p>
    </section>
  )
  const sections = mode === 'dog' ? [dogCard, babyCard] : [babyCard, dogCard]

  return (
    <div
      className={`sheet ${closing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${place.name} 상세`}
      data-cat={place.category}
      style={{ '--cat': meta.color, '--cat-tint': meta.tint, '--cat-ink': meta.ink }}
    >
      <div className="sheet__grip" aria-hidden="true"><span /></div>
      <div className="sheet__scroll">
        <div className="sheet__cover">
          <img src={illustFor(place.category)} alt="" />
          {/* v5 — 상단 헤더에 ♡ 찜 토글 (닫기 버튼 왼쪽) */}
          <LikeButton
            size="lg"
            className="sheet__like"
            liked={liked}
            name={place.name}
            onToggle={onToggleLike}
          />
          <button type="button" className="sheet__x" onClick={onClose} aria-label="닫기">
            <CloseIcon />
          </button>
          <span className="sheet__catbadge" style={{ background: 'rgba(255,255,255,.94)', color: meta.ink }}>
            {meta.emoji} {meta.label}
          </span>
        </div>

        <div className="sheet__head">
          <div className="sheet__titlerow">
            <h2 className="sheet__title">{place.name}</h2>
            {mode !== 'both' && (
              <span className="sheet__mode" data-tone={mode}>{MODE_META[mode].sub}</span>
            )}
          </div>
          <p className="sheet__region">{place.region} · {place.address}</p>
        </div>

        {place.event && (
          <section className={`eventcard eventcard--${evState?.status || 'upcoming'}`}>
            <div className="eventcard__head">
              <span className="eventcard__label">🎪 행사 기간</span>
              <EventBadge place={place} now={now} />
            </div>
            <p className="eventcard__period">{eventFullRange(place.event)}</p>
            <div className="eventcard__rows">
              <div className="eventrow">
                <span className="eventrow__ico"><PinIcon /></span>
                <span className="eventrow__text">
                  <span className="eventrow__k">장소</span>
                  <span className="eventrow__v">{place.event.venue}</span>
                </span>
              </div>
              <div className="eventrow">
                <span className="eventrow__ico"><TicketIcon /></span>
                <span className="eventrow__text">
                  <span className="eventrow__k">입장료</span>
                  <span className="eventrow__v">{place.event.fee}</span>
                </span>
              </div>
            </div>
          </section>
        )}

        <div className="badges">
          {badges.map((b) => (
            <span key={b.key} className={`badge badge--${b.tone}`}>{b.label}</span>
          ))}
        </div>

        <p className="sheet__summary">{place.summary}</p>

        <div className="rows">
          {place.event && (
            <div className="row">
              <span className="row__ico"><CalendarIcon /></span>
              <span className="row__text">
                <span className="row__k">운영 시간</span>
                <span className="row__v">{place.hours}</span>
              </span>
            </div>
          )}
          {!place.event && (
            <div className="row">
              <span className="row__ico"><ClockIcon /></span>
              <span className="row__text">
                <span className="row__k">영업시간</span>
                <span className="row__v">{place.hours}</span>
              </span>
            </div>
          )}
          <div className="row">
            <span className="row__ico"><CarIcon /></span>
            <span className="row__text">
              <span className="row__k">주차</span>
              <span className="row__v">{place.parking}</span>
            </span>
          </div>
          <div className="row">
            <span className="row__ico"><RulerIcon /></span>
            <span className="row__text">
              <span className="row__k">반려견 크기</span>
              <span className="row__v">{place.dog.sizeLimit}</span>
            </span>
          </div>
          <div className="row">
            <span className="row__ico"><ShieldIcon /></span>
            <span className="row__text">
              <span className="row__k">확인 근거</span>
              <span className="row__v">{CONFIDENCE_LABEL[place.confidence] || '확인'}</span>
            </span>
          </div>
        </div>

        <div className="petcards">{sections}</div>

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
            <p className="verified">최종 확인 {place.verifiedAt}</p>
          </section>
        )}
      </div>

      <div className="sheet__actions">
        <a className="btn btn--kakao" href={kakaoLink(place)} target="_blank" rel="noreferrer noopener">
          카카오맵 길찾기
        </a>
        <a className="btn btn--naver" href={naverLink(place)} target="_blank" rel="noreferrer noopener">
          네이버지도
        </a>
        {place.phone && place.phone !== '미확인' ? (
          <a className="btn btn--ghost" href={`tel:${place.phone.replace(/[^0-9+]/g, '')}`} aria-label="전화">
            <PhoneIcon />
          </a>
        ) : (
          <button className="btn btn--ghost" disabled aria-label="전화">
            <PhoneIcon />
          </button>
        )}
      </div>
    </div>
  )
}
