import { CATEGORY_META, kakaoLink, naverLink, placeBadges, CONFIDENCE_LABEL } from '../lib/badges.js'
import { PhoneIcon } from '../lib/icons.jsx'

export default function DetailSheet({ place, onClose }) {
  if (!place) return null
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const badges = placeBadges(place)

  return (
    <div className="sheet" role="dialog" aria-label={`${place.name} 상세`}>
      <button className="sheet__grip" onClick={onClose} aria-label="닫기">
        <span />
      </button>

      <div className="sheet__scroll">
        <div className="sheet__head">
          <div className="sheet__cat" style={{ background: meta.tint, color: meta.ink }}>
            {meta.emoji} {meta.label}
          </div>
          <h2 className="sheet__title">{place.name}</h2>
          <p className="sheet__region">{place.region} · {place.address}</p>
        </div>

        <div className="badges" style={{ marginTop: 10 }}>
          {badges.map((b) => (
            <span key={b.key} className={`badge badge--${b.tone}`}>{b.label}</span>
          ))}
        </div>

        <p className="sheet__summary">{place.summary}</p>

        <div className="info-grid">
          <div className="info">
            <span className="info__k">영업시간</span>
            <span className="info__v">{place.hours}</span>
          </div>
          <div className="info">
            <span className="info__k">주차</span>
            <span className="info__v">{place.parking}</span>
          </div>
          <div className="info">
            <span className="info__k">반려견 크기</span>
            <span className="info__v">{place.dog.sizeLimit}</span>
          </div>
          <div className="info">
            <span className="info__k">확인 근거</span>
            <span className="info__v">{CONFIDENCE_LABEL[place.confidence] || '확인'}</span>
          </div>
        </div>

        <section className="block">
          <h3 className="block__title">👶 아이와 함께</h3>
          <p className="block__body">{place.baby.note}</p>
        </section>

        <section className="block">
          <h3 className="block__title">🐶 반려견과 함께</h3>
          <p className="block__body">{place.dog.note}</p>
        </section>

        {place.sources?.length > 0 && (
          <section className="block block--quiet">
            <h3 className="block__title">확인한 자료</h3>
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
