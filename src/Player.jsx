import { squads } from './data.js'
import { record } from './bans.js'
import { scorers, when } from './matches.js'
import { discipline, matches, teams } from './tournament.js'
import { kit } from './Locker.jsx'
import Crest from './Crest.jsx'
import Roster, { Portrait, role } from './Roster.jsx'

const at = (minutes) => minutes.map((m) => `${m}′`).join(', ')
const gap = (team, match) => (match.home === team ? match.away : match.home)

function status(ban, yellow, team) {
  if (ban) return `Treo giò vì ${ban.reason}, nghỉ ${ban.next ? `trận gặp ${gap(team, ban.next)}` : 'trận kế tiếp'}.`
  if (yellow) return 'Đang có 1 thẻ vàng. Thêm 1 thẻ nữa là nghỉ một trận.'
  return 'Không bị treo giò.'
}

export default function Player({ id, number }) {
  const team = teams[id - 1]
  const squad = squads[team]
  const player = squad.players.find((p) => p.number === +number)
  const rows = record(matches, team, player.name)
  const bans = discipline.bans.filter((b) => b.team === team && b.player === player.name)
  const active = bans.find((b) => b.active)
  const sum = (key) => rows.reduce((n, r) => n + r[key].length, 0)
  const goals = sum('goals')
  const table = scorers(matches)
  const facts = [
    ['Bàn thắng', goals],
    ['Hạng ghi bàn', goals ? table.filter((s) => s.goals > goals).length + 1 : '–'],
    ['Thẻ vàng', sum('yellow')],
    ['Thẻ đỏ', sum('red')],
  ]
  return (
    <>
      <section className="player-head bleed dark">
        <Portrait photo={player.photo} seed={id * 5 + player.number} />
        <div>
          <a className="team-link" href={`#/doi/${id}`}><Crest team={team} />{team}</a>
          <h1><b style={kit(id - 1)}>{player.number}</b>{player.name}</h1>
          {role(player, squad.captain) && <p>{role(player, squad.captain)}</p>}
          <p className={active ? 'state banned' : 'state'}>{status(active, discipline.yellow[`${team}|${player.name}`], team)}</p>
          <dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </section>
      <section>
        <h2>Qua từng trận</h2>
        <ul className="matches record">
          {rows.map(({ match, goals, own, yellow, red }) => {
            const out = bans.some((b) => b.next?.id === match.id)
            const did = [
              out && 'Nghỉ vì treo giò',
              goals.length && `Ghi bàn ${at(goals)}`,
              own.length && `Phản lưới ${at(own)}`,
              yellow.length && `Thẻ vàng ${at(yellow)}`,
              red.length && `Thẻ đỏ ${at(red)}`,
            ].filter(Boolean)
            return (
              <li key={match.id}>
                <a href={`#/tran/${match.id}`}>
                  <span className="side"><Crest team={gap(team, match)} />{gap(team, match)}</span>
                  <b>{match.score ? (match.home === team ? match.score : [...match.score].reverse()).join(' - ') : 'VS'}</b>
                  <small className={out ? 'banned' : undefined}>{did.join('. ') || (match.score ? 'Không ghi bàn, không thẻ' : when(match.time))}</small>
                </a>
              </li>
            )
          })}
        </ul>
      </section>
      {squad.players.length > 1 && (
        <section>
          <h2>Đồng đội</h2>
          <Roster team={team} squad={{ ...squad, players: squad.players.filter((p) => p !== player) }} />
        </section>
      )}
    </>
  )
}

// Danh sách đang bị treo giò, cho trang xếp hạng.
export function Bans() {
  const list = discipline.bans.filter((b) => b.active)
  return (
    <section>
      <h2>Treo giò</h2>
      {list.length ? (
        <ul className="matches bans">
          {list.map((b) => {
            const { number } = squads[b.team].players.find((p) => p.name === b.player) ?? {}
            const name = <strong><Crest team={b.team} />{b.player}</strong>
            return (
              <li key={b.team + b.player + b.from.id}>
                {number === undefined ? name : <a href={`#/doi/${teams.indexOf(b.team) + 1}/${number}`}>{name}</a>}
                <span>{b.team}, {b.reason}</span>
                <span className="banned">Nghỉ {b.next ? `trận gặp ${gap(b.team, b.next)}` : 'trận kế tiếp'}</span>
              </li>
            )
          })}
        </ul>
      ) : <p className="empty">Không có cầu thủ nào bị treo giò.</p>}
    </section>
  )
}
