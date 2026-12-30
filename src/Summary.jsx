import { tally } from './matches.js'

const Ball = () => (
  <svg className="goal-icon" viewBox="0 0 20 20" role="img" aria-label="Bàn thắng">
    <circle cx="10" cy="10" r="9" fill="#fff" />
    <path d="M10 6l3.8 2.8-1.4 4.4H7.6L6.2 8.8zM10 1v5M18.6 7.5l-4.8 1.3M15.4 17.2l-3-4M4.6 17.2l3-4M1.4 7.5l4.8 1.3" fill="#14110a" stroke="#14110a" strokeWidth="1.2" />
  </svg>
)

// Ai ghi bàn, ai nhận thẻ; đội nhà bên trái, đội khách bên phải.
export default function Summary({ match: { home, away, goals = [], cards = [] } }) {
  const rows = [
    [<Ball />, goals],
    [<i className="card" role="img" aria-label="Thẻ vàng" />, cards.filter((c) => !c.red)],
    [<i className="card red" role="img" aria-label="Thẻ đỏ" />, cards.filter((c) => c.red)],
  ].filter(([, events]) => events.length)
  if (!rows.length) return null
  const side = (events, team) => (
    <ul>
      {tally(events, team).map((p) => (
        <li key={p.player + p.own}>{p.player}{p.own && ' (phản lưới)'} <span>{p.minutes.map((m) => `${m}′`).join(', ')}</span></li>
      ))}
    </ul>
  )
  return (
    <div className="summary">
      {rows.map(([icon, events], i) => (
        <div key={i}>{side(events, home)}{icon}{side(events, away)}</div>
      ))}
    </div>
  )
}
