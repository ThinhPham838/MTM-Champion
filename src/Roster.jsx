const byNumber = (players) => [...players].sort((a, b) => a.number - b.number)
const role = (p, captain) => [p.position, p.name === captain && 'Đội trưởng'].filter(Boolean).join(', ')

// Danh sách gọn cho trang trận: số áo, tên, vị trí.
export function Lineup({ squad: { captain, players } }) {
  if (!players.length) return <p className="empty">Danh sách cầu thủ đang cập nhật.</p>
  return (
    <ul className="lineup">
      {byNumber(players).map((p) => <li key={p.number}><b>{p.number}</b><strong>{p.name}</strong><span>{role(p, captain)}</span></li>)}
    </ul>
  )
}

// Mỗi cầu thủ một ô số mang màu áo của đội.
export default function Roster({ squad: { captain, players }, kit }) {
  if (!players.length) return <p className="empty">Danh sách cầu thủ đang cập nhật.</p>
  return (
    <ul className="roster">
      {byNumber(players).map((p) => (
        <li key={p.number}>
          <b style={kit}>{p.number}</b>
          <span><strong>{p.name}</strong>{role(p, captain)}</span>
        </li>
      ))}
    </ul>
  )
}
