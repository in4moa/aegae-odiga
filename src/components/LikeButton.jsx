import { HeartLineIcon } from '../lib/icons.jsx'

/**
 * ♡ / ❤️ 찜 토글 — 지도 미니 카드 · 목록 카드 · 상세 시트 헤더 · 홈 카드가 같이 쓴다.
 * 누를 때마다 하트가 톡 튀는 바운스(heartPop)가 다시 시작된다(key 로 재발동).
 * 카드 전체가 눌리는 자리에서는 stopPropagation 으로 상세 열림을 막는다.
 */
export default function LikeButton({ liked = false, onToggle, size = 'md', className = '', name = '' }) {
  const who = name ? `${name} ` : ''
  return (
    <button
      type="button"
      className={`like like--${size} ${liked ? 'is-on' : ''} ${className}`.trim()}
      onClick={(e) => {
        e.stopPropagation()
        if (onToggle) onToggle(e)
      }}
      aria-pressed={liked}
      aria-label={liked ? `${who}찜 해제` : `${who}찜하기`}
      title={liked ? '찜 해제' : '찜하기'}
    >
      <span key={liked ? 'on' : 'off'} className="like__ico">
        <HeartLineIcon filled={liked} />
      </span>
    </button>
  )
}
