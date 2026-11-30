import { COMPANION_MODES, modeIndex } from '../lib/modes.js'
import { PawIcon } from '../lib/icons.jsx'

/**
 * 동반 대상 3단 전환 — 전체 / 애기어디가 / 강아지어디가
 * 선택된 칸은 버터 옐로우 슬라이딩 필로 감싸고, 그 아래에 귀여운 서브 라벨을 보여준다.
 */
export default function CompanionSwitch({ mode, onChange }) {
  return (
    <div className="seg" role="tablist" aria-label="누구와 함께 가나요">
      <span className="seg__thumb" aria-hidden="true" style={{ '--idx': modeIndex(mode) }} />
      {COMPANION_MODES.map((m) => {
        const on = mode === m.id
        return (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={on}
            className={`seg__item ${on ? 'is-on' : ''}`}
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
