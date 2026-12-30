import { groups, groupMatches, squads } from './data.js'
import { standings } from './standings.js'
import { form } from './matches.js'
import { matches, teams } from './tournament.js'
import Versus from './Versus.jsx'
import Roster from './Roster.jsx'

const compare = [['points', 'Điểm vòng bảng'], ['won', 'Trận thắng'], ['gf', 'Bàn thắng'], ['ga', 'Bàn thua'], ['cards', 'Điểm thẻ']]

export default function MatchPage({ id }) {
  const match = matches[id - 1]
  const sides = [match.home, match.away]
  const known = sides.every((t) => teams.includes(t))
  const table = Object.values(groups).flatMap((g) => standings(g, groupMatches))
  const rows = sides.map((t) => table.find((r) => r.team === t))
  const forms = sides.map((t) => form(t, matches))
  const met = matches.filter((m) => m.id !== match.id && m.score && sides.includes(m.home) && sides.includes(m.away))
  const goals = [...match.goals].sort((a, b) => a.minute - b.minute)
  return (
    <>
      <Versus match={match} as="h1" />

      {match.score && (
        <section>
          <h2>Diễn biến</h2>
          {goals.length ? (
            <ol className="timeline">
              {goals.map((g, i) => (
                <li key={i} className={g.team === match.home ? 'at-home' : 'at-away'}>
                  <b>{g.minute}′</b>
                  <span><strong>{g.player}</strong>{g.own && ' (phản lưới)'}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="empty">{match.score[0] + match.score[1] ? 'Người ghi bàn đang cập nhật.' : 'Trận đấu không có bàn thắng.'}</p>
          )}
        </section>
      )}

      {known ? (
        <>
          <section>
            <h2>Đối đầu</h2>
            {forms.some((f) => f.length) ? (
              <table className="compare">
                <thead><tr><th>{sides[0]}</th><td /><th>{sides[1]}</th></tr></thead>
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
              {sides.map((t) => <div key={t}><h3>{t}</h3><Roster squad={squads[t]} /></div>)}
            </div>
          </section>
        </>
      ) : (
        <p className="empty wait">Hai đội của trận này được xác định sau khi các trận trước kết thúc.</p>
      )}
    </>
  )
}
