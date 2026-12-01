import { COMPANION_MODES, modeIndex } from '../lib/modes.js'
import { CompanionIconRow } from './CompanionIcons.jsx'

/**
 * 동반 대상 3단 전환 — 전체 / 애기어디가 / 강아지어디가
 * 캐릭터는 탭 라벨 앞 16px 아이콘으로만 쓴다(작고 절제되게).
 */
export default function CompanionSwitch({ mode, onChange }) {
  return (
    <div className="seg" role="tablist" aria-label="누구와 함께 가나요" data-tone={mode}>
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
            data-sub={m.sub}
            onClick={() => onChange(m.id)}
          >
            <CompanionIconRow ids={m.chars} size={18} className="seg__chars" />
            <span className="seg__label">{m.label}</span>
          </button>
        )
      })}
    </div>
  )
}
