import { useCallback, useEffect, useRef, useState } from 'react'
import { CompanionIcon } from './CompanionIcons.jsx'
import { MODE_META } from '../lib/modes.js'

/**
 * v4.1 눌림 팝(Pop) — 무언가를 누르면 그 자리에서 캐릭터가 톡 튀어오른다.
 * · 지도 핀 / 모드 탭 / 지역·카테고리 칩을 누르면 그 좌표에서 0.45초 팝
 * · 캐릭터는 OS 이모지(👶·🐶)가 아니라 CompanionIcons 의 애개어디가 캐릭터 스티커
 *   (baby_surprise·dog_heart 등) — 어느 기종에서나 같은 그림으로 뜬다
 * 사용법: const { pops, popAt, popFromEvent } = useEmojiPop()
 */

const POP_MS = 520
let seq = 0

export function useEmojiPop() {
  const [pops, setPops] = useState([])
  const timers = useRef(new Map())

  useEffect(() => {
    const map = timers.current
    return () => {
      map.forEach((t) => clearTimeout(t))
      map.clear()
    }
  }, [])

  /** 화면 좌표(x, y)에서 캐릭터를 톡 띄운다. chars 는 CompanionIcons 의 id 배열 */
  const popAt = useCallback((x, y, chars) => {
    if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
    const ids = Array.isArray(chars) && chars.length ? chars : MODE_META.both.popChars
    const id = ++seq
    setPops((prev) => [...prev.slice(-4), { id, x, y, chars: ids }])
    const t = setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== id))
      timers.current.delete(id)
    }, POP_MS)
    timers.current.set(id, t)
  }, [])

  /**
   * 버튼 클릭 이벤트에서 팝. 마우스·터치 좌표가 없으면(키보드 조작) 버튼 가운데에서 띄운다.
   */
  const popFromEvent = useCallback(
    (e, chars) => {
      const el = e?.currentTarget
      const rect = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null
      if (rect) {
        popAt(rect.left + rect.width / 2, rect.top + rect.height / 2, chars)
        return
      }
      if (e && (e.clientX || e.clientY)) {
        popAt(e.clientX, e.clientY, chars)
        return
      }
      popAt(window.innerWidth / 2, window.innerHeight / 2, chars)
    },
    [popAt]
  )

  return { pops, popAt, popFromEvent }
}

/** 팝 레이어 — 앱 최상단에 한 번만 둔다 (화면 전체 390×844 좌표계) */
export function EmojiPopLayer({ pops }) {
  if (!pops.length) return null
  return (
    <div className="emoji-pop-layer" aria-hidden="true">
      {pops.map((p) => (
        <span key={p.id} className="emoji-pop" style={{ left: `${p.x}px`, top: `${p.y}px` }}>
          {p.chars.map((id, i) => (
            <CompanionIcon key={`${id}-${i}`} id={id} size={54} className="emoji-pop__char" />
          ))}
        </span>
      ))}
    </div>
  )
}
