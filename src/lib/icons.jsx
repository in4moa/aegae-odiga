/** 아주 얇은 선(stroke) 아이콘 모음 — 화면 곳곳에서 같은 굵기로 쓴다. */
const S = (props) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...props
})

export function PawIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <ellipse cx="6.4" cy="9.1" rx="2.05" ry="2.6" transform="rotate(-18 6.4 9.1)" />
      <ellipse cx="10.4" cy="6.2" rx="2.05" ry="2.75" transform="rotate(-6 10.4 6.2)" />
      <ellipse cx="14.6" cy="6.4" rx="2.05" ry="2.75" transform="rotate(7 14.6 6.4)" />
      <ellipse cx="18.2" cy="9.6" rx="2.05" ry="2.6" transform="rotate(18 18.2 9.6)" />
      <path d="M12.2 10.6c2.9 0 5.4 2.3 5.4 4.9 0 2.2-1.8 3.4-3.6 3.4-.9 0-1.3-.35-1.8-.35s-.9.35-1.8.35c-1.8 0-3.6-1.2-3.6-3.4 0-2.6 2.5-4.9 5.4-4.9Z" />
    </svg>
  )
}

export function SearchIcon() {
  return (
    <svg {...S()}>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.6 15.6 3.6 3.6" />
    </svg>
  )
}

export function LocateIcon() {
  return (
    <svg {...S()}>
      <circle cx="12" cy="12" r="6.6" />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
      <path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4" />
    </svg>
  )
}

export function HomeTabIcon() {
  return (
    <svg {...S()}>
      <path d="M3.9 10.6 12 4.1l8.1 6.5" />
      <path d="M5.9 9.6v9.2a1.3 1.3 0 0 0 1.3 1.3h9.6a1.3 1.3 0 0 0 1.3-1.3V9.6" />
      <path d="M9.8 20.1v-4.6h4.4v4.6" />
    </svg>
  )
}

/** ♡ / ❤️ 찜 — filled 면 꽉 찬 하트 */
export function HeartLineIcon({ filled = false, ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d="M12 20.1c-4.6-3-7.6-5.5-7.6-8.8 0-2.5 1.9-4.5 4.4-4.5 1.7 0 2.9.9 3.2 2 .3-1.1 1.5-2 3.2-2 2.5 0 4.4 2 4.4 4.5 0 3.3-3 5.8-7.6 8.8Z" />
    </svg>
  )
}

export function MapTabIcon() {
  return (
    <svg {...S()}>
      <path d="M9 4.5 4.2 6.3v13.2L9 17.7l6 1.8 4.8-1.8V4.5L15 6.3 9 4.5Z" />
      <path d="M9 4.5v13.2M15 6.3v13.2" />
    </svg>
  )
}

export function ListTabIcon() {
  return (
    <svg {...S()}>
      <path d="M9 6.5h11M9 12h11M9 17.5h11" />
      <circle cx="4.6" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="4.6" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="4.6" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function PencilTabIcon() {
  return (
    <svg {...S()}>
      <path d="M4.5 19.5h4l10-10a2.5 2.5 0 0 0-3.5-3.5l-10 10v3.5Z" />
      <path d="m13.8 7.4 2.8 2.8" />
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <svg {...S()}>
      <path d="M6.5 3.8h2.2l1.4 4-2 1.4a11.5 11.5 0 0 0 6.7 6.7l1.4-2 4 1.4v2.2a2 2 0 0 1-2.2 2A15.6 15.6 0 0 1 4.5 6a2 2 0 0 1 2-2.2Z" />
    </svg>
  )
}

export function SlidersIcon() {
  return (
    <svg {...S()}>
      <path d="M4.2 7.4h9.2M17.6 7.4h2.2M4.2 16.6h2.2M10.6 16.6h9.2" />
      <circle cx="15.4" cy="7.4" r="2.2" />
      <circle cx="8.4" cy="16.6" r="2.2" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg {...S()}>
      <path d="m6.6 6.6 10.8 10.8M17.4 6.6 6.6 17.4" />
    </svg>
  )
}

export function ChevronRightIcon() {
  return (
    <svg {...S()}>
      <path d="m9.4 5.6 6.4 6.4-6.4 6.4" />
    </svg>
  )
}

export function ClockIcon() {
  return (
    <svg {...S()}>
      <circle cx="12" cy="12" r="7.6" />
      <path d="M12 7.9V12l2.9 1.8" />
    </svg>
  )
}

export function CarIcon() {
  return (
    <svg {...S()}>
      <path d="M4.4 15.4v2.2M19.6 15.4v2.2" />
      <path d="M5.6 15.4h12.8a1.6 1.6 0 0 0 1.6-1.6v-1.6l-1.7-4.2a2 2 0 0 0-1.9-1.3H8a2 2 0 0 0-1.9 1.3L4.4 12.2v1.6a1.6 1.6 0 0 0 1.2 1.5Z" />
      <path d="M5 12.2h14" />
    </svg>
  )
}

export function RulerIcon() {
  return (
    <svg {...S()}>
      <rect x="3.2" y="8.6" width="17.6" height="6.8" rx="2" />
      <path d="M7.4 8.6v2.6M10.8 8.6v3.4M14.2 8.6v2.6M17.6 8.6v3.4" />
    </svg>
  )
}

export function ShieldIcon() {
  return (
    <svg {...S()}>
      <path d="M12 3.6 5.6 6.1v5.3c0 4 2.7 7 6.4 8.9 3.7-1.9 6.4-4.9 6.4-8.9V6.1L12 3.6Z" />
      <path d="m9.2 12 2.1 2.1 3.7-4" />
    </svg>
  )
}

export function CalendarIcon() {
  return (
    <svg {...S()}>
      <rect x="3.6" y="5.4" width="16.8" height="15" rx="3" />
      <path d="M3.6 10.2h16.8M8.4 3.4v3.6M15.6 3.4v3.6" />
    </svg>
  )
}

export function TicketIcon() {
  return (
    <svg {...S()}>
      <path d="M4.2 9.4V6.8a1.4 1.4 0 0 1 1.4-1.4h12.8a1.4 1.4 0 0 1 1.4 1.4v2.6a2.6 2.6 0 0 0 0 5.2v2.6a1.4 1.4 0 0 1-1.4 1.4H5.6a1.4 1.4 0 0 1-1.4-1.4v-2.6a2.6 2.6 0 0 0 0-5.2Z" />
      <path d="M14.4 9.2v1.6M14.4 13.2v1.6" />
    </svg>
  )
}

export function PinIcon() {
  return (
    <svg {...S()}>
      <path d="M12 20.4s6.4-5.6 6.4-10.1a6.4 6.4 0 1 0-12.8 0C5.6 14.8 12 20.4 12 20.4Z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  )
}

/** 핀 안에 들어가는 카테고리 글리프 */
export function CategoryGlyph({ category }) {
  if (category === 'restaurant') {
    return (
      <svg {...S({ strokeWidth: 1.8 })}>
        <path d="M7 3.5v6.2a2.4 2.4 0 0 0 4.8 0V3.5M9.4 12v8.5" />
        <path d="M17.2 3.5c-1.4 1.6-1.9 3.2-1.9 5.6 0 1.7.6 2.8 1.9 3.3v8.1" />
      </svg>
    )
  }
  if (category === 'park') {
    return (
      <svg {...S({ strokeWidth: 1.8 })}>
        <path d="M5.2 19.2c0-7.6 4.9-12.4 13.3-12.4 0 8.5-4.8 13.4-12.4 13.4l-.9-.1v-.9Z" />
        <path d="M5.6 19.4c2.9-4.8 5.9-7.7 10.4-9.7" />
      </svg>
    )
  }
  if (category === 'experience') {
    return (
      <svg {...S({ strokeWidth: 1.8 })}>
        <path d="M9.4 3.4h5.2M10.6 3.4v5.2L6.4 17.2a2.2 2.2 0 0 0 1.9 3.3h7.4a2.2 2.2 0 0 0 1.9-3.3L13.4 8.6V3.4" />
        <path d="M8.2 14.4h7.6" />
      </svg>
    )
  }
  if (category === 'event') {
    return (
      <svg {...S({ strokeWidth: 1.8 })}>
        <path d="M3.8 20.2h16.4M12 3.8 4.6 20.2M12 3.8l7.4 16.4" />
        <path d="M8.4 12.2h7.2" />
      </svg>
    )
  }
  if (category === 'stay') {
    return (
      <svg {...S({ strokeWidth: 1.8 })}>
        <path d="M3.8 11.4 12 4.6l8.2 6.8" />
        <path d="M6.4 10.4v9.2h11.2v-9.2" />
        <path d="M10 19.6v-4.2h4v4.2" />
      </svg>
    )
  }
  return (
    <svg {...S({ strokeWidth: 1.8 })}>
      <path d="M4.4 9.2h10.8v4.9a4.9 4.9 0 0 1-4.9 4.9H9.3a4.9 4.9 0 0 1-4.9-4.9V9.2Z" />
      <path d="M15.2 10.4h2.2a2.3 2.3 0 0 1 0 4.6h-2.2" />
      <path d="M7.4 3.4v2M10.8 3.4v2" />
    </svg>
  )
}
