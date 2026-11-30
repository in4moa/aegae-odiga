import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { CATEGORY_META } from '../lib/badges.js'

function pinIcon(place, active) {
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  return L.divIcon({
    className: 'aegae-pin-wrap',
    html: `<div class="aegae-pin ${active ? 'is-active' : ''}" style="--pin:${meta.color}">
        <span class="aegae-pin__emoji">${meta.emoji}</span>
      </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32]
  })
}

export default function MapView({ places, selectedId, onSelect, userPos }) {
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

    L.control.zoom({ position: 'bottomright' }).addTo(map)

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
        icon: pinIcon(place, false),
        riseOnHover: true,
        title: place.name
      })
        .addTo(map)
        .on('click', () => onSelectRef.current(place.id))
      markersRef.current.set(place.id, marker)
    })

    // 결과 묶음이 바뀌면 그 묶음이 다 보이도록 맞춘다.
    const setKey = places.map((p) => p.id).sort().join('|')
    if (setKey !== fittedRef.current && places.length > 0) {
      fittedRef.current = setKey
      const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng]))
      map.invalidateSize(false)
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: places.length === 1 ? 15 : 11 })
    }
  }, [places])

  // 선택 강조 + 이동
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach((marker, id) => {
      const place = places.find((p) => p.id === id)
      if (!place) return
      marker.setIcon(pinIcon(place, id === selectedId))
      marker.setZIndexOffset(id === selectedId ? 1000 : 0)
    })
    const target = places.find((p) => p.id === selectedId)
    if (target) {
      map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 14), { duration: 0.6 })
    }
  }, [selectedId, places])

  // 내 위치
  useEffect(() => {
    const map = mapRef.current
    if (!map || !userPos) return
    const marker = L.circleMarker([userPos.lat, userPos.lng], {
      radius: 7,
      color: '#ffffff',
      weight: 3,
      fillColor: '#2C6B8A',
      fillOpacity: 1
    }).addTo(map)
    return () => marker.remove()
  }, [userPos])

  return <div className="map-host" ref={hostRef} />
}
