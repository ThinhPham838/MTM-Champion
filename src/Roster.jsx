import { discipline, teams } from './tournament.js'
import { kit } from './Locker.jsx'

const byNumber = (players) => [...players].sort((a, b) => a.number - b.number)
// Chưa có ảnh thật thì dùng dáng người ngược sáng: 6 ảnh, lật gương thành 12.
export function Portrait({ photo, seed }) {
  const n = seed % 12
  return <img className={!photo && n > 5 ? 'portrait flip' : 'portrait'} src={photo ?? `./player/${(n % 6) + 1}.webp`} alt="" loading="lazy" />
}

export const role = (p, captain) => [p.position, p.name === captain && 'Đội trưởng'].filter(Boolean).join(', ')
const link = (team, p) => `#/doi/${teams.indexOf(team) + 1}/${p.number}`

// Danh sách gọn cho trang trận: số áo, tên, vị trí, ai phải nghỉ trận này.
export function Lineup({ team, squad: { captain, players }, match }) {
  if (!players.length) return <p className="empty">Danh sách cầu thủ đang cập nhật.</p>
  const ban = (p) => discipline.bans.find((b) => b.team === team && b.player === p.name && b.next?.id === match.id)
  return (
    <ul className="lineup">
      {byNumber(players).map((p) => <li key={p.number}><b>{p.number}</b><a href={link(team, p)}>{p.name}</a><span className={ban(p) && 'banned'}>{ban(p) ? `Treo giò, ${ban(p).reason}` : role(p, captain)}</span></li>)}
    </ul>
  )
}

// Mỗi cầu thủ một thẻ ảnh, số áo mang màu của đội. Có ảnh thật thì thêm photo: './player/ten.webp' trong data.js.
export default function Roster({ team, squad: { captain, players } }) {
  if (!players.length) return <p className="empty">Danh sách cầu thủ đang cập nhật.</p>
  const i = teams.indexOf(team)
  return (
    <ul className="roster">
      {byNumber(players).map((p) => (
        <li key={p.number}>
          <a href={link(team, p)}>
            <Portrait photo={p.photo} seed={(i + 1) * 5 + p.number} />
            <b style={kit(i)}>{p.number}</b>
            {discipline.bans.some((b) => b.active && b.team === team && b.player === p.name) && <em>Treo giò</em>}
            <span><strong>{p.name}</strong>{role(p, captain)}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
