import { COMPANION_MODES, modeIndex } from '../lib/modes.js'
import { PawIcon } from '../lib/icons.jsx'

/**
 * 동반 대상 3단 전환 — 전체 / 애기어디가 / 강아지어디가
 * v4: 선택된 칸은 그 모드의 포인트 컬러(골드·스카이블루·코랄)로 채운 슬라이딩 필이 된다.
 */
export default function CompanionSwitch({ mode, onChange }) {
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
            onClick={() => onChange(m.id)}
          >
            <span className="seg__label">
              <span className={`seg__emoji ${m.id === 'both' ? 'seg__emoji--paw' : ''}`} aria-hidden="true">
                {m.id === 'both' ? <PawIcon /> : m.emoji}
              </span>
              {m.label}
            </span>
            <span className="seg__sub">{m.sub}</span>
          </button>
        )
      })}
    </div>
  )
}
