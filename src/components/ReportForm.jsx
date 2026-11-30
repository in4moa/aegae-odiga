import { useEffect, useState } from 'react'
import { CompanionIcon } from './CompanionIcons.jsx'

const STORAGE_KEY = 'aegae-odiga.reports.v1'

function loadReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const CATEGORY_OPTIONS = [
  { id: 'cafe', label: '카페', emoji: '☕' },
  { id: 'restaurant', label: '식당', emoji: '🍲' },
  { id: 'experience', label: '체험관', emoji: '🧪' },
  { id: 'park', label: '공원·산책', emoji: '🌿' },
  { id: 'stay', label: '숙소', emoji: '🏡' },
  { id: 'event', label: '지역행사', emoji: '🎪' }
]

const EMPTY = { name: '', category: 'cafe', address: '', dog: '', baby: '', memo: '', contact: '' }

export default function ReportForm() {
  const [form, setForm] = useState(EMPTY)
  const [reports, setReports] = useState([])
  const [flash, setFlash] = useState('')

  useEffect(() => setReports(loadReports()), [])

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.address.trim()) {
      setFlash('장소 이름과 주소는 꼭 적어 주세요.')
      return
    }
    const report = { ...form, at: new Date().toISOString() }
    const next = [report, ...reports]
    setReports(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* 저장 실패해도 화면에는 남긴다 */
    }
    setForm(EMPTY)
    setFlash('제보를 기기에 저장했어요. 정식 접수 기능은 다음 단계에서 연결됩니다.')
  }

  const copyAll = async () => {
    const text = reports
      .map((r) => `- ${r.name} (${r.category}) / ${r.address}\n  강아지: ${r.dog || '-'}\n  아이: ${r.baby || '-'}\n  메모: ${r.memo || '-'}`)
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      setFlash('제보 내용을 복사했어요. 원하는 곳에 붙여 넣어 주세요.')
    } catch {
      setFlash('복사가 막혀 있어요. 내용을 길게 눌러 직접 복사해 주세요.')
    }
  }

  return (
    <div className="report">
      <div className="hero">
        <div className="hero__stage" aria-hidden="true">
          <CompanionIcon id="baby_happy" size={104} className="hero__sticker hero__sticker--baby" />
          <CompanionIcon id="dog_heart" size={94} className="hero__sticker hero__sticker--dog" />
        </div>
        <div className="hero__text">
          <p className="hero__eyebrow">함께 알려 주세요</p>
          <h2 className="hero__title">좋았던 곳,<br />잊지 않게 남겨 주세요</h2>
          <p className="hero__sub">아이 의자도, 강아지 자리도 있는 곳이면 더 좋아요.</p>
        </div>
      </div>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field__label">장소 이름 <em>*</em></span>
          <input value={form.name} onChange={update('name')} placeholder="예: 해운대 바다뷰 카페" />
        </label>

        <div className="field">
          <span className="field__label">종류</span>
          <div className="catpick">
            {CATEGORY_OPTIONS.map((c) => (
              <button
                type="button"
                key={c.id}
                className={`catpick__item ${form.category === c.id ? 'is-on' : ''}`}
                onClick={() => setForm({ ...form, category: c.id })}
                aria-pressed={form.category === c.id}
              >
                <span aria-hidden="true">{c.emoji}</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field__label">주소 <em>*</em></span>
          <input value={form.address} onChange={update('address')} placeholder="도로명 주소" />
        </label>
        <label className="field">
          <span className="field__label">반려견 동반 조건</span>
          <input value={form.dog} onChange={update('dog')} placeholder="예: 실내 동반, 10kg 미만, 목줄 필수" />
        </label>
        <label className="field">
          <span className="field__label">아이 동반 조건</span>
          <input value={form.baby} onChange={update('baby')} placeholder="예: 유아 의자 있음, 키즈 공간" />
        </label>
        <label className="field">
          <span className="field__label">메모</span>
          <textarea value={form.memo} onChange={update('memo')} rows={2} placeholder="주차, 웨이팅, 찾아가는 길 등" />
        </label>
        <label className="field">
          <span className="field__label">연락처 <span className="field__opt">선택</span></span>
          <input value={form.contact} onChange={update('contact')} placeholder="확인에 필요할 때만 사용해요" />
        </label>

        <button className="btn btn--primary btn--wide" type="submit">제보 남기기</button>
        {flash && <p className="flash">{flash}</p>}
      </form>

      {reports.length > 0 && (
        <section className="report__list">
          <div className="report__list-head">
            <h3>내가 남긴 제보 {reports.length}건</h3>
            <button className="link" onClick={copyAll}>전체 복사</button>
          </div>
          {reports.map((r, i) => (
            <div className="report__item" key={`${r.name}-${i}`}>
              <strong>{r.name}</strong>
              <span>{r.address}</span>
              {r.dog && (
                <span className="report__pet">
                  <CompanionIcon id="dog_happy" size={15} /> {r.dog}
                </span>
              )}
              {r.baby && (
                <span className="report__pet">
                  <CompanionIcon id="baby_happy" size={15} /> {r.baby}
                </span>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
