import { useEffect, useState } from 'react'
import { clock, countdown, day, kickoff, when } from './matches.js'
import TeamName from './TeamName.jsx'

function Countdown({ time }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const left = kickoff(time) - now
  if (left <= 0) return <p className="waiting">Đã tới giờ đá, chờ kết quả</p>
  const parts = countdown(left)
  return (
    <div className="countdown" role="timer" aria-label="Thời gian còn lại">
      {['ngày', 'giờ', 'phút', 'giây'].map((unit, i) => (
        <span key={unit}><b>{String(parts[i]).padStart(2, '0')}</b>{unit}</span>
      ))}
    </div>
  )
}

// Trận kế tiếp trên trang chủ, kiểu tấm vé: ngày giờ bên trái, hai đội bên phải.
export function Ticket({ match: { id, home, away, time, venue, label } }) {
  const [weekday, date] = time ? day(time).split(', ') : ['Chưa có ngày giờ', 'Chờ xếp']
  return (
    <section>
      <h2>Trận sắp tới</h2>
      <div className="ticket">
        <div className="dark">
          <b>{date}</b>
          <span>{weekday}{time && `, ${clock(time)}`}</span>
          {venue && <span>{venue}</span>}
        </div>
        <div>
          <small>{label}</small>
          <h3><TeamName name={home} /></h3>
          <h3><TeamName name={away} /></h3>
        </div>
        <div>
          {time && <Countdown time={time} />}
          <a className="action" href={`#/tran/${id}`}>Xem trận đấu</a>
        </div>
      </div>
    </section>
  )
}

export default function Versus({ match, children }) {
  const { home, away, score, pens, time, venue, label } = match
  return (
    <section className="versus bleed dark">
      <img src="./ball.webp" alt="" />
      <p className="versus-label">{label}</p>
      <h1>
        <TeamName name={home} />{' '}
        <span className="middle">{score ? `${score[0]} - ${score[1]}` : 'VS'}</span>{' '}
        <TeamName name={away} />
      </h1>
      {pens && <p>Luân lưu {pens.join(' - ')}</p>}
      {!score && time && <Countdown time={time} />}
      <p>{[when(time), venue].filter(Boolean).join(', ')}</p>
      {children}
    </section>
  )
}
