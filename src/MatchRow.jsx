import { clock, day, winner } from './matches.js'
import Crest from './Crest.jsx'

const lost = (match, i) => winner(match) === 1 - i

// Hai đội, mỗi đội một dòng, tỷ số thẳng cột bên phải (dùng trong nhánh đấu).
export function Sides({ match }) {
  return [match.home, match.away].map((team, i) => (
    <span key={i} className={lost(match, i) ? 'side out' : 'side'}>
      <Crest team={team} />{team}
      <b>{match.score?.[i]}{match.pens && <small> ({match.pens[i]})</small>}</b>
    </span>
  ))
}

// Hai đội hai bên, ở giữa là tỷ số hoặc giờ đá. hourOnly: lịch đã gom theo ngày nên không nhắc lại ngày.
export default function MatchRow({ match, hourOnly }) {
  const { id, label, time, venue, home, away, score, pens } = match
  return (
    <li>
      <a className="match" href={`#/tran/${id}`}>
        <small>{[!hourOnly && time && day(time), label, venue].filter(Boolean).join(', ')}</small>
        <span className={lost(match, 0) ? 'side out' : 'side'}>{home}<Crest team={home} /></span>
        <b className={score ? 'dark' : undefined}>
          {score ? score.join(' - ') : time ? clock(time) : 'VS'}
          {pens && <small>{`pen ${pens.join(' - ')}`}</small>}
        </b>
        <span className={lost(match, 1) ? 'side out' : 'side'}><Crest team={away} />{away}</span>
      </a>
    </li>
  )
}
