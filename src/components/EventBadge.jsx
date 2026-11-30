import { eventState } from '../lib/events.js'

/** 지역행사 카드·상세에 다는 날짜 배지. 오늘 기준으로 D-n / 진행 중 / 종료를 계산한다. */
export default function EventBadge({ place, now, size = 'md' }) {
  const state = eventState(place, now)
  if (!state) return null
  return (
    <span className={`evbadge evbadge--${size} evbadge--${state.status}`}>
      <span className="evbadge__dot" aria-hidden="true" />
      <span className="evbadge__range">{state.range}</span>
      <span className="evbadge__state">{state.label}</span>
    </span>
  )
}
