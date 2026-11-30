import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { CATEGORY_META } from '../lib/badges.js'

function pinIcon(place, active) {
  const meta = CATEGORY_META[place.category] || CATEGORY_META.cafe
  const size = active ? 40 : 32
  return L.divIcon({
    className: 'aegae-pin-wrap',
    html: `<div class="aegae-pin ${active ? 'is-active' : ''}" style="--pin:${meta.color}">
        <span class="aegae-pin__emoji">${meta.emoji}</span>
      </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size]
  })
}

export default function MapView({ places, selectedId, onSelect, userPos }) {
  const hostRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(new Map())
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  useEffect(() => {
    if (mapRef.current) return
    const map = L.map(hostRef.current, {
      zoomControl: false,
      attributionControl: true,
      preferCanvas: true
    }).setView([35.9, 128.3], 8)

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '© OpenStreetMap contributors © CARTO'
    }).addTo(map)

    L.control.zoom({ position: 'bottomright' }).addTo(map)
    mapRef.current = map

    return () => {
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
  }, [places])

  // 선택 강조 + 이동
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach((marker, id) => {
      const place = places.find((p) => p.id === id)
      if (!place) return
      marker.setIcon(pinIcon(place, id === selectedId))
      if (id === selectedId) marker.setZIndexOffset(1000)
      else marker.setZIndexOffset(0)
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
