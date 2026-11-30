import { useEffect, useMemo, useRef, useState } from 'react'
import data from './data/places.json'
import MapView from './components/MapView.jsx'
import ListView from './components/ListView.jsx'
import DetailSheet from './components/DetailSheet.jsx'
import ReportForm from './components/ReportForm.jsx'
import CompanionSwitch from './components/CompanionSwitch.jsx'
import FilterPanel from './components/FilterPanel.jsx'
import MiniCard from './components/MiniCard.jsx'
import { CATEGORY_META, matchesCondition } from './lib/badges.js'
import { MODE_META, conditionsForMode, fitsMode, modeEyebrow } from './lib/modes.js'
import { PawIcon, SearchIcon, LocateIcon, SlidersIcon, MapTabIcon, ListTabIcon, PencilTabIcon } from './lib/icons.jsx'

const { meta, places } = data

const REGION_LABEL = { all: '전국' }

export default function App() {
  const [tab, setTab] = useState('map') // map | list | report
  const [mode, setMode] = useState('both') // both | baby | dog
  const [regionGroup, setRegionGroup] = useState('busan')
  const [category, setCategory] = useState('all')
  const [conditions, setConditions] = useState([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [closing, setClosing] = useState(false)
  const [userPos, setUserPos] = useState(null)
  const [now] = useState(() => new Date())
  const closeTimer = useRef(null)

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

  const selected = filtered.find((p) => p.id === selectedId) || null
  const miniPlace = selected || filtered[0] || null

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
  }

  const closeSheet = () => {
    setClosing(true)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      setSelectedId(null)
      setClosing(false)
    }, 200)
  }

  const pick = (id) => {
    setTab('map')
    openSheet(id)
  }

  const locate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserPos(null),
      { timeout: 6000 }
    )
  }

  const modeInfo = MODE_META[mode]
  const showSearch = tab !== 'report'

  return (
    <div className="app" data-mode={mode}>
      <header className="appbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true"><PawIcon /></span>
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

            <CompanionSwitch mode={mode} onChange={changeMode} />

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
                  onClick={() => setRegionGroup(r.id)}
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
                    onClick={() => setCategory(c.id)}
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

      <div className="stage">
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
              <span className={`map-count__emoji ${mode === 'both' ? 'map-count__emoji--paw' : ''}`} aria-hidden="true">
                {mode === 'both' ? <PawIcon /> : modeInfo.emoji}
              </span>
              <strong>{filtered.length}곳</strong>
              <em>· {modeInfo.sub}</em>
            </div>

            <button type="button" className="fab" onClick={locate} aria-label="내 위치로">
              <LocateIcon />
            </button>

            {miniPlace ? (
              <MiniCard place={miniPlace} mode={mode} now={now} onOpen={() => openSheet(miniPlace.id)} />
            ) : (
              <div className="mini mini--empty">
                <span className="mini__empty-text">이 동네엔 아직 없어요. 다른 동네를 골라 보세요.</span>
              </div>
            )}
          </div>
        )}

        {tab === 'list' && (
          <div className="scroll">
            <div className="list-head">
              <p className="list-head__eyebrow">{modeEyebrow(mode)}</p>
              <h2 className="list-head__title">
                <span>{filtered.length}곳</span> 골라봤어요
              </h2>
            </div>
            <ListView
              places={filtered}
              mode={mode}
              now={now}
              onSelect={pick}
              emptyTitle={mode === 'baby' ? '이 동네엔 애기랑 갈 곳이 아직 없어요' : mode === 'dog' ? '이 동네엔 강아지랑 갈 곳이 아직 없어요' : '조건에 맞는 곳이 아직 없어요'}
            />
          </div>
        )}

        {tab === 'report' && (
          <div className="scroll">
            <ReportForm />
          </div>
        )}

        {selected && tab === 'map' && (
          <DetailSheet place={selected} mode={mode} now={now} closing={closing} onClose={closeSheet} />
        )}
      </div>

      <nav className="tabbar">
        <button className={`tab ${tab === 'map' ? 'is-on' : ''}`} onClick={() => setTab('map')}>
          <MapTabIcon /> 지도
        </button>
        <button className={`tab ${tab === 'list' ? 'is-on' : ''}`} onClick={() => setTab('list')}>
          <ListTabIcon /> 목록
        </button>
        <button className={`tab ${tab === 'report' ? 'is-on' : ''}`} onClick={() => setTab('report')}>
          <PencilTabIcon /> 제보
        </button>
      </nav>
    </div>
  )
}
