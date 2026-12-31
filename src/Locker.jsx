import { useEffect, useState } from 'react'
import { groups } from './data.js'
import { teams } from './tournament.js'
import Crest from './Crest.jsx'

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

// Phòng thay đồ xem từng đội: máy quay lia tới chiếc áo được chọn, nhòe ngang trong lúc lia.
export default function Locker({ title, children }) {
  const [index, setIndex] = useState(0)
  const [moving, setMoving] = useState(false)
  useEffect(() => {
    if (!moving) return
    const timer = setTimeout(() => setMoving(false), 480)
    return () => clearTimeout(timer)
  }, [moving, index])
  const team = teams[index]
  return (
    <section className="locker bleed dark" style={{ '--shirt': shirts[index] }}>
      <svg width="0" height="0" aria-hidden="true"><filter id="pan"><feGaussianBlur stdDeviation="26 0" /></filter></svg>
      <div className="room">
        <div className={moving ? 'view moving' : 'view'}>
          <div className="photo">
            <img src="./locker.webp" alt="" />
            {teams.map((name, i) => <Print key={name} index={i} />)}
          </div>
        </div>
        <div className="dim" />
      </div>
      <div className="locker-text">
        <h1>{title}</h1>
        {children}
        <div className="now" aria-live="polite">
          <Crest team={team} />
          <strong>{team}</strong>
          <span>Bảng {groupOf(team)}</span>
        </div>
        <div className="locker-links">
          <a className="action" href={`#/doi/${index + 1}`}>Xem đội hình</a>
          <a className="plain" href="#/lich">Xem lịch thi đấu</a>
        </div>
        <div className="picker" role="group" aria-label="Chọn đội">
          {teams.map((name, i) => (
            <button key={name} aria-label={name} aria-pressed={i === index} onClick={() => { if (i !== index) { setIndex(i); setMoving(true) } }}><Crest team={name} /></button>
          ))}
        </div>
      </div>
    </section>
  )
}
