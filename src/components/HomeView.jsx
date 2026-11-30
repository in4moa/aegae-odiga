import { useMemo } from 'react'
import { CATEGORY_META, placeBadges } from '../lib/badges.js'
import { MODE_META, fitsMode, modeEyebrow } from '../lib/modes.js'
import { illustFor } from '../lib/illustrations.js'
import { eventRange, eventState, todayISO } from '../lib/events.js'
import { CURATIONS, countCuration } from '../lib/curations.js'
import { pickSpotlight, spotlightLabel } from '../lib/spotlight.js'
import { rankPopular } from '../lib/popular.js'
import CompanionSwitch from './CompanionSwitch.jsx'
import LikeButton from './LikeButton.jsx'
import { CompanionIcon, CompanionIconRow } from './CompanionIcons.jsx'
import { CategoryGlyph, ChevronRightIcon, HeartLineIcon, MapTabIcon, SearchIcon } from '../lib/icons.jsx'

/** 홈 빠른 메뉴 — 6대 카테고리. 카테고리 고유 색은 CATEGORY_META 를 그대로 쓴다. */
const QUICK = [
  { id: 'cafe', label: '카페' },
  { id: 'restaurant', label: '식당' },
  { id: 'experience', label: '체험관' },
  { id: 'park', label: '공원' },
  { id: 'stay', label: '숙소' },
  { id: 'event', label: '지역행사' }
]

const KO_WEEKDAY = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']

/** 한국 시간 기준 오늘 날짜와 인사말 */
function koreanToday(now = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
    const hour = Number(
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', hour12: false }).format(now)
    )
    return { date: fmt.format(now), hour: Number.isFinite(hour) ? hour : 12 }
  } catch {
    return { date: `${now.getMonth() + 1}월 ${now.getDate()}일 ${KO_WEEKDAY[now.getDay()]}`, hour: now.getHours() }
  }
}

const greeting = (hour) => (hour < 11 ? '좋은 아침이에요' : hour < 17 ? '좋은 오후예요' : '좋은 저녁이에요')

export default function HomeView({
  places,
  likedIds,
  likedSet,
  mode,
  now,
  onChangeMode,
  onModePop,
  onToggleLike,
  onOpen,
  onCategory,
  onCuration,
  onGoMap,
  popFromEvent
}) {
  const { date, hour } = useMemo(() => koreanToday(now), [now])
  const today = todayISO(now)
  const modeInfo = MODE_META[mode] || MODE_META.both

  const spotlight = useMemo(() => pickSpotlight(places, now), [places, now])

  /* 빠른 메뉴 숫자는 지금 모드에서 실제로 열리는 곳 수 — 누르면 전국 기준으로 목록이 열린다 */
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

  /* 많이 찾는 대표 스팟 — 대표 명소 + 이 기기에서 찜한 곳. 별점·리뷰 수는 만들지 않는다. */
  const popular = useMemo(() => rankPopular(places, { likedSet }), [places, likedSet])

  const eventSoon = spotlight.find((p) => p.event && eventState(p, now)?.status !== 'ended')

  return (
    <div className="scroll home-scroll">
      {/* ① 웰컴 헤더 + 3단 동반 모드 */}
      <header className="home-hero">
        <div className="home-hero__strip">
          <span className="home-hero__brand">
            <CompanionIconRow ids={['baby_happy', 'dog_happy']} size={22} />
            애개어디가
          </span>
          <span className="home-hero__date">{date}</span>
        </div>

        <p className="home-hero__greet">{greeting(hour)}</p>

        <div className="home-hero__main">
          <div className="home-hero__text">
            <h1 className="home-hero__title">
              오늘은 누구랑
              <br />
              나들이 갈까요?
            </h1>
            <p className="home-hero__sub">
              검증해 둔 {places.length}곳에서 <strong>{modeEyebrow(mode)}</strong> 곳만 골라 드려요.
            </p>
          </div>

          <div className="home-hero__pets" aria-hidden="true">
            <CompanionIcon id="baby_happy" size={88} className="home-hero__pet home-hero__pet--baby" />
            <CompanionIcon id="dog_heart" size={72} className="home-hero__pet home-hero__pet--dog" />
          </div>
        </div>

        <CompanionSwitch mode={mode} onChange={onChangeMode} onPop={onModePop} />
      </header>

      {/* ② 메인 스포트라이트 (추후 유료 광고·입점 슬롯) */}
      {spotlight.length > 0 && (
        <section className="home-sec" aria-label="오늘의 스포트라이트">
          <div className="home-sec__head">
            <h2 className="home-sec__title">오늘의 스포트라이트</h2>
            <span className="home-sec__hint">옆으로 넘겨 보세요</span>
          </div>

          <div className="rail">
            {spotlight.map((p, i) => {
              const cat = CATEGORY_META[p.category] || CATEGORY_META.cafe
              const label = spotlightLabel(p, now)
              return (
                <article
                  key={p.id}
                  className="spot"
                  data-cat={p.category}
                  style={{ '--cat': cat.color, '--cat-tint': cat.tint, '--cat-ink': cat.ink }}
                >
                  <div className="spot__visual">
                    <img
                      className="spot__img"
                      src={illustFor(p.category)}
                      alt=""
                      style={{ objectPosition: ['50% 42%', '16% 58%', '86% 34%'][i % 3] }}
                    />
                    <span className={`spot__badge spot__badge--${label.tone}`}>{label.text}</span>
                    <LikeButton
                      size="sm"
                      className="spot__like"
                      liked={likedSet.has(p.id)}
                      name={p.name}
                      onToggle={(e) => onToggleLike(e, p.id)}
                    />
                  </div>

                  <button type="button" className="spot__open" onClick={() => onOpen(p.id)} aria-label={`${p.name} 상세보기`}>
                    <span className="spot__cat">
                      {cat.emoji} {cat.label}
                    </span>
                    <span className="spot__name">{p.name}</span>
                    <span className="spot__line">{p.spotlight?.line || p.summary}</span>
                    <span className="spot__foot">
                      {p.region}
                      {p.event ? ` · ${eventRange(p.event)}` : ''}
                      <ChevronRightIcon />
                    </span>
                  </button>
                </article>
              )
            })}
          </div>

          {eventSoon && (
            <p className="home-sec__foot">
              행사 기간은 {today.replace(/-/g, '.')} 기준이에요. 방문 전 공식 안내를 한 번 더 확인해 주세요.
            </p>
          )}
        </section>
      )}

      {/* ③ 6대 카테고리 둥근 빠른 메뉴 */}
      <section className="home-sec" aria-label="카테고리로 찾기">
        <div className="home-sec__head">
          <h2 className="home-sec__title">어디로 갈까요?</h2>
          <span className="home-sec__hint">6가지로 바로 찾기</span>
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
                style={{ '--cat': cm.color, '--cat-tint': cm.tint, '--cat-ink': cm.ink }}
                onClick={(e) => {
                  popFromEvent(e, modeInfo.loveChars)
                  onCategory(q.id)
                }}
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

      {/* ④ 내가 찜한 곳 */}
      <section className="home-sec" aria-label="내가 찜한 곳">
        <div className="home-sec__head">
          <h2 className="home-sec__title">
            <span className="home-sec__heart" aria-hidden="true">
              <HeartLineIcon filled />
            </span>
            내가 찜한 곳
          </h2>
          {likeds.length > 0 && <span className="home-sec__hint">{likeds.length}곳</span>}
        </div>

        {likeds.length > 0 ? (
          <div className="rail rail--liked">
            {likeds.map((p) => {
              const cat = CATEGORY_META[p.category] || CATEGORY_META.cafe
              return (
                <article
                  key={p.id}
                  className="liked"
                  data-cat={p.category}
                  style={{ '--cat': cat.color, '--cat-tint': cat.tint, '--cat-ink': cat.ink }}
                >
                  <button type="button" className="liked__open" onClick={() => onOpen(p.id)} aria-label={`${p.name} 상세보기`}>
                    <span className="liked__thumbwrap">
                      <img className="liked__thumb" src={illustFor(p.category)} alt="" />
                    </span>
                    <span className="liked__body">
                      <span className="liked__cat">
                        {cat.emoji} {cat.label}
                      </span>
                      <span className="liked__name">{p.name}</span>
                      <span className="liked__region">{p.region}</span>
                    </span>
                  </button>
                  <LikeButton
                    size="sm"
                    className="liked__like"
                    liked
                    name={p.name}
                    onToggle={(e) => onToggleLike(e, p.id)}
                  />
                </article>
              )
            })}
          </div>
        ) : (
          <div className="likeempty">
            <span className="likeempty__pets" aria-hidden="true">
              <CompanionIcon id="baby_surprise" size={66} className="likeempty__pet likeempty__pet--baby" />
              <CompanionIcon id="dog_heart" size={56} className="likeempty__pet likeempty__pet--dog" />
            </span>
            <p className="likeempty__title">아직 찜한 곳이 없어요</p>
            <p className="likeempty__hint">
              마음에 드는 곳의 <strong>♡</strong>를 눌러
              <br />
              나들이 코스를 모아보세요
            </p>
            <button type="button" className="likeempty__go" onClick={onGoMap}>
              <MapTabIcon /> 지도에서 둘러보기
            </button>
          </div>
        )}
      </section>

      {/* ⑤ 테마 큐레이션 */}
      {curations.length > 0 && (
        <section className="home-sec" aria-label="테마로 골라보기">
          <div className="home-sec__head">
            <h2 className="home-sec__title">테마로 골라보기</h2>
            <span className="home-sec__hint">상황에 맞춰 한 번에</span>
          </div>

          <div className="curas">
            {curations.map((c) => (
              <button
                key={c.id}
                type="button"
                className="cura"
                style={{ '--cura': c.color, '--cura-tint': c.tint, '--cura-ink': c.ink }}
                onClick={(e) => {
                  popFromEvent(e, modeInfo.loveChars)
                  onCuration(c)
                }}
              >
                <span className="cura__ico" aria-hidden="true">
                  <img src={illustFor(c.category)} alt="" />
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

      {/* ⑥ 많이 찾는 대표 스팟 — 자체 리뷰·별점 없이 '대표 명소 + 내 찜'으로 세운다 */}
      {popular.length > 0 && (
        <section className="home-sec" aria-label="많이 찾는 대표 스팟">
          <div className="home-sec__head">
            <h2 className="home-sec__title">많이 찾는 대표 스팟</h2>
            <span className="home-sec__hint">{popular.length}곳</span>
          </div>

          <div className="popular">
            {popular.map((p) => {
              const cat = CATEGORY_META[p.category] || CATEGORY_META.cafe
              const tags = placeBadges(p, mode).slice(0, 2)
              return (
                <article
                  key={p.id}
                  className="pop"
                  data-cat={p.category}
                  style={{ '--cat': cat.color, '--cat-tint': cat.tint, '--cat-ink': cat.ink }}
                >
                  <span className={`pop__rank ${p.rank <= 3 ? 'is-top' : ''}`} aria-label={`${p.rank}번째`}>
                    {p.rank}
                  </span>

                  <button type="button" className="pop__open" onClick={() => onOpen(p.id)} aria-label={`${p.name} 상세보기`}>
                    <span className="pop__thumbwrap">
                      <img className="pop__thumb" src={illustFor(p.category)} alt="" />
                    </span>
                    <span className="pop__body">
                      <span className="pop__top">
                        <span className="pop__cat">
                          {cat.emoji} {cat.label}
                        </span>
                        <span className="pop__region">{p.region}</span>
                        {p.likedNow && <span className="pop__mine">찜</span>}
                      </span>
                      <span className="pop__name">{p.name}</span>
                      <span className="pop__tags">
                        {tags.map((b) => (
                          <span key={b.key} className={`tag tag--${b.tone}`}>{b.label}</span>
                        ))}
                      </span>
                    </span>
                  </button>

                  <LikeButton
                    size="sm"
                    className="pop__like"
                    liked={likedSet.has(p.id)}
                    name={p.name}
                    onToggle={(e) => onToggleLike(e, p.id)}
                  />
                </article>
              )
            })}
          </div>

          <p className="home-sec__foot">
            별점·리뷰 수는 아직 없어요. 공식·관광공사 자료로 확인된 <strong>대표 명소</strong>를 세우고,
            찜한 곳은 위로 올려 두었어요.
          </p>
        </section>
      )}

      <p className="home-foot">
        <SearchIcon />
        지도·목록 탭에서 지역과 조건을 함께 좁힐 수 있어요.
      </p>    </div>
  )
}
