import { groups, groupMatches, squads } from './data.js'
import { standings } from './standings.js'
import { scorers } from './matches.js'
import { matches, teams } from './tournament.js'
import Locker, { Print, shirts } from './Locker.jsx'
import Roster from './Roster.jsx'
import MatchRow from './MatchRow.jsx'

export default function Team({ id }) {
  const team = teams[id - 1]
  if (!team) return <Locker as="h1" />
  const group = Object.keys(groups).find((g) => groups[g].includes(team))
  const table = standings(groups[group], groupMatches)
  const row = table.find((r) => r.team === team)
  const best = scorers(matches).find((s) => s.team === team)
  // Cắt ảnh phòng thay đồ quanh chiếc áo của đội, khung rộng 27% ảnh.
  const left = `${((13.5 - shirts[id - 1]) / 27) * 100}%`
  const facts = [
    ['Bảng', group],
    ['Hạng trong bảng', row.played ? table.indexOf(row) + 1 : '–'],
    ['Điểm', row.points],
    ['Bàn thắng', row.gf],
  ]
  return (
    <>
      <section className="team-head">
        <div className="shirt">
          <div className="photo" style={{ left }}>
            <img src="./locker.webp" alt={`Áo đấu của ${team}`} />
            <Print index={id - 1} />
          </div>
        </div>
        <div>
          <h1>{team}</h1>
          <p>Đội trưởng: {squads[team].captain || 'đang cập nhật'}</p>
          {best && <p>Ghi nhiều bàn nhất: {best.player}, {best.goals} bàn</p>}
          <dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </section>
      <section>
        <h2>Cầu thủ</h2>
        <Roster squad={squads[team]} />
      </section>
      <section>
        <h2>Các trận</h2>
        <ul>{matches.filter((m) => m.home === team || m.away === team).map((m) => <MatchRow key={m.id} match={m} />)}</ul>
      </section>
    </>
  )
}
