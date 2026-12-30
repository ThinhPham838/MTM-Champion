import { groups } from './data.js'
import { teams } from './tournament.js'

// Tâm sáu chiếc áo trong ảnh, tính theo % chiều ngang.
const shirts = [17.3, 30.5, 43.7, 57, 70.4, 83.5]
const inks = ['#17233f', '#17233f', '#f4f1ea', '#ffffff', '#f4f1ea', '#d9b877']
// Thân áo và tay áo của từng đội, cho ô số cầu thủ.
const cloth = [['#eceef0', '#17233f'], ['#f1f4f6', '#7dbbe0'], ['#163a7a', '#6b1f33'], ['#b3151f', '#f1f4f6'], ['#16171a', '#b3151f'], ['#16171a', '#d9b877']]
export function kit(index) {
  const [body, sleeve] = cloth[index]
  return { color: inks[index], background: `linear-gradient(90deg, ${sleeve} 12%, ${body} 12% 88%, ${sleeve} 88%)` }
}

// Tên và số in trên lưng áo. Khung cha phải rộng bằng cả tấm ảnh (class photo).
function Print({ index }) {
  return (
    <span className="print" aria-hidden="true" style={{ left: `${shirts[index]}%`, color: inks[index] }}>
      {teams[index].replace('Đội ', '')}
      <b>10</b>
    </span>
  )
}

// Cắt ảnh phòng thay đồ quanh một chiếc áo. wide: khung rộng bao nhiêu % ảnh.
export function Shirt({ index, wide }) {
  return (
    <div className="photo" style={{ width: `${10000 / wide}%`, left: `${((wide / 2 - shirts[index]) / wide) * 100}%` }}>
      <img src="./locker.webp" alt="" />
      <Print index={index} />
    </div>
  )
}

const groupOf = (team) => Object.keys(groups).find((g) => groups[g].includes(team))

let rolled = false // mỗi lần mở trang chỉ lăn một lần

export default function Locker({ title, ball, children }) {
  return (
    <section className="locker bleed dark">
      <div className="locker-text">
        <h1>{title}</h1>
        {children}
      </div>
      <div className="room">
        <div className="photo">
          <img src="./locker.webp" alt="Phòng thay đồ treo sáu chiếc áo đấu của sáu đội" />
          {teams.map((team, i) => <Print key={team} index={i} />)}
          {teams.map((team, i) => (
            <a key={team} href={`#/doi/${i + 1}`} style={{ left: `${shirts[i]}%` }}>
              <strong>{team}</strong>
              Bảng {groupOf(team)}
            </a>
          ))}
          {ball && (
            <span className={rolled ? 'ball' : 'ball rolling'} onAnimationEnd={() => { rolled = true }}>
              <img src="./football.webp" alt="" />
            </span>
          )}
        </div>
      </div>
      {/* Màn hẹp: mỗi áo một ô, thay cho ảnh phòng thay đồ phải vuốt ngang. */}
      <ul className="hangers">
        {teams.map((team, i) => (
          <li key={team}>
            <a href={`#/doi/${i + 1}`}>
              <div className="shirt hang"><Shirt index={i} wide={15.5} /></div>
              <strong>{team}</strong>
              <span>Bảng {groupOf(team)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
