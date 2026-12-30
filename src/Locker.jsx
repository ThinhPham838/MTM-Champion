import { groups } from './data.js'
import { teams } from './tournament.js'

// Tâm sáu chiếc áo trong ảnh, tính theo % chiều ngang.
export const shirts = [17.3, 30.5, 43.7, 57, 70.4, 83.5]
const inks = ['#17233f', '#17233f', '#f4f1ea', '#ffffff', '#f4f1ea', '#d9b877']

// Tên và số in trên lưng áo. Khung cha phải rộng bằng cả tấm ảnh (class photo).
export function Print({ index }) {
  return (
    <span className="print" aria-hidden="true" style={{ left: `${shirts[index]}%`, color: inks[index] }}>
      {teams[index].replace('Đội ', '')}
      <b>10</b>
    </span>
  )
}

export default function Locker({ as: Title = 'h2' }) {
  return (
    <section className="locker bleed" aria-label="Các đội tham dự">
      <div className="locker-text">
        <Title>Các đội</Title>
        <p>Chọn một chiếc áo để xem đội.</p>
      </div>
      <div className="room" tabIndex={-1}>
        <div className="photo">
          <img src="./locker.webp" alt="Phòng thay đồ treo sáu chiếc áo đấu của sáu đội" />
          {teams.map((team, i) => <Print key={team} index={i} />)}
          {teams.map((team, i) => (
            <a key={team} href={`#/doi/${i + 1}`} style={{ left: `${shirts[i]}%` }}>
              <strong>{team}</strong>
              Bảng {Object.keys(groups).find((g) => groups[g].includes(team))}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
