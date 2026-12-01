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
import { CATEGORY_META, matchesCondition } from './lib/badges.js'
import { MODE_META, conditionsForMode, fitsMode, modeEyebrow } from './lib/modes.js'
import { useLikes } from './lib/likes.js'
import { HeartLineIcon, SearchIcon, LocateIcon, SlidersIcon, HomeTabIcon, MapTabIcon, ListTabIcon, PencilTabIcon } from './lib/icons.jsx'

const { meta, places } = data

const REGION_LABEL = { all: '전국' }

const TAB_TITLE = { map: '지도', list: '목록', report: '제보' }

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
  const { ids: likedIds, set: likedSet, toggle } = useLikes()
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

  /* 목록 탭 '저장한 곳만' — 지도는 필터 그대로 두고 목록에서만 좁힌다 */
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

  /* 상세를 닫아도 고른 핀은 그대로 남는다 */
  const closeSheet = () => {
    setClosing(true)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      setSheetOpen(false)
      setClosing(false)
    }, 180)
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

  const toggleLike = (id) => toggle(id)

  /* 홈 빠른 메뉴 — 카테고리 하나만 걸고 목록으로. 홈 카드 숫자(모드 기준 전국)와 결과를 맞춘다. */
  const goCategory = (catId) => {
    setCategory(catId)
    setRegionGroup('all')
    setConditions([])
    setQuery('')
    setOnlyLiked(false)
    setFiltersOpen(false)
    setSelectedId(null)
    goTab('list')
  }

  /* 홈 큐레이션 — 카드에 적힌 조건 그대로 목록을 연다 */
  const goCuration = (curation) => {
    setMode('both')
    setRegionGroup('all')
    setCategory(curation.category || 'all')
    setConditions(curation.conditions || [])
    setQuery('')
    setOnlyLiked(false)
    setFiltersOpen(false)
    setSelectedId(null)
    goTab('list')
  }

  const goLiked = () => {
    setOnlyLiked(true)
    setRegionGroup('all')
    setCategory('all')
    setConditions([])
    setQuery('')
    setFiltersOpen(false)
    goTab('list')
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
    ? '지금 고른 지역·조건에 저장한 곳이 없어요'
    : '저장한 곳이 없어요'

  const regionLabel = REGION_LABEL[regionGroup] || meta.regionGroups.find((r) => r.id === regionGroup)?.label || ''
  const categoryLabel = category === 'all' ? '전체' : CATEGORY_META[category]?.label || ''

  return (
    <div className="app" data-mode={mode} data-tab={tab}>
      {tab !== 'home' && (
        <header className="appbar">
          <div className="appbar__top">
            <button type="button" className="appbar__brand" onClick={() => goTab('home')}>
              애개어디가
            </button>
            <div className="appbar__actions">
              <button type="button" className="iconbtn" onClick={goLiked} aria-label="저장한 곳">
                <HeartLineIcon filled={likedIds.length > 0} />
                {likedIds.length > 0 && <span className="iconbtn__n">{likedIds.length}</span>}
              </button>
            </div>
          </div>

          {tab !== 'report' && showSearch && (
            <>
              <div className="searchrow">
                <div className="searchbar">
                  <span className="searchbar__icon"><SearchIcon /></span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="지역·장소 검색"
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

              <CompanionSwitch mode={mode} onChange={changeMode} />

              <FilterPanel
                open={filtersOpen}
                mode={mode}
                conditions={conditions}
                onToggle={toggleCondition}
                onReset={() => setConditions([])}
              />

              <div className="regions" role="group" aria-label="지역 고르기">
                {meta.regionGroups.map((r) => (
                  <button
                    key={r.id}
                    className={`chip chip--region ${regionGroup === r.id ? 'is-on' : ''}`}
                    onClick={() => setRegionGroup(r.id)}
                    aria-pressed={regionGroup === r.id}
                  >
                    {REGION_LABEL[r.id] || r.label}
                  </button>
                ))}
              </div>

              <div className="chips" role="group" aria-label="카테고리 고르기">
                {meta.categories.map((c) => (
                  <button
                    key={c.id}
                    className={`chip chip--cat ${category === c.id ? 'is-on' : ''}`}
                    onClick={() => setCategory(c.id)}
                    aria-pressed={category === c.id}
                  >
                    {c.label}
                  </button>
                ))}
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
            onToggleLike={toggleLike}
            onOpen={openSheet}
            onCategory={goCategory}
            onCuration={goCuration}
            onSearch={() => goTab('list')}
            onLiked={goLiked}
            onGoMap={() => goTab('map')}
            onGoList={() => goTab('list')}
          />
        )}

        {tab === 'map' && (
          <div className="map-wrap">
            <MapView
              places={filtered}
              selectedId={selected?.id || null}
              onSelect={openSheet}
              userPos={userPos}
              mode={mode}
            />

            <div className="map-count" data-tone={mode}>
              <strong>{filtered.length}곳</strong>
              <em>· {modeInfo.short}</em>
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
                onToggleLike={() => toggleLike(miniPlace.id)}
                onOpen={() => openSheet(miniPlace.id)}
              />
            ) : (
              <div className="mini mini--empty">
                <span className="mini__empty-text">조건에 맞는 곳이 없어요</span>
              </div>
            )}
          </div>
        )}

        {tab === 'list' && (
          <div className="scroll">
            <div className="list-tools">
              <h2 className="list-head__title">
                {onlyLiked ? '저장한 곳' : `${regionLabel} ${categoryLabel === '전체' ? '' : categoryLabel}`.trim()}
                <span>{listed.length}</span>
              </h2>
              <button
                type="button"
                className={`likepill ${onlyLiked ? 'is-on' : ''}`}
                onClick={() => setOnlyLiked((v) => !v)}
                aria-pressed={onlyLiked}
              >
                <HeartLineIcon filled={onlyLiked} />
                저장한 곳
              </button>
            </div>

            <p className="list-head__sub">{modeEyebrow(mode)}</p>

            <ListView
              places={listed}
              mode={mode}
              now={now}
              likedSet={likedSet}
              onToggleLike={toggleLike}
              onSelect={pick}
              emptyTitle={
                onlyLiked
                  ? likedOnlyEmptyTitle
                  : mode === 'baby'
                    ? '이 지역에 아이랑 갈 곳이 없어요'
                    : mode === 'dog'
                      ? '이 지역에 강아지랑 갈 곳이 없어요'
                      : '조건에 맞는 곳이 없어요'
              }
              emptyHint={onlyLiked ? '지역·조건을 줄이거나 다른 지역을 골라 보세요.' : '필터를 하나 풀거나 다른 지역을 골라 보세요.'}
            />
          </div>
        )}

        {tab === 'report' && (
          <div className="scroll">
            <ReportForm />
          </div>
        )}

        {selected && sheetOpen && (tab === 'map' || tab === 'home') && (
          <>
            <div className={`sheet-backdrop ${closing ? 'is-closing' : ''}`} onClick={closeSheet} aria-hidden="true" />
            <DetailSheet
              place={selected}
              mode={mode}
              now={now}
              closing={closing}
              liked={likedSet.has(selected.id)}
              onToggleLike={() => toggleLike(selected.id)}
              onClose={closeSheet}
            />
          </>
        )}
      </div>

      <nav className="tabbar" aria-label="주요 화면">
        {[
          { id: 'home', label: '홈', Icon: HomeTabIcon },
          { id: 'map', label: '지도', Icon: MapTabIcon },
          { id: 'list', label: '목록', Icon: ListTabIcon },
          { id: 'report', label: '제보', Icon: PencilTabIcon }
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`tab ${tab === id ? 'is-on' : ''}`}
            onClick={() => goTab(id)}
            aria-current={tab === id ? 'page' : undefined}
          >
            <Icon /> {label}
          </button>
        ))}
      </nav>
    </div>
  )
}
