import { matches } from './tournament.js'
import { when, winner } from './matches.js'
import MatchRow, { Sides } from './MatchRow.jsx'

function Tie({ match, className, children }) {
  return (
    <a className={className} href={`#/tran/${match.id}`}>
      {children}
      <div>
        <small>{match.label}</small>
        <Sides match={match} />
        {match.time && <small>{when(match.time)}</small>}
      </div>
    </a>
  )
}

export default function Bracket() {
  const [semi1, semi2, third, final] = matches.slice(-4)
  const champion = [final.home, final.away][winner(final)]
  return (
    <section>
      <h2>Đường tới cúp</h2>
      <div className="bracket">
        <Tie match={semi1} className="tie" />
        <Tie match={semi2} className="tie" />
        <Tie match={final} className="trophy dark">
          <img src="./cup.webp" alt="" />
          {champion && <p>Vô địch<strong>{champion}</strong></p>}
        </Tie>
      </div>
      <ul className="matches"><MatchRow match={third} /></ul>
    </section>
  )
}
