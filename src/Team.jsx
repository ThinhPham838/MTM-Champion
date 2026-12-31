import { groups, groupMatches, squads } from './data.js'
import { standings } from './standings.js'
import { scorers } from './matches.js'
import { matches, teams } from './tournament.js'
import Locker, { kit, Shirt } from './Locker.jsx'
import Crest from './Crest.jsx'
import Roster from './Roster.jsx'
import MatchRow from './MatchRow.jsx'

export default function Team({ id }) {
  const team = teams[id - 1]
  if (!team) return <Locker title="Các đội"><p>Bấm huy hiệu để đổi đội.</p></Locker>
  const group = Object.keys(groups).find((g) => groups[g].includes(team))
  const table = standings(groups[group], groupMatches)
  const row = table.find((r) => r.team === team)
  const best = scorers(matches).find((s) => s.team === team)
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
          <Shirt index={id - 1} wide={27} />
        </div>
        <div>
          <h1><Crest team={team} />{team}</h1>
          <p>Đội trưởng: {squads[team].captain || 'đang cập nhật'}</p>
          {best && <p>Ghi nhiều bàn nhất: {best.player}, {best.goals} bàn</p>}
          <dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </section>
      <section>
        <h2>Cầu thủ</h2>
        <Roster squad={squads[team]} kit={kit(id - 1)} seed={id * 5} />
      </section>
      <section>
        <h2>Các trận</h2>
        <ul className="matches">{matches.filter((m) => m.home === team || m.away === team).map((m) => <MatchRow key={m.id} match={m} />)}</ul>
      </section>
    </>
  )
}
