/**
 * ❤️ 찜(저장) — 기기 localStorage 에만 남긴다. 서버·계정 없음.
 *
 * 저장 값: ["bs-sasang-samnak", ...]  ← 최근에 찜한 곳이 앞에 온다(홈 '내가 찜한 곳' 순서)
 * 저장 키는 버전을 붙여 둔다. 나중에 저장 구조를 바꿀 때 옛 키와 섞이지 않게 하려는 것.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'

export const LIKES_KEY = 'aegae-odiga:likes:v1'

const clean = (list) => {
  const seen = new Set()
  const out = []
  for (const v of list) {
    if (typeof v !== 'string' || !v || seen.has(v)) continue
    seen.add(v)
    out.push(v)
  }
  return out
}

/** 저장된 찜 목록 읽기 — 사생활 보호 모드·용량 초과 등으로 실패해도 앱은 그대로 뜬다. */
export function readLikes() {
  try {
    const raw = window.localStorage.getItem(LIKES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return clean(parsed)
  } catch {
    return []
  }
}

export function writeLikes(ids) {
  try {
    window.localStorage.setItem(LIKES_KEY, JSON.stringify(clean(ids)))
    return true
  } catch {
    return false
  }
}

export function useLikes() {
  const [ids, setIds] = useState(() => readLikes())
  const set = useMemo(() => new Set(ids), [ids])

  useEffect(() => {
    writeLikes(ids)
  }, [ids])

  const toggle = useCallback((id) => {
    if (!id) return
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]))
  }, [])

  const has = useCallback((id) => set.has(id), [set])

  return { ids, set, count: ids.length, toggle, has }
}
