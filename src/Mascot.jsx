import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'

const poses = ['smile', 'held', 'dizzy', 'nervous', 'cheer', 'sleep']
const chat = [
  'Bốc thăm chưa anh em?',
  'Kéo em đi đâu cũng được, đừng thả mạnh nha!',
  'Bảng nào cũng khó, đá là biết liền.',
  'Nhớ đọc nội quy: cấm xoạc bóng đó!',
  'Đội nào vô địch nhớ cho em sờ cúp với.',
]
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Ưu tiên: bị nắm > đang bốc > vừa có chuyện (act) > ngủ > đứng chờ.
// news: { text } mới mỗi khi bốc ra đội, để chibi ăn mừng.
export default function Mascot({ drawing, news }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [held, setHeld] = useState(false)
  const [walking, setWalking] = useState(false)
  const [act, setAct] = useState(null)
  const [asleep, setAsleep] = useState(false)
  const [line, setLine] = useState(0)
  const box = useRef(null)
  const moves = useRef([])

  const stop = () => {
    moves.current.forEach((m) => m.stop())
    moves.current = []
    setWalking(false)
  }

  const walkTo = (target) => {
    if (still) return x.set(target)
    setWalking(true)
    const distance = Math.abs(target - x.get())
    moves.current.push(animate(x, target, { duration: Math.max(0.5, distance / 110), ease: 'linear', onComplete: () => setWalking(false) }))
  }

  useEffect(() => stop, [])

  useEffect(() => {
    if (news) setAct({ pose: 'cheer', text: news.text, ms: 3000 })
  }, [news])

  useEffect(() => {
    if (!act) return
    const timer = setTimeout(() => {
      setAct(null)
      if (x.get()) walkTo(0)
    }, act.ms)
    return () => clearTimeout(timer)
  }, [act])

  // Rảnh: 7 giây đi dạo một lần, 25 giây không ai đụng tới thì ngủ.
  const idle = !held && !drawing && !act && !asleep
  useEffect(() => {
    if (!idle) return
    const nap = setTimeout(() => { stop(); setAsleep(true) }, 25000)
    const room = Math.max(0, Math.min(200, box.current.parentElement.clientWidth / 2 - 110))
    const stroll = still ? 0 : setInterval(() => walkTo((Math.random() * 2 - 1) * room), 7000)
    return () => { clearTimeout(nap); clearInterval(stroll) }
  }, [idle, line])

  useEffect(() => {
    if (drawing) { stop(); setAsleep(false) }
  }, [drawing])

  const tap = () => {
    stop()
    setAsleep(false)
    setAct(null)
    setLine((n) => (n + 1) % chat.length)
  }

  const land = () => {
    setHeld(false)
    const from = y.get()
    const high = Math.min(1, Math.abs(from) / 500)
    if (still) y.set(0)
    else moves.current.push(animate(y, [from, 0, -40 * high, 0], { duration: 0.45 + high * 0.5, times: [0, 0.55, 0.78, 1], ease: ['easeIn', 'easeOut', 'easeIn'] }))
    setAct({ pose: 'dizzy', text: 'Ui da! Thẻ vàng nha!', ms: 2400 })
  }

  const [pose, text] =
    held ? ['held', 'Ê ê, thả em xuống!']
    : drawing ? ['nervous', 'Đội nào đây…']
    : act ? [act.pose, act.text]
    : asleep ? ['sleep', 'Zzz…']
    : ['smile', chat[line]]

  return (
    <div className="mascot" ref={box}>
      <motion.i className="mascot-shadow" style={{ x }} />
      <motion.div
        className={`mascot-body ${pose}${walking ? ' walking' : ''}`}
        style={{ x, y }}
        drag
        dragMomentum={false}
        role="button"
        tabIndex={0}
        aria-label="Linh vật MTM, bấm để trò chuyện"
        onDragStart={() => { stop(); setAsleep(false); setAct(null); setHeld(true) }}
        onDragEnd={land}
        onTap={tap}
      >
        <p key={text} aria-hidden="true">{text}</p>
        <div>
          {poses.map((name) => <img key={name} src={`./chibi/${name}.webp`} alt="" draggable={false} hidden={name !== pose} />)}
        </div>
      </motion.div>
    </div>
  )
}
