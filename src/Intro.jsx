import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

const layers = ['./pitch.webp', './tunnel.webp', './locker.webp']

// Đi từ đường hầm ra sân: tường hầm phóng nhanh, sân phía sau phóng chậm (xem .intro trong styles.css).
export default function Intro({ onDone }) {
  const [ready, setReady] = useState(false)

  // Đợi đủ ảnh rồi mới chạy; mạng chậm quá 6 giây hoặc lỗi ảnh thì vào thẳng trang.
  useEffect(() => {
    let live = true
    const timer = setTimeout(onDone, 6000)
    Promise.all(layers.map((src) => Object.assign(new Image(), { src }).decode())).then(
      () => { clearTimeout(timer); if (live) setReady(true) },
      () => live && onDone(),
    )
    return () => { live = false; clearTimeout(timer) }
  }, [onDone])

  return (
    <motion.div className={`intro${ready ? ' ready' : ''}`} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} onClick={onDone}>
      <img className="far" src={layers[0]} alt="" onAnimationEnd={(e) => e.animationName === 'approach' && onDone()} />
      <img className="walls" src={layers[1]} alt="" />
      <div className="presents">
        <img src="./logo.png" alt="" />
        <p>Mấy Thằng Mình FC</p>
      </div>
      <button className="skip" onClick={onDone}>Bỏ qua</button>
    </motion.div>
  )
}
