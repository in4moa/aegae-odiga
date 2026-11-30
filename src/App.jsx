import { useMemo, useState } from 'react'
import data from './data/places.json'
import MapView from './components/MapView.jsx'
import ListView from './components/ListView.jsx'
import DetailSheet from './components/DetailSheet.jsx'
import ReportForm from './components/ReportForm.jsx'
import { CONDITION_FILTERS, matchesCondition } from './lib/badges.js'
import { PawIcon, SearchIcon, LocateIcon, MapTabIcon, ListTabIcon, PencilTabIcon } from './lib/icons.jsx'

const { meta, places } = data

const REGION_LABEL = { all: '전국' }

export default function App() {
  const [tab, setTab] = useState('map') // map | list | report
  const [regionGroup, setRegionGroup] = useState('busan')
  const [category, setCategory] = useState('all')
  const [conditions, setConditions] = useState([])
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [userPos, setUserPos] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim()
    return places.filter((p) => {
      if (regionGroup !== 'all' && p.regionGroup !== regionGroup) return false
      if (category !== 'all' && p.category !== category) return false
      if (conditions.length && !conditions.every((c) => matchesCondition(p, c))) return false
      if (q && !(p.name.includes(q) || p.region.includes(q) || p.address.includes(q))) return false
      return true
    })
  }, [regionGroup, category, conditions, query])

  const selected = filtered.find((p) => p.id === selectedId) || places.find((p) => p.id === selectedId) || null

  const toggleCondition = (id) =>
    setConditions((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))

  const pick = (id) => {
    setSelectedId(id)
    setTab('map')
  }

  const locate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserPos(null),
      { timeout: 6000 }
    )
  }

  const conditionChips = (
    <div className="cond-bar cond-bar--wrap">
      {CONDITION_FILTERS.map((c) => (
        <button
          key={c.id}
          className={`chip chip--sm ${conditions.includes(c.id) ? 'is-on' : ''}`}
          onClick={() => toggleCondition(c.id)}
          aria-pressed={conditions.includes(c.id)}
        >
          {c.label}
        </button>
      ))}
    </div>
  )

  return (
    <div className="app">
      <header className="appbar">
        <div className="appbar__row">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true"><PawIcon /></span>
            <div className="brand__text">
              <h1 className="brand__name">애개어디가</h1>
              <p className="brand__sub">아이와 반려견, 둘 다 데리고</p>
            </div>
          </div>
          <button className="locate" onClick={locate} aria-label="내 위치">
            <LocateIcon />
          </button>
        </div>

        {tab !== 'report' && (
          <>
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

            <div className="chips" role="group" aria-label="지역과 카테고리 필터">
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
              {meta.categories.map((c) => (
                <button
                  key={c.id}
                  className={`chip chip--cat ${category === c.id ? 'is-on' : ''}`}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={category === c.id}
                >
                  <span aria-hidden="true">{c.emoji}</span> {c.label}
                </button>
              ))}
            </div>
          </>
        )}
      </header>

      <div className="stage">
        {tab === 'map' && (
          <div className="map-wrap">
            <MapView places={filtered} selectedId={selectedId} onSelect={setSelectedId} userPos={userPos} />
            {!selected && (
              <>
                <div className="map-count">
                  <strong>{filtered.length}곳</strong>
                  <em>· {meta.dataVersion} 기준</em>
                </div>
                <div className="cond-bar">
                  {CONDITION_FILTERS.map((c) => (
                    <button
                      key={c.id}
                      className={`chip chip--sm ${conditions.includes(c.id) ? 'is-on' : ''}`}
                      onClick={() => toggleCondition(c.id)}
                      aria-pressed={conditions.includes(c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'list' && (
          <div className="scroll">
            <div className="list-head">
              <h2 className="list-head__title">조건에 맞는 곳 <span>{filtered.length}</span></h2>
              {conditionChips}
            </div>
            <ListView places={filtered} onSelect={pick} />
          </div>
        )}

        {tab === 'report' && (
          <div className="scroll">
            <ReportForm />
          </div>
        )}

        {selected && tab === 'map' && (
          <DetailSheet place={selected} onClose={() => setSelectedId(null)} />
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
