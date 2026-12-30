import Crest from './Crest.jsx'
import { teams } from './tournament.js'

// "Nhất A", "Thắng BK1"... chưa phải đội thật nên không có link.
export default function TeamName({ name }) {
  const i = teams.indexOf(name)
  return i < 0 ? <span className="tbd">{name}</span> : <a className="team-link" href={`#/doi/${i + 1}`}><Crest team={name} />{name}</a>
}
