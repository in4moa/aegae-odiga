import { useEffect, useMemo, useRef, useState } from 'react'
import data from './data/places.json'
import MapView from './components/MapView.jsx'
import ListView from './components/ListView.jsx'
import DetailSheet from './components/DetailSheet.jsx'
import ReportForm from './components/ReportForm.jsx'
import CompanionSwitch from './components/CompanionSwitch.jsx'
import FilterPanel from './components/FilterPanel.jsx'
import MiniCard from './components/MiniCard.jsx'
import HomeView from './components/HomeView.jsx'
import { useEmojiPop, EmojiPopLayer } from './components/EmojiPop.jsx'
import { CompanionIcon, CompanionIconRow } from './components/CompanionIcons.jsx'
import { CATEGORY_META, matchesCondition } from './lib/badges.js'
import { MODE_META, conditionsForMode, fitsMode, modeEyebrow } from './lib/modes.js'
import { useLikes } from './lib/likes.js'
import { HeartLineIcon, SearchIcon, LocateIcon, SlidersIcon, HomeTabIcon, MapTabIcon, ListTabIcon, PencilTabIcon } from './lib/icons.jsx'

const { meta, places } = data

const REGION_LABEL = { all: '전국' }

export default function App() {
  const [tab, setTab] = useState('home') // home | map | list | report
  const [mode, setMode] = useState('both') // both | baby | dog
  const [regionGroup, setRegionGroup] = useState('busan')
  const [category, setCategory] = useState('all')
  const [conditions, setConditions] = useState([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [onlyLiked, setOnlyLiked] = useState(false)
  const [userPos, setUserPos] = useState(null)
  const [now] = useState(() => new Date())
  const closeTimer = useRef(null)
  const { pops, popAt, popFromEvent } = useEmojiPop()
  const { ids: likedIds, set: likedSet, toggle: toggleLike } = useLikes()
  const modeInfo = MODE_META[mode]

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const modePool = useMemo(() => places.filter((p) => fitsMode(p, mode)), [mode])

  const filtered = useMemo(() => {
    const q = query.trim()
    return modePool.filter((p) => {
      if (regionGroup !== 'all' && p.regionGroup !== regionGroup) return false
      if (category !== 'all' && p.category !== category) return false
      if (conditions.length && !conditions.every((c) => matchesCondition(p, c))) return false
      if (q && !(p.name.includes(q) || p.region.includes(q) || p.address.includes(q))) return false
      return true
    })
  }, [modePool, regionGroup, category, conditions, query])

  /* 목록 탭 '찜한 곳만 보기' — 지도는 필터 그대로 두고 목록에서만 좁힌다 */
  const listed = useMemo(
    () => (onlyLiked ? filtered.filter((p) => likedSet.has(p.id)) : filtered),
    [filtered, onlyLiked, likedSet]
  )

  const selected = places.find((p) => p.id === selectedId) || null
  const miniPlace = filtered.find((p) => p.id === selectedId) || filtered[0] || null

  const toggleCondition = (id) =>
    setConditions((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))

  const changeMode = (next) => {
    setMode(next)
    const allowed = new Set(conditionsForMode(next).map((c) => c.id))
    setConditions((prev) => prev.filter((c) => allowed.has(c)))
    setSelectedId(null)
  }

  const openSheet = (id) => {
    clearTimeout(closeTimer.current)
    setClosing(false)
    setSelectedId(id)
    setSheetOpen(true)
  }

  /* 상세를 닫아도 고른 핀은 그대로 남는다 — 지도 위에 캐릭터 배지가 계속 붙어 있게 */
  const closeSheet = () => {
    setClosing(true)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      setSheetOpen(false)
      setClosing(false)
    }, 200)
  }

  const goTab = (next) => {
    clearTimeout(closeTimer.current)
    setSheetOpen(false)
    setClosing(false)
    setTab(next)
  }

  const pick = (id) => {
    setTab('map')
    openSheet(id)
  }

  /* v4.1 — 핀을 누르면 그 좌표에서 현재 모드 캐릭터가 톡 튀어오른다 */
  const openSheetAt = (id, pos) => {
    if (pos) popAt(pos.x, pos.y, modeInfo.pinPopChars)
    openSheet(id)
  }

  /**
   * ❤️ 찜 토글 — 담을 때만 강아지 하트 스티커가 그 자리에서 톡.
   * (해제할 때는 조용히 꺼진다)
   */
  const onToggleLike = (e, id) => {
    const wasLiked = likedSet.has(id)
    toggleLike(id)
    if (!wasLiked) popFromEvent(e, ['dog_heart'])
  }

  /* 홈 빠른 메뉴 — 카테고리 하나만 걸고 목록으로. 지금 지역에 결과가 없으면 전국으로 넓힌다. */
  const goCategory = (catId) => {
    setCategory(catId)
    setConditions([])
    setQuery('')
    setOnlyLiked(false)
    setFiltersOpen(false)
    setSelectedId(null)
    clearTimeout(closeTimer.current)
    setSheetOpen(false)
    setClosing(false)
    const inRegion = places.filter(
      (p) => fitsMode(p, mode) && p.category === catId && (regionGroup === 'all' || p.regionGroup === regionGroup)
    )
    if (inRegion.length === 0) setRegionGroup('all')
    setTab('list')
  }

  /* 홈 테마 큐레이션 — 카드에 적힌 조건 그대로 목록을 연다(모드·지역은 전체로 풀어 숫자와 일치시킨다) */
  const goCuration = (curation) => {
    setMode('both')
    setRegionGroup('all')
    setCategory(curation.category || 'all')
    setConditions(curation.conditions || [])
    setQuery('')
    setOnlyLiked(false)
    setFiltersOpen(false)
    setSelectedId(null)
    clearTimeout(closeTimer.current)
    setSheetOpen(false)
    setClosing(false)
    setTab('list')
  }

  const toggleOnlyLiked = (e) => {
    if (!onlyLiked) popFromEvent(e, ['dog_heart'])
    setOnlyLiked((v) => !v)
  }

  const locate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserPos(null),
      { timeout: 6000 }
    )
  }

  const showSearch = tab === 'map' || tab === 'list'
  const likedOnlyEmptyTitle = likedIds.length
    ? '지금 고른 지역·조건엔 찜한 곳이 없어요'
    : '아직 찜한 곳이 없어요'

  return (
    <div className="app" data-mode={mode} data-tab={tab}>
      {tab !== 'home' && (
        <header className="appbar">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              <CompanionIcon id="baby_happy" size={31} className="brand__pet brand__pet--baby" />
              <CompanionIcon id="dog_happy" size={25} className="brand__pet brand__pet--dog" />
            </span>
            <div className="brand__text">
              <h1 className="brand__name">애개어디가</h1>
              <p className="brand__sub">아이와 반려견, 둘 다 데리고</p>
            </div>
          </div>

          {showSearch && (
            <>
              <div className="searchrow">
                <div className="searchbar">
                  <span className="searchbar__icon"><SearchIcon /></span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="지역·이름으로 찾기"
                    aria-label="장소 검색"
                  />
                  {query && (
                    <button className="searchbar__clear" onClick={() => setQuery('')} aria-label="지우기">×</button>
                  )}
                </div>
                <button
                  type="button"
                  className={`filterBtn ${filtersOpen ? 'is-open' : ''} ${conditions.length ? 'has-on' : ''}`}
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-label={filtersOpen ? '조건 필터 접기' : '조건 필터 열기'}
                  aria-expanded={filtersOpen}
                >
                  <SlidersIcon />
                  {conditions.length > 0 && <span className="filterBtn__count">{conditions.length}</span>}
                </button>
              </div>

              <CompanionSwitch
                mode={mode}
                onChange={changeMode}
                onPop={(e, next) => popFromEvent(e, MODE_META[next].popChars)}
              />

              <FilterPanel
                open={filtersOpen}
                mode={mode}
                conditions={conditions}
                onToggle={toggleCondition}
                onReset={() => setConditions([])}
              />

              <div className="chips" role="group" aria-label="지역과 카테고리 고르기">
                {meta.regionGroups.map((r) => (
                  <button
                    key={r.id}
                    className={`chip ${regionGroup === r.id ? 'is-on' : ''}`}
                    onClick={(e) => {
                      popFromEvent(e, modeInfo.popChars)
                      setRegionGroup(r.id)
                    }}
                    aria-pressed={regionGroup === r.id}
                  >
                    {REGION_LABEL[r.id] || r.label}
                  </button>
                ))}
                <span className="chips__divider" aria-hidden="true" />
                {meta.categories.map((c) => {
                  const cm = CATEGORY_META[c.id]
                  return (
                    <button
                      key={c.id}
                      className={`chip chip--cat ${category === c.id ? 'is-on' : ''}`}
                      style={cm ? { '--cat': cm.color, '--cat-tint': cm.tint, '--cat-ink': cm.ink } : undefined}
                      onClick={(e) => {
                        popFromEvent(e, modeInfo.loveChars)
                        setCategory(c.id)
                      }}
                      aria-pressed={category === c.id}
                    >
                      <span aria-hidden="true">{c.emoji}</span> {c.label}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </header>
      )}

      <div className="stage">
        {tab === 'home' && (
          <HomeView
            places={places}
            likedIds={likedIds}
            likedSet={likedSet}
            mode={mode}
            now={now}
            onChangeMode={changeMode}
            onModePop={(e, next) => popFromEvent(e, MODE_META[next].popChars)}
            onToggleLike={onToggleLike}
            onOpen={openSheet}
            onCategory={goCategory}
            onCuration={goCuration}
            onGoMap={() => goTab('map')}
            popFromEvent={popFromEvent}
          />
        )}

        {tab === 'map' && (
          <div className="map-wrap">
            <MapView
              places={filtered}
              selectedId={selected?.id || null}
              onSelect={openSheetAt}
              userPos={userPos}
              mode={mode}
            />

            <div className="map-count" data-tone={mode}>
              <span className="map-count__emoji" aria-hidden="true">
                <CompanionIconRow ids={modeInfo.chars} size={16} />
              </span>
              <strong>{filtered.length}곳</strong>
              <em>· {modeInfo.sub}</em>
            </div>

            <button type="button" className="fab" onClick={locate} aria-label="내 위치로">
              <LocateIcon />
            </button>

            {miniPlace ? (
              <MiniCard
                place={miniPlace}
                mode={mode}
                now={now}
                liked={likedSet.has(miniPlace.id)}
                onToggleLike={(e) => onToggleLike(e, miniPlace.id)}
                onOpen={() => openSheet(miniPlace.id)}
              />
            ) : (
              <div className="mini mini--empty">
                <span className="mini__empty-text">이 동네엔 아직 없어요. 다른 동네를 골라 보세요.</span>
              </div>
            )}
          </div>
        )}

        {tab === 'list' && (
          <div className="scroll">
            <div className="list-tools">
              <button
                type="button"
                className={`likepill ${onlyLiked ? 'is-on' : ''}`}
                onClick={toggleOnlyLiked}
                aria-pressed={onlyLiked}
              >
                <HeartLineIcon filled={onlyLiked} />
                찜한 곳만 보기
                {likedIds.length > 0 && <span className="likepill__n">{likedIds.length}</span>}
              </button>
            </div>

            <div className="list-head">
              <p className="list-head__eyebrow">{onlyLiked ? '내가 찜한 곳' : modeEyebrow(mode)}</p>
              <h2 className="list-head__title">
                <span>{listed.length}곳</span> {onlyLiked ? '담아 뒀어요' : '골라봤어요'}
              </h2>
            </div>

            <ListView
              places={listed}
              mode={mode}
              now={now}
              likedSet={likedSet}
              onToggleLike={onToggleLike}
              onSelect={pick}
              emptyTitle={
                onlyLiked
                  ? likedOnlyEmptyTitle
                  : mode === 'baby'
                    ? '이 동네엔 애기랑 갈 곳이 아직 없어요'
                    : mode === 'dog'
                      ? '이 동네엔 강아지랑 갈 곳이 아직 없어요'
                      : '조건에 맞는 곳이 아직 없어요'
              }
              emptyHint={
                onlyLiked
                  ? likedIds.length
                    ? '지역·조건을 풀거나 다른 동네를 골라 보세요.'
                    : '카드 오른쪽 ♡를 누르면 여기에 모여요.'
                  : undefined
              }
            />
          </div>
        )}

        {tab === 'report' && (
          <div className="scroll">
            <ReportForm />
          </div>
        )}

        {selected && sheetOpen && (tab === 'map' || tab === 'home') && (
          <DetailSheet
            place={selected}
            mode={mode}
            now={now}
            closing={closing}
            liked={likedSet.has(selected.id)}
            onToggleLike={(e) => onToggleLike(e, selected.id)}
            onClose={closeSheet}
          />
        )}
      </div>

      <nav className="tabbar" aria-label="주요 화면">
        <button
          className={`tab ${tab === 'home' ? 'is-on' : ''}`}
          onClick={() => goTab('home')}
          aria-current={tab === 'home' ? 'page' : undefined}
        >
          <HomeTabIcon /> 홈
        </button>
        <button
          className={`tab ${tab === 'map' ? 'is-on' : ''}`}
          onClick={() => goTab('map')}
          aria-current={tab === 'map' ? 'page' : undefined}
        >
          <MapTabIcon /> 지도
        </button>
        <button
          className={`tab ${tab === 'list' ? 'is-on' : ''}`}
          onClick={() => goTab('list')}
          aria-current={tab === 'list' ? 'page' : undefined}
        >
          <ListTabIcon /> 목록
        </button>
        <button
          className={`tab ${tab === 'report' ? 'is-on' : ''}`}
          onClick={() => goTab('report')}
          aria-current={tab === 'report' ? 'page' : undefined}
        >
          <PencilTabIcon /> 제보
        </button>
      </nav>

      {/* v4.1 눌림 팝 레이어 — 핀·모드 탭·지역/카테고리 칩·찜 하트를 누를 때 그 자리에서 캐릭터가 톡 */}
      <EmojiPopLayer pops={pops} />
    </div>
  )
}
