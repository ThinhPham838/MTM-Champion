import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { groupMatches, squads } from './data.js'
import { features } from './features.js'
import { pairs, ranking } from './market.js'
import { loadMarket } from './Btc.jsx'
import { drawSeeded, emptyDraw, fitsPots, move, drawNext, nextPot, restore, toData, SIZE } from './draw.js'
import { teams } from './tournament.js'
import { Shirt } from './Locker.jsx'
import Crest from './Crest.jsx'

const KEY = 'boc-tham'
const zones = ['A', 'B']

export default function Draw() {
  const [state, setState] = useState(() => restore(localStorage.getItem(KEY), teams))
  const [spinning, setSpinning] = useState(false)
  const [roll, setRoll] = useState(0)
  const [last, setLast] = useState(null)
  const [manual, setManual] = useState(false)
  const [copied, setCopied] = useState('')
  const [pots] = useState(() => {
    const rows = features.type && ranking(squads, loadMarket())
    return rows ? pairs(rows) : null
  })
  const broken = pots && !fitsPots(state, pots)
  const waiting = pots ? nextPot(state, pots) : state.pool
  const done = state.pool.length === 0
  const lastZone = zones.find((g) => state[g].includes(last))
  const shown = spinning ? waiting[roll % waiting.length] : lastZone && last

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])

  // Áo các đội còn lại chạy qua một nhịp rồi mới lộ kết quả. Trong lúc đó khóa xếp tay nên state không đổi.
  useEffect(() => {
    if (!spinning) return
    const ticker = setInterval(() => setRoll((n) => n + 1), 80)
    const timer = setTimeout(() => {
      const next = pots ? drawSeeded(state, pots) : drawNext(state)
      setLast(state.pool.find((t) => !next.pool.includes(t)))
      setState(next)
      setSpinning(false)
    }, 900)
    return () => { clearInterval(ticker); clearTimeout(timer) }
  }, [spinning])

  const place = (team, to) => {
    const next = move(state, team, to)
    if (spinning || (pots && to !== 'pool' && !fitsPots(next, pots))) return
    setCopied('')
    setLast(team)
    setState(next)
  }

  const drop = (team, point) => {
    const zone = document
      .elementsFromPoint(point.x - window.scrollX, point.y - window.scrollY)
      .find((el) => el.dataset.zone)
    if (zone) place(team, zone.dataset.zone)
  }

  const copy = () =>
    navigator.clipboard.writeText(toData(state, groupMatches)).then(
      () => setCopied('Đã chép. Dán đè phần groups và groupMatches trong src/data.js.'),
      () => setCopied('Trình duyệt không cho chép. Hãy chụp màn hình kết quả.'),
    )

  const draggable = (team) => ({
    layoutId: team,
    drag: true,
    dragSnapToOrigin: true,
    whileDrag: { scale: 1.08, zIndex: 9 },
    onDragEnd: (_, info) => drop(team, info.point),
  })

  return (
    <>
      <h1 className="page-title">Bốc thăm chia bảng</h1>
      <p className="hint">Mỗi lần bấm mở một chiếc áo. Kết quả chỉ lưu trên máy này.</p>
      {features.type && (
        <p className="hint">
          {pots ? `Theo hạt giống, hai đội cùng cặp luôn khác bảng: ${pots.map((p) => p.join(' – ')).join('; ')}.` : 'Chưa có hạt giống nên đang bốc ngẫu nhiên.'}
        </p>
      )}
      {broken && <p className="problem" role="alert">Kết quả đang lưu không khớp hạt giống. Bấm "Bốc lại từ đầu".</p>}

      <div className="stage dark">
        <div className="opened">
          <div className="shirt hang" aria-hidden="true">
            {shown ? <Shirt index={teams.indexOf(shown)} wide={15.5} /> : <img src="./logo.png" alt="" />}
          </div>
          <p role="status">
            {spinning ? 'Đang bốc…' : lastZone ? `${last} vào bảng ${lastZone}` : done ? 'Đã đủ hai bảng' : `Còn ${state.pool.length} đội`}
          </p>
          {done
            ? <button className="action" onClick={copy}>Chép kết quả</button>
            : <button className="action" disabled={spinning || broken} onClick={() => setSpinning(true)}>{lastZone ? 'Bốc tiếp' : 'Bốc thăm'}</button>}
        </div>
        {zones.map((g) => (
          <section key={g} className={`zone zone-${g}`} data-zone={g}>
            <h2>Bảng {g}</h2>
            <ul>
              {state[g].map((team) => (
                <motion.li key={team} {...draggable(team)}>
                  <div className="shirt hang"><Shirt index={teams.indexOf(team)} wide={15.5} /></div>
                  <span>{team}</span>
                  <button disabled={spinning} onClick={() => place(team, 'pool')} aria-label={`Đưa ${team} ra khỏi bảng ${g}`}>×</button>
                </motion.li>
              ))}
              {Array.from({ length: SIZE - state[g].length }, (_, i) => <li key={i} className="slot" aria-label="Còn trống" />)}
            </ul>
          </section>
        ))}
      </div>
      <p className="hint" role="status">{copied}</p>

      <div className="draw-actions">
        {!done && <button className="plain" aria-expanded={manual} onClick={() => setManual(!manual)}>Tự xếp đội vào bảng</button>}
        <button className="plain" disabled={spinning} onClick={() => { setCopied(''); setLast(null); setState(emptyDraw(teams)) }}>Bốc lại từ đầu</button>
        {Object.values(features).some(Boolean) && <a className="plain" href="#/btc">Bàn điều hành</a>}
      </div>
      {manual && !done && (
        <ul className="pool" data-zone="pool" aria-label="Đội chưa vào bảng">
          {state.pool.map((team) => (
            <motion.li key={team} {...draggable(team)} className="team-card">
              <Crest team={team} />
              <span>{team}</span>
              {zones.map((g) => (
                <button key={g} disabled={spinning || state[g].length >= SIZE || (pots && !fitsPots(move(state, team, g), pots))} onClick={() => place(team, g)} aria-label={`Đưa ${team} vào bảng ${g}`}>{g}</button>
              ))}
            </motion.li>
          ))}
        </ul>
      )}
    </>
  )
}
