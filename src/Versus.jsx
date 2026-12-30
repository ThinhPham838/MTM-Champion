import { useEffect, useState } from 'react'
import { countdown, kickoff, when } from './matches.js'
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

// Hai đội đứng hai bên vạch giữa sân. Trang chủ dùng h2, trang trận dùng h1.
export default function Versus({ match, as: Title = 'h2', heading, children }) {
  const { home, away, score, pens, time, venue, label } = match
  return (
    <section className="versus bleed">
      <img src="./ball.webp" alt="" />
      <p className="versus-label">{heading ? `${heading}: ${label}` : label}</p>
      <Title>
        <TeamName name={home} />{' '}
        <span className="middle">{score ? `${score[0]} - ${score[1]}` : 'VS'}</span>{' '}
        <TeamName name={away} />
      </Title>
      {pens && <p>Luân lưu {pens.join(' - ')}</p>}
      {!score && time && <Countdown time={time} />}
      <p>{[when(time), venue].filter(Boolean).join(' · ')}</p>
      {children}
    </section>
  )
}
