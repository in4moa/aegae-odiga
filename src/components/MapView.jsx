import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { CATEGORY_META } from '../lib/badges.js'
import { MODE_META } from '../lib/modes.js'
import { companionMarkup } from './CompanionIcons.jsx'

// 핀 안에 흰색으로 그리는 카테고리 글리프 (아이보리 톤에 맞춘 얇은 선 아이콘)
const GLYPHS = {
  cafe: '<path d="M4.4 9.2h10.8v4.9a4.9 4.9 0 0 1-4.9 4.9H9.3a4.9 4.9 0 0 1-4.9-4.9V9.2Z"/><path d="M15.2 10.4h2.2a2.3 2.3 0 0 1 0 4.6h-2.2"/><path d="M7.4 3.4v2M10.8 3.4v2"/>',
  restaurant: '<path d="M7 3.5v6.2a2.4 2.4 0 0 0 4.8 0V3.5M9.4 12v8.5"/><path d="M17.2 3.5c-1.4 1.6-1.9 3.2-1.9 5.6 0 1.7.6 2.8 1.9 3.3v8.1"/>',
  experience: '<path d="M9.4 3.4h5.2M10.6 3.4v5.2L6.4 17.2a2.2 2.2 0 0 0 1.9 3.3h7.4a2.2 2.2 0 0 0 1.9-3.3L13.4 8.6V3.4"/><path d="M8.2 14.4h7.6"/>',
  park: '<path d="M5.2 19.2c0-7.6 4.9-12.4 13.3-12.4 0 8.5-4.8 13.4-12.4 13.4l-.9-.1v-.9Z"/><path d="M5.6 19.4c2.9-4.8 5.9-7.7 10.4-9.7"/>',
  event: '<path d="M3.8 20.2h16.4M12 3.8 4.6 20.2M12 3.8l7.4 16.4"/><path d="M8.4 12.2h7.2"/>',
  stay: '<path d="M3.8 11.4 12 4.6l8.2 6.8"/><path d="M6.4 10.4v9.2h11.2v-9.2"/><path d="M10 19.6v-4.2h4v4.2"/>'
}

function pinIcon(place, active, mode = 'both') {
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const glyph = GLYPHS[place.category] || GLYPHS.cafe
  // v4.1 — 선택된 핀에는 은은한 펄스 대신 자체 캐릭터 배지가 귀엽게 붙는다
  const badgeIds = (MODE_META[mode] || MODE_META.both).badgeChars
  const badge = badgeIds.map((id) => companionMarkup(id, 16)).join('')
  return L.divIcon({
    className: 'aegae-pin-wrap',
    html: `<div class="aegae-pin-holder">
        <div class="aegae-pin ${active ? 'is-active' : ''} aegae-pin--${mode}" style="--pin:${meta.color}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyph}</svg>
        </div>
        ${active ? `<span class="aegae-pin__badge">${badge}</span>` : ''}
      </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34]
  })
}

export default function MapView({ places, selectedId, onSelect, userPos, mode = 'both' }) {
  const hostRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(new Map())
  const fittedRef = useRef('')
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  useEffect(() => {
    if (mapRef.current || !hostRef.current) return
    const map = L.map(hostRef.current, {
      zoomControl: false,
      attributionControl: true,
      preferCanvas: true,
      minZoom: 6,
      maxZoom: 19
    }).setView([36.2, 127.9], 7)

    // 키가 필요 없는 표준 OpenStreetMap 타일
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    L.control.zoom({ position: 'topright' }).addTo(map)

    // 컨테이너 크기가 잡힌 뒤 지도 크기를 다시 계산한다.
    const refresh = () => map.invalidateSize(false)
    const raf = requestAnimationFrame(() => {
      refresh()
      setTimeout(refresh, 250)
    })
    const ro = new ResizeObserver(refresh)
    ro.observe(hostRef.current)

    mapRef.current = map
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      map.remove()
      mapRef.current = null
      markersRef.current.clear()
    }
  }, [])

  // 마커 동기화
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const next = new Map(places.map((p) => [p.id, p]))

    markersRef.current.forEach((marker, id) => {
      if (!next.has(id)) {
        marker.remove()
        markersRef.current.delete(id)
      }
    })

    next.forEach((place) => {
      const existing = markersRef.current.get(place.id)
      if (existing) {
        existing.setLatLng([place.lat, place.lng])
        return
      }
      const marker = L.marker([place.lat, place.lng], {
        icon: pinIcon(place, false, mode),
        riseOnHover: true,
        title: place.name
      })
        .addTo(map)
        .on('click', (ev) => {
          const oe = ev.originalEvent
          const pos = oe && typeof oe.clientX === 'number' ? { x: oe.clientX, y: oe.clientY } : null
          onSelectRef.current(place.id, pos)
        })
      markersRef.current.set(place.id, marker)
    })

    // 결과 묶음이 바뀌면 그 묶음이 다 보이도록 맞춘다.
    const setKey = mode + '::' + places.map((p) => p.id).sort().join('|')
    if (setKey !== fittedRef.current && places.length > 0) {
      fittedRef.current = setKey
      const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng]))
      map.invalidateSize(false)
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: places.length === 1 ? 15 : 11 })
    }
  }, [places, mode])

  // 선택 강조 + 이동
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach((marker, id) => {
      const place = places.find((p) => p.id === id)
      if (!place) return
      marker.setIcon(pinIcon(place, id === selectedId, mode))
      marker.setZIndexOffset(id === selectedId ? 1000 : 0)
    })
    const target = places.find((p) => p.id === selectedId)
    if (target) {
      map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 14), { duration: 0.6, paddingBottomRight: [0, 90] })
    }
  }, [selectedId, places, mode])

  // 내 위치
  useEffect(() => {
    const map = mapRef.current
    if (!map || !userPos) return
    const marker = L.circleMarker([userPos.lat, userPos.lng], {
      radius: 7,
      color: '#ffffff',
      weight: 3,
      fillColor: '#B57C47',
      fillOpacity: 1
    }).addTo(map)
    return () => marker.remove()
  }, [userPos])

  return <div className="map-host" ref={hostRef} />
}
