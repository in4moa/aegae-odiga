import { conditionsForMode } from '../lib/modes.js'

export default function FilterPanel({ open, mode, conditions, onToggle, onReset }) {
  const defs = conditionsForMode(mode)
  return (
    <div className={`filters ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="filters__card">
        <div className="filters__head">
          <span className="filters__title">편의 조건</span>
          {conditions.length > 0 && (
            <button type="button" className="filters__reset" onClick={onReset}>
              선택 해제
            </button>
          )}
        </div>
        <div className="filters__chips">
          {defs.map((c) => {
            const on = conditions.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                className={`chip chip--soft ${on ? 'is-on' : ''}`}
                onClick={() => onToggle(c.id)}
                aria-pressed={on}
                tabIndex={open ? 0 : -1}
              >
                {on && <span className="chip__check" aria-hidden="true">✓</span>}
                {c.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
