import { COMPANION_MODES, modeIndex } from '../lib/modes.js'
import { CompanionIconRow } from './CompanionIcons.jsx'

/**
 * 동반 대상 3단 전환 — 전체 / 애기어디가 / 강아지어디가
 * v4  : 선택된 칸은 그 모드의 포인트 컬러(골드·스카이블루·코랄)로 채운 슬라이딩 필이 된다.
 * v4.1: 라벨 앞 이모지 자리에 애개어디가 자체 캐릭터(CompanionIcons)를 넣고,
 *       누를 때 그 자리에서 캐릭터가 톡 튀어오른다(onPop).
 */
export default function CompanionSwitch({ mode, onChange, onPop }) {
  const current = COMPANION_MODES[modeIndex(mode)]
  return (
    <div className="seg" role="tablist" aria-label="누구와 함께 가나요" data-tone={mode}>
      <span
        className="seg__thumb"
        aria-hidden="true"
        style={{
          '--idx': modeIndex(mode),
          '--accent': current.accent,
          '--tint': current.tint,
          '--on': current.on
        }}
      />
      {COMPANION_MODES.map((m) => {
        const on = mode === m.id
        return (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={on}
            className={`seg__item ${on ? 'is-on' : ''}`}
            style={{ '--accent': m.accent, '--tint': m.tint, '--ink': m.ink, '--on': m.on }}
            onClick={(e) => {
              if (onPop) onPop(e, m.id)
              onChange(m.id)
            }}
          >
            <span className="seg__label">
              <CompanionIconRow ids={m.chars} size={22} className="seg__chars" />
              {m.label}
            </span>
            <span className="seg__sub">{m.sub}</span>
          </button>
        )
      })}
    </div>
  )
}
