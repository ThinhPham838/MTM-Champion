import { groups, groupMatches, squads } from './data.js'
import { standings } from './standings.js'
import { form } from './matches.js'
import { matches, teams } from './tournament.js'
import Versus from './Versus.jsx'
import Summary from './Summary.jsx'
import Crest from './Crest.jsx'
import { Lineup } from './Roster.jsx'

const compare = [['points', 'Điểm vòng bảng'], ['won', 'Trận thắng'], ['gf', 'Bàn thắng'], ['ga', 'Bàn thua'], ['cards', 'Điểm thẻ']]

export default function MatchPage({ id }) {
  const match = matches[id - 1]
  const sides = [match.home, match.away]
  const known = sides.every((t) => teams.includes(t))
  const table = Object.values(groups).flatMap((g) => standings(g, groupMatches))
  const rows = sides.map((t) => table.find((r) => r.team === t))
  const forms = sides.map((t) => form(t, matches))
  const met = matches.filter((m) => m.id !== match.id && m.score && sides.includes(m.home) && sides.includes(m.away))
  const [home, away] = match.score ?? []
  const tallied = [0, 0]
  const events = [...match.goals.map((g) => ({ ...g, goal: true })), ...match.cards]
    .sort((a, b) => a.minute - b.minute)
    .map((e) => {
      if (e.goal) tallied[sides.indexOf(e.team)]++
      return { ...e, now: tallied.join(' - ') }
    })
  return (
    <>
      <Versus match={match}><Summary match={match} /></Versus>

      {match.score && (
        <section>
          <h2>Diễn biến</h2>
          {events.length > 0 && (
            <ol className="timeline">
              {events.map((e, i) => (
                <li key={i} className={e.team === match.home ? 'at-home' : 'at-away'}>
                  <b>{e.minute}′</b>
                  {!e.goal && <i className={e.red ? 'card red' : 'card'} />}
                  <span><strong>{e.player}</strong>{e.goal ? e.own && ' (phản lưới)' : e.red ? ' (thẻ đỏ)' : ' (thẻ vàng)'}</span>
                  {e.goal && <em>{e.now}</em>}
                </li>
              ))}
            </ol>
          )}
          {!match.goals.length && (
            <p className="empty">{home + away ? 'Người ghi bàn đang cập nhật.' : 'Trận đấu không có bàn thắng.'}</p>
          )}
        </section>
      )}

      {known ? (
        <>
          <section>
            <h2>Đối đầu</h2>
            {forms.some((f) => f.length) ? (
              <table className="compare">
                <thead><tr><th><Crest team={sides[0]} />{sides[0]}</th><td /><th><Crest team={sides[1]} />{sides[1]}</th></tr></thead>
                <tbody>
                  <tr><td>{forms[0].join(' ') || '–'}</td><th>Phong độ</th><td>{forms[1].join(' ') || '–'}</td></tr>
                  {compare.map(([key, name]) => (
                    <tr key={key}><td>{rows[0][key]}</td><th>{name}</th><td>{rows[1][key]}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="empty">Hai đội chưa đá trận nào ở giải này. Số liệu so sánh tự hiện sau lượt đầu.</p>
            )}
            {met.map((m) => <p key={m.id} className="met">Đã gặp ở {m.label.toLowerCase()}: {m.home} <b>{m.score.join(' - ')}</b> {m.away}</p>)}
          </section>
          <section>
            <h2>Đội hình</h2>
            <div className="two">
              {sides.map((t) => <div key={t}><h3><Crest team={t} />{t}</h3><Lineup team={t} squad={squads[t]} match={match} /></div>)}
            </div>
          </section>
        </>
      ) : (
        <p className="empty wait">Hai đội của trận này được xác định sau khi các trận trước kết thúc.</p>
      )}
    </>
  )
}
