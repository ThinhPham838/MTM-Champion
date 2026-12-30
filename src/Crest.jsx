import { teams } from './tournament.js'

// Huy hiệu số n là của đội thứ n trong squads. Chỗ chưa có đội thật thì không hiện.
export default function Crest({ team }) {
  const i = teams.indexOf(team)
  return i < 0 ? null : <img className="crest" src={`./crest/${i + 1}.webp`} alt="" />
}
