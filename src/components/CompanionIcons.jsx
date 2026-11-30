/**
 * ══════════════════════════════════════════════════════════════
 *  애개어디가 동반 캐릭터 아이콘 — 단일 교체 지점 (v4.1)
 * ══════════════════════════════════════════════════════════════
 *
 * OS/기기 이모지(👶 🐶)에 기대지 않고 앱이 직접 그리는 벡터 캐릭터.
 * 이 파일 하나만 바꾸면 앱 전체(모드 탭 · 눌림 팝 · 지도 핀 배지)의 캐릭터가
 * 한 번에 바뀐다. 다른 파일은 이 파일을 통해서만 캐릭터를 그린다.
 *
 * ── 세용님 캐릭터 이미지로 교체하는 법 ──────────────────────
 *  아래 CUSTOM_SRC 는 세용님이 직접 그린 스티커 시트에서 잘라 낸 파일을 그대로 쓴다.
 *  (src/assets/stickers/*.png · 투명 배경 · 360×360 정사각)
 *  → 그림을 바꾸고 싶으면 같은 이름의 PNG 를 갈아끼우기만 하면 된다. 코드 수정 없음.
 *     baby_happy / baby_surprise / baby_sulk / baby_sleep
 *     dog_happy  / dog_surprise  / dog_heart / dog_sleep
 *
 *  CUSTOM_SRC 에 없는 id 는 아래 CHAR_DEFS 의 내장 SVG 로 대신 그린다.
 */

import babyHappy from '../assets/stickers/baby_happy.png'
import babySurprise from '../assets/stickers/baby_surprise.png'
import babySulk from '../assets/stickers/baby_sulk.png'
import babySleep from '../assets/stickers/baby_sleep.png'
import dogHappy from '../assets/stickers/dog_happy.png'
import dogSurprise from '../assets/stickers/dog_surprise.png'
import dogHeart from '../assets/stickers/dog_heart.png'
import dogSleep from '../assets/stickers/dog_sleep.png'

export const CUSTOM_SRC = {
  baby_happy: babyHappy,
  baby_surprise: babySurprise,
  baby_sulk: babySulk,
  baby_sleep: babySleep,
  dog_happy: dogHappy,
  dog_surprise: dogSurprise,
  dog_heart: dogHeart,
  dog_sleep: dogSleep
}

const CHAR_DEFS = {
  baby: {
    label: '아기',
    viewBox: '0 0 32 32',
    parts: [
      // 흰 스티커 바탕 — 어떤 배경(골드 탭·지도)에서도 캐릭터가 또렷하게
      { tag: 'circle', attrs: { cx: 16, cy: 16.6, r: 11, fill: '#FFFFFF' } },
      // 뽀글 머리
      { tag: 'circle', attrs: { cx: 16, cy: 15.1, r: 9.2, fill: '#9C6C46' } },
      // 정수리 삐침
      { tag: 'circle', attrs: { cx: 16, cy: 5.9, r: 1.7, fill: '#9C6C46' } },
      // 얼굴
      { tag: 'circle', attrs: { cx: 16, cy: 17.9, r: 8.4, fill: '#FFE6D0' } },
      // 볼
      { tag: 'circle', attrs: { cx: 11.9, cy: 20.3, r: 1.85, fill: '#FFB2A2', fillOpacity: 0.85 } },
      { tag: 'circle', attrs: { cx: 20.1, cy: 20.3, r: 1.85, fill: '#FFB2A2', fillOpacity: 0.85 } },
      // 눈
      { tag: 'circle', attrs: { cx: 12.6, cy: 16.9, r: 1.25, fill: '#4A3327' } },
      { tag: 'circle', attrs: { cx: 19.4, cy: 16.9, r: 1.25, fill: '#4A3327' } },
      // 방긋 입
      {
        tag: 'path',
        attrs: {
          d: 'M14.2 19.9a2.5 2.5 0 0 0 3.6 0',
          fill: 'none',
          stroke: '#4A3327',
          strokeWidth: 1.3,
          strokeLinecap: 'round'
        }
      }
    ]
  },
  dog: {
    label: '강아지',
    viewBox: '0 0 32 32',
    parts: [
      // 흰 스티커 바탕
      { tag: 'circle', attrs: { cx: 16, cy: 17, r: 11, fill: '#FFFFFF' } },
      // 쫑긋한 왼쪽 귀
      {
        tag: 'path',
        attrs: {
          d: 'M11.3 12.5C9.5 10.1 9.4 7 11.4 5c1.7 1.5 3 3.4 4 5.7Z',
          fill: '#B98455',
          stroke: '#B98455',
          strokeWidth: 1.7,
          strokeLinejoin: 'round'
        }
      },
      // 쫑긋한 오른쪽 귀
      {
        tag: 'path',
        attrs: {
          d: 'M20.7 12.5c1.8-2.4 1.9-5.5-.1-7.5-1.7 1.5-3 3.4-4 5.7Z',
          fill: '#B98455',
          stroke: '#B98455',
          strokeWidth: 1.7,
          strokeLinejoin: 'round'
        }
      },
      // 얼굴
      { tag: 'circle', attrs: { cx: 16, cy: 17.9, r: 8.2, fill: '#FAE3C6' } },
      // 주둥이
      { tag: 'ellipse', attrs: { cx: 16, cy: 21.2, rx: 4.3, ry: 3.2, fill: '#FFF7EC' } },
      // 볼
      { tag: 'circle', attrs: { cx: 11.6, cy: 20, r: 1.5, fill: '#FFB9A4', fillOpacity: 0.55 } },
      { tag: 'circle', attrs: { cx: 20.4, cy: 20, r: 1.5, fill: '#FFB9A4', fillOpacity: 0.55 } },
      // 눈
      { tag: 'circle', attrs: { cx: 12.8, cy: 16.6, r: 1.25, fill: '#4A3327' } },
      { tag: 'circle', attrs: { cx: 19.2, cy: 16.6, r: 1.25, fill: '#4A3327' } },
      // 코
      { tag: 'ellipse', attrs: { cx: 16, cy: 20.1, rx: 1.5, ry: 1.15, fill: '#4A3327' } },
      // ㅕ자 입
      {
        tag: 'path',
        attrs: {
          d: 'M16 21.25v1.05M16 22.3c-.85 0-1.4.45-1.7 1M16 22.3c.85 0 1.4.45 1.7 1',
          fill: 'none',
          stroke: '#4A3327',
          strokeWidth: 1.2,
          strokeLinecap: 'round'
        }
      },
      // 메롱
      { tag: 'ellipse', attrs: { cx: 16, cy: 24.15, rx: 1.35, ry: 1.0, fill: '#FF9DA0' } }
    ]
  },
  heart: {
    label: '하트',
    viewBox: '0 0 32 32',
    parts: [
      { tag: 'circle', attrs: { cx: 16, cy: 16.6, r: 11, fill: '#FFFFFF' } },
      {
        tag: 'path',
        attrs: {
          d: 'M16 25.4C10.6 21.8 6.9 18.7 6.9 14.9c0-3 2.4-5.4 5.3-5.4 2.1 0 3.5 1 4.2 2.3.7-1.3 2.1-2.3 4.2-2.3 2.9 0 5.3 2.4 5.3 5.4 0 3.8-3.7 6.9-9.9 10.5Z',
          fill: '#FFCE6B',
          stroke: '#F2B94F',
          strokeWidth: 1.3,
          strokeLinejoin: 'round'
        }
      }
    ]
  },
  paw: {
    label: '발바닥',
    viewBox: '0 0 32 32',
    parts: [
      { tag: 'circle', attrs: { cx: 16, cy: 16.6, r: 11, fill: '#FFFFFF' } },
      { tag: 'ellipse', attrs: { cx: 11, cy: 15.2, rx: 2.3, ry: 2.9, transform: 'rotate(-18 11 15.2)', fill: '#B57C4C' } },
      { tag: 'ellipse', attrs: { cx: 15.4, cy: 12, rx: 2.3, ry: 3.05, transform: 'rotate(-6 15.4 12)', fill: '#B57C4C' } },
      { tag: 'ellipse', attrs: { cx: 19.9, cy: 12.2, rx: 2.3, ry: 3.05, transform: 'rotate(7 19.9 12.2)', fill: '#B57C4C' } },
      { tag: 'ellipse', attrs: { cx: 23.9, cy: 15.8, rx: 2.3, ry: 2.9, transform: 'rotate(18 23.9 15.8)', fill: '#B57C4C' } },
      {
        tag: 'path',
        attrs: {
          d: 'M17.3 16.9c3.2 0 6 2.5 6 5.4 0 2.4-2 3.8-4 3.8-1 0-1.4-.4-2-.4s-1 .4-2 .4c-2 0-4-1.4-4-3.8 0-2.9 2.8-5.4 6-5.4Z',
          fill: '#B57C4C'
        }
      }
    ]
  }
}

const kebab = (key) => key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)

/** Leaflet divIcon 처럼 HTML 문자열이 필요한 곳에서 쓰는 마크업 생성기 */
export function companionMarkup(id, size = 16, className = '') {
  const src = CUSTOM_SRC[id]
  if (src) {
    return `<img src="${src}" width="${size}" height="${size}" class="${className}" alt="" style="object-fit:contain" />`
  }
  const def = CHAR_DEFS[id]
  if (!def) return ''
  const inner = def.parts
    .map((p) => {
      const attrs = Object.entries(p.attrs)
        .map(([k, v]) => `${kebab(k)}="${v}"`)
        .join(' ')
      return `<${p.tag} ${attrs} />`
    })
    .join('')
  return `<svg viewBox="${def.viewBox}" width="${size}" height="${size}" class="${className}" aria-hidden="true">${inner}</svg>`
}

/** React 쪽 공용 렌더러 — 모드 탭·눌림 팝·지도 배지가 모두 이걸 쓴다 */
export function CompanionIcon({ id, size = 16, className, title }) {
  const src = CUSTOM_SRC[id]
  if (src) {
    return (
      <img
        src={src}
        width={size}
        height={size}
        className={className}
        alt={title || ''}
        draggable="false"
        style={{ objectFit: 'contain' }}
      />
    )
  }
  const def = CHAR_DEFS[id]
  if (!def) return null
  return (
    <svg
      viewBox={def.viewBox}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title || undefined}
      aria-hidden={title ? undefined : 'true'}
      focusable="false"
    >
      {def.parts.map((p, i) => {
        const Tag = p.tag
        return <Tag key={i} {...p.attrs} />
      })}
    </svg>
  )
}

export const BabyIcon = (props) => <CompanionIcon id="baby" {...props} />
export const DogIcon = (props) => <CompanionIcon id="dog" {...props} />
export const HeartIcon = (props) => <CompanionIcon id="heart" {...props} />
export const PawMark = (props) => <CompanionIcon id="paw" {...props} />

/** 캐릭터 한 벌을 그리는 묶음 (탭 라벨·팝·배지에서 같이 쓴다) */
export function CompanionIconRow({ ids = [], size = 16, className = '' }) {
  return (
    <span className={`companion-row ${className}`.trim()} aria-hidden="true">
      {ids.map((id) => (
        <CompanionIcon key={id} id={id} size={size} />
      ))}
    </span>
  )
}
