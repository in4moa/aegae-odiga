/** 지역행사 기간·상태 계산 — 카드와 상세 시트의 날짜 배지에 쓴다. */

/** 오늘 날짜를 한국 시간 기준 'YYYY-MM-DD' 로 돌려준다. */
export function todayISO(now = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now)
  } catch {
    const d = new Date(now)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
}

const dayDiff = (from, to) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000)

const shortDate = (iso, withYear = false) => {
  const [y, m, d] = iso.split('-')
  return withYear ? `${y}.${Number(m)}.${Number(d)}` : `${Number(m)}.${Number(d)}`
}

/** '12.11 ~ 12.13' / 해를 넘기면 '12.11 ~ 2027.1.10' */
export function eventRange(ev) {
  if (!ev) return ''
  if (ev.start === ev.end) return shortDate(ev.start)
  const crossYear = ev.start.slice(0, 4) !== ev.end.slice(0, 4)
  return `${shortDate(ev.start)} ~ ${shortDate(ev.end, crossYear)}`
}

/** 오늘 기준 진행 상태: upcoming(D-n) · live(진행 중) · ended(종료) */
export function eventState(place, now = new Date()) {
  const ev = place?.event
  if (!ev) return null
  const today = todayISO(now)
  if (today > ev.end) return { status: 'ended', label: '종료', range: eventRange(ev) }
  if (today < ev.start) {
    const days = dayDiff(today, ev.start)
    return { status: 'upcoming', label: days === 0 ? '오늘 시작' : `D-${days}`, range: eventRange(ev) }
  }
  const left = dayDiff(today, ev.end)
  const label = left === 0 ? '오늘 마지막 날' : left === 1 ? '내일까지' : '진행 중'
  return { status: 'live', label, range: eventRange(ev) }
}

/** 상세 시트용 전체 기간: '2026.12.11 ~ 12.13' */
export function eventFullRange(ev) {
  if (!ev) return ''
  const [sy, sm, sd] = ev.start.split('-')
  const [ey, em, ed] = ev.end.split('-')
  const head = `${sy}.${Number(sm)}.${Number(sd)}`
  const tail = sy === ey ? `${Number(em)}.${Number(ed)}` : `${ey}.${Number(em)}.${Number(ed)}`
  return ev.start === ev.end ? head : `${head} ~ ${tail}`
}
