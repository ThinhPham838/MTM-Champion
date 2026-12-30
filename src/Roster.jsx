export default function Roster({ squad: { captain, players } }) {
  if (!players.length) return <p className="empty">Danh sách cầu thủ đang cập nhật.</p>
  return (
    <ul className="roster">
      {[...players].sort((a, b) => a.number - b.number).map((p) => (
        <li key={p.number}>
          <b>{p.number}</b>
          <span><strong>{p.name}</strong>{[p.position, p.name === captain && 'Đội trưởng'].filter(Boolean).join(', ')}</span>
        </li>
      ))}
    </ul>
  )
}
