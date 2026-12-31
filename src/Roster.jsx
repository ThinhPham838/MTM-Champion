const byNumber = (players) => [...players].sort((a, b) => a.number - b.number)
// Chưa có ảnh thật thì dùng dáng người ngược sáng: 6 ảnh, lật gương thành 12.
export function Portrait({ photo, seed }) {
  const n = seed % 12
  return <img className={!photo && n > 5 ? 'portrait flip' : 'portrait'} src={photo ?? `./player/${(n % 6) + 1}.webp`} alt="" loading="lazy" />
}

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

// Mỗi cầu thủ một thẻ ảnh, số áo mang màu của đội. Có ảnh thật thì thêm photo: './player/ten.webp' trong data.js.
export default function Roster({ squad: { captain, players }, kit, seed }) {
  if (!players.length) return <p className="empty">Danh sách cầu thủ đang cập nhật.</p>
  return (
    <ul className="roster">
      {byNumber(players).map((p) => (
        <li key={p.number}>
          <Portrait photo={p.photo} seed={seed + p.number} />
          <b style={kit}>{p.number}</b>
          <span><strong>{p.name}</strong>{role(p, captain)}</span>
        </li>
      ))}
    </ul>
  )
}
