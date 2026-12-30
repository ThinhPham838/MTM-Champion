import { matches } from './tournament.js'
import { when, winner } from './matches.js'
import Reveal from './Reveal.jsx'

function Tie({ match, className }) {
  const won = winner(match)
  return (
    <Reveal className={`tie ${className}`}>
      <a href={`#/tran/${match.id}`}>
        <small>{match.label}</small>
        {[match.home, match.away].map((team, i) => (
          <span key={i} className={won === i ? 'won' : won === null ? '' : 'out'}>
            {team}
            <b>{match.score?.[i]}{match.pens && <small> ({match.pens[i]})</small>}</b>
          </span>
        ))}
        <small>{when(match.time)}</small>
      </a>
    </Reveal>
  )
}

export default function Bracket() {
  const [semi1, semi2, third, final] = matches.slice(-4)
  const champion = winner(final) === null ? null : [final.home, final.away][winner(final)]
  return (
    <section className="road">
      <h2>Đường tới cúp</h2>
      <div className="bracket">
        <Tie match={semi1} className="semi1" />
        <Tie match={semi2} className="semi2" />
        <div className="trophy">
          <img src="./cup.webp" alt="" />
          {champion && <p>Vô địch<strong>{champion}</strong></p>}
        </div>
        <Tie match={final} className="final" />
        <Tie match={third} className="third" />
      </div>
    </section>
  )
}
