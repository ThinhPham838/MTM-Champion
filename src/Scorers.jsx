import { squads } from './data.js'
import { matches, teams } from './tournament.js'
import { scorers } from './matches.js'
import TeamName from './TeamName.jsx'

// Tên không có trong danh sách đội thì không có trang để mở.
function Name({ team, player }) {
  const found = squads[team].players.find((p) => p.name === player)
  return found ? <a href={`#/doi/${teams.indexOf(team) + 1}/${found.number}`}>{player}</a> : player
}

export default function Scorers({ limit }) {
  const list = scorers(matches)
  // Trang chủ (có limit) chỉ hiện khi đã có bàn thắng.
  if (!list.length && limit) return null
  return (
    <section className="scorers">
      <h2>Vua phá lưới</h2>
      {list.length ? (
        <ol>
          {list.slice(0, limit).map((s) => (
            <li key={s.team + s.player}>
              <b>{s.goals}</b>
              <strong><Name team={s.team} player={s.player} /></strong>
              <TeamName name={s.team} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty">Chưa có bàn thắng nào. Danh sách tự cập nhật sau trận đầu tiên.</p>
      )}
    </section>
  )
}
