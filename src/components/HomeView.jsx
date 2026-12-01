import { useMemo } from 'react'
import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { fitsMode, modeEyebrow } from '../lib/modes.js'
import { photoFor } from '../lib/photos.js'
import { eventRange, eventState } from '../lib/events.js'
import { CURATIONS, countCuration } from '../lib/curations.js'
import { pickSpotlight, spotlightLabel } from '../lib/spotlight.js'
import { rankPopular } from '../lib/popular.js'
import CompanionSwitch from './CompanionSwitch.jsx'
import LikeButton from './LikeButton.jsx'
import { CategoryGlyph, ChevronRightIcon, HeartLineIcon, MapTabIcon, SearchIcon } from '../lib/icons.jsx'

/** 홈 빠른 메뉴 — 6대 카테고리 */
const QUICK = [
  { id: 'cafe', label: '카페' },
  { id: 'restaurant', label: '식당' },
  { id: 'experience', label: '체험관' },
  { id: 'park', label: '공원' },
  { id: 'stay', label: '숙소' },
  { id: 'event', label: '지역행사' }
]

export default function HomeView({
  places,
  likedIds,
  likedSet,
  mode,
  now,
  onChangeMode,
  onToggleLike,
  onOpen,
  onCategory,
  onCuration,
  onSearch,
  onLiked,
  onGoMap,
  onGoList
}) {
  const spotlight = useMemo(() => pickSpotlight(places, now), [places, now])

  /* 빠른 메뉴 숫자는 지금 모드에서 실제로 열리는 곳 수 */
  const categoryCounts = useMemo(() => {
    const counts = {}
    for (const p of places) {
      if (!fitsMode(p, mode)) continue
      counts[p.category] = (counts[p.category] || 0) + 1
    }
    return counts
  }, [places, mode])

  const likeds = useMemo(
    () => likedIds.map((id) => places.find((p) => p.id === id)).filter(Boolean),
    [likedIds, places]
  )

  const curations = useMemo(
    () => CURATIONS.map((c) => ({ ...c, count: countCuration(places, c) })).filter((c) => c.count > 0),
    [places]
  )

  const popular = useMemo(() => rankPopular(places, { likedSet }), [places, likedSet])

  return (
    <div className="scroll home-scroll">
      <header className="home-top">
        <div className="home-top__row">
          <h1 className="home-top__brand">애개어디가</h1>
          <div className="home-top__actions">
            <button type="button" className="iconbtn" onClick={onSearch} aria-label="검색">
              <SearchIcon />
            </button>
            <button type="button" className="iconbtn" onClick={onLiked} aria-label="저장한 곳">
              <HeartLineIcon filled={likedIds.length > 0} />
              {likedIds.length > 0 && <span className="iconbtn__n">{likedIds.length}</span>}
            </button>
          </div>
        </div>

        <button type="button" className="home-search" onClick={onSearch}>
          <SearchIcon />
          <span>지역·장소를 검색해 보세요</span>
        </button>

        <CompanionSwitch mode={mode} onChange={onChangeMode} />
        <p className="home-top__note">{modeEyebrow(mode)} · {places.length}곳</p>
      </header>

      {/* 스포트라이트 — 추후 유료 광고·입점 슬롯 */}
      {spotlight.length > 0 && (
        <section className="home-sec" aria-label="이번 주 추천">
          <div className="home-sec__head">
            <h2 className="home-sec__title">이번 주 추천</h2>
            <button type="button" className="home-sec__more" onClick={onGoList}>
              전체 보기
            </button>
          </div>

          <div className="rail">
            {spotlight.map((p) => {
              const cat = CATEGORY_META[p.category] || CATEGORY_META.cafe
              const label = spotlightLabel(p, now)
              return (
                <article key={p.id} className="spot" data-cat={p.category}>
                  <div className="spot__visual">
                    <img className="spot__img" src={photoFor(p)} alt="" loading="lazy" />
                    <span className={`spot__badge spot__badge--${label.tone}`}>{label.text}</span>
                    <LikeButton
                      size="sm"
                      className="spot__like"
                      liked={likedSet.has(p.id)}
                      name={p.name}
                      onToggle={() => onToggleLike(p.id)}
                    />
                  </div>

                  <button type="button" className="spot__open" onClick={() => onOpen(p.id)} aria-label={`${p.name} 상세보기`}>
                    <span className="spot__cat">{cat.label}</span>
                    <span className="spot__name">{p.name}</span>
                    <span className="spot__line">{p.spotlight?.line || p.summary}</span>
                    <span className="spot__foot">
                      {p.region}
                      {p.event ? ` · ${eventRange(p.event)}` : ''}
                    </span>
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* 카테고리 */}
      <section className="home-sec" aria-label="카테고리">
        <div className="home-sec__head">
          <h2 className="home-sec__title">카테고리</h2>
        </div>

        <div className="quick">
          {QUICK.map((q) => {
            const cm = CATEGORY_META[q.id]
            if (!cm) return null
            return (
              <button
                key={q.id}
                type="button"
                className="quick__item"
                onClick={() => onCategory(q.id)}
                aria-label={`${q.label} ${categoryCounts[q.id] || 0}곳 보기`}
              >
                <span className="quick__ico">
                  <CategoryGlyph category={q.id} />
                </span>
                <span className="quick__label">{q.label}</span>
                <span className="quick__count">{categoryCounts[q.id] || 0}곳</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 저장한 곳 */}
      <section className="home-sec" aria-label="저장한 곳">
        <div className="home-sec__head">
          <h2 className="home-sec__title">저장한 곳</h2>
          {likeds.length > 0 && (
            <button type="button" className="home-sec__more" onClick={onLiked}>
              {likeds.length}곳 전체
            </button>
          )}
        </div>

        {likeds.length > 0 ? (
          <div className="rail rail--liked">
            {likeds.map((p) => {
              const cat = CATEGORY_META[p.category] || CATEGORY_META.cafe
              return (
                <article key={p.id} className="liked" data-cat={p.category}>
                  <button type="button" className="liked__open" onClick={() => onOpen(p.id)} aria-label={`${p.name} 상세보기`}>
                    <span className="liked__thumbwrap">
                      <img className="liked__thumb" src={photoFor(p)} alt="" loading="lazy" />
                    </span>
                    <span className="liked__body">
                      <span className="liked__cat">{cat.label}</span>
                      <span className="liked__name">{p.name}</span>
                      <span className="liked__region">{p.region}</span>
                    </span>
                  </button>
                  <LikeButton size="sm" className="liked__like" liked name={p.name} onToggle={() => onToggleLike(p.id)} />
                </article>
              )
            })}
          </div>
        ) : (
          <div className="likeempty">
            <div className="likeempty__text">
              <p className="likeempty__title">저장한 곳이 없어요</p>
              <p className="likeempty__hint">마음에 드는 곳의 하트를 눌러 두면 여기에 모입니다.</p>
            </div>
            <button type="button" className="likeempty__go" onClick={onGoMap}>
              <MapTabIcon /> 지도 보기
            </button>
          </div>
        )}
      </section>

      {/* 큐레이션 */}
      {curations.length > 0 && (
        <section className="home-sec" aria-label="큐레이션">
          <div className="home-sec__head">
            <h2 className="home-sec__title">큐레이션</h2>
          </div>

          <div className="curas">
            {curations.map((c) => (
              <button key={c.id} type="button" className="cura" onClick={() => onCuration(c)}>
                <span className="cura__ico" aria-hidden="true">
                  <img src={photoFor(places.find((p) => p.category === c.category)?.id)} alt="" loading="lazy" />
                </span>
                <span className="cura__body">
                  <span className="cura__title">{c.title}</span>
                  <span className="cura__note">{c.note}</span>
                </span>
                <span className="cura__count">
                  {c.count}곳
                  <ChevronRightIcon />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 인기 스팟 — 자체 리뷰·별점 없이 '대표 명소 + 내 저장'으로 세운다 */}
      {popular.length > 0 && (
        <section className="home-sec" aria-label="인기 스팟">
          <div className="home-sec__head">
            <h2 className="home-sec__title">인기 스팟</h2>
            <span className="home-sec__hint">공식 자료 확인</span>
          </div>

          <div className="popular">
            {popular.map((p) => {
              const cat = CATEGORY_META[p.category] || CATEGORY_META.cafe
              const tags = placeBadges(p, mode).slice(0, 2)
              return (
                <article key={p.id} className="pop" data-cat={p.category}>
                  <span className="pop__rank" aria-label={`${p.rank}번째`}>{p.rank}</span>

                  <button type="button" className="pop__open" onClick={() => onOpen(p.id)} aria-label={`${p.name} 상세보기`}>
                    <span className="pop__thumbwrap">
                      <img className="pop__thumb" src={photoFor(p)} alt="" loading="lazy" />
                    </span>
                    <span className="pop__body">
                      <span className="pop__top">
                        <span className="pop__name">{p.name}</span>
                        {p.likedNow && <span className="pop__mine">저장</span>}
                      </span>
                      <span className="pop__meta">
                        {cat.label} · {p.region}
                      </span>
                      <span className="pop__tags">
                        {tags.map((b) => (
                          <span key={b.key} className="tag">{b.label}</span>
                        ))}
                      </span>
                    </span>
                  </button>

                  <LikeButton
                    size="sm"
                    className="pop__like"
                    liked={likedSet.has(p.id)}
                    name={p.name}
                    onToggle={() => onToggleLike(p.id)}
                  />
                </article>
              )
            })}
          </div>
        </section>
      )}

      <p className="home-foot">공식 안내 기준 · 방문 전 영업 여부 확인</p>
    </div>
  )
}
