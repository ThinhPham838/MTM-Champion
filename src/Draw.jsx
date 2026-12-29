import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { groups } from './data.js'
import { emptyDraw, move, drawNext, restore, toData, SIZE } from './draw.js'
import Icon3D from './Icon3D.jsx'

const teams = Object.values(groups).flat()
const KEY = 'boc-tham'

export default function Draw() {
  const [state, setState] = useState(() => restore(localStorage.getItem(KEY), teams))
  const [spinning, setSpinning] = useState(false)
  const [copied, setCopied] = useState('')
  const done = state.pool.length === 0

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])

  // Banh quay một nhịp rồi mới lộ đội.
  useEffect(() => {
    if (!spinning) return
    const timer = setTimeout(() => {
      setState((s) => drawNext(s))
      setSpinning(false)
    }, 900)
    return () => clearTimeout(timer)
  }, [spinning])

  const place = (team, to) => {
    setCopied('')
    setState((s) => move(s, team, to))
  }

  const drop = (team, point) => {
    const zone = document
      .elementsFromPoint(point.x - window.scrollX, point.y - window.scrollY)
      .find((el) => el.dataset.zone)
    if (zone) place(team, zone.dataset.zone)
  }

  const copy = () =>
    navigator.clipboard.writeText(toData(state)).then(
      () => setCopied('Đã chép. Dán đè phần groups và groupMatches trong src/data.js.'),
      () => setCopied('Trình duyệt không cho chép. Hãy chụp màn hình kết quả.'),
    )

  const card = (team, zone) => (
    <motion.li
      key={team}
      layoutId={team}
      drag
      dragSnapToOrigin
      whileDrag={{ scale: 1.08, zIndex: 9 }}
      onDragEnd={(_, info) => drop(team, info.point)}
      className="team-card"
    >
      <span>{team}</span>
      {zone === 'pool' ? (
        ['A', 'B'].map((g) => (
          <button key={g} disabled={state[g].length >= SIZE} onClick={() => place(team, g)} aria-label={`Đưa ${team} vào bảng ${g}`}>{g}</button>
        ))
      ) : (
        <button onClick={() => place(team, 'pool')} aria-label={`Đưa ${team} ra khỏi bảng ${zone}`}>×</button>
      )}
    </motion.li>
  )

  return (
    <>
      <h1 className="page-title">Bốc thăm chia bảng<Icon3D name="ball" size={96} /></h1>
      <p className="hint">Bấm bốc thăm, hoặc kéo đội thả vào bảng. Kết quả chỉ lưu trên máy này.</p>

      <div className={`drum${spinning ? ' spinning' : ''}`}>
        <Icon3D name="ball" size={150} />
        <button className="action" disabled={done || spinning} onClick={() => setSpinning(true)}>
          {done ? 'Đã đủ hai bảng' : spinning ? 'Đang bốc…' : 'Bốc thăm'}
        </button>
      </div>

      <ul className="pool" data-zone="pool" aria-label="Đội chưa vào bảng">{state.pool.map((t) => card(t, 'pool'))}</ul>

      <div className="draw-groups">
        {['A', 'B'].map((g) => (
          <section key={g} className="zone" data-zone={g}>
            <h2>Bảng {g}</h2>
            <ul aria-live="polite">{state[g].map((t) => card(t, g))}</ul>
            {state[g].length < SIZE && <p>Còn {SIZE - state[g].length} chỗ</p>}
          </section>
        ))}
      </div>

      <div className="draw-actions">
        <button className="action" disabled={!done} onClick={copy}>Chép kết quả</button>
        <button className="plain" onClick={() => { setCopied(''); setState(emptyDraw(teams)) }}>Bốc lại từ đầu</button>
      </div>
      <p className="hint" role="status">{copied}</p>
    </>
  )
}
