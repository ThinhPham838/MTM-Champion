import { useEffect, useRef, useState } from 'react'
import { createPitch } from './pitch.js'

// Còi tổng hợp bằng WebAudio, khỏi cần file âm thanh.
function whistle() {
  const ctx = new AudioContext()
  const t = ctx.currentTime
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.08, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
  gain.connect(ctx.destination)
  for (const freq of [2300, 2380]) {
    const osc = ctx.createOscillator()
    osc.type = 'square'
    osc.frequency.value = freq
    osc.connect(gain)
    osc.start(t)
    osc.stop(t + 0.6)
  }
  setTimeout(() => ctx.close(), 800)
}

export default function Intro({ theme, targetRef, onDone }) {
  const [kicked, setKicked] = useState(false)
  const canvas = useRef(null)
  const pitch = useRef(null)

  useEffect(() => {
    try {
      pitch.current = createPitch(canvas.current, { theme, target: targetRef.current, onDone })
    } catch (error) {
      console.warn('Không dựng được sân 3D, vào thẳng trang web.', error)
      onDone()
      return
    }
    return () => pitch.current.dispose()
  }, [theme, targetRef, onDone])

  // Tự giao bóng; trình duyệt chặn âm thanh tự phát nên còi chỉ kêu khi người xem chạm.
  useEffect(() => {
    if (kicked) {
      pitch.current?.kick()
      return
    }
    const timer = setTimeout(() => setKicked(true), 3000)
    return () => clearTimeout(timer)
  }, [kicked])

  const tap = () => {
    if (kicked) return onDone()
    whistle()
    setKicked(true)
  }

  return (
    <div className={`intro${kicked ? ' kicked' : ''}`} onClick={tap}>
      <canvas ref={canvas} aria-hidden="true" />
      <button className="call">{kicked ? 'Tuýt!' : 'Chạm để thổi còi'}</button>
      {theme.greeting && <p className="greeting">{theme.greeting}</p>}
      <button className="skip" onClick={onDone}>Bỏ qua</button>
    </div>
  )
}
