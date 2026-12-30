import { useEffect, useRef } from 'react'

// Tuyết hoặc cánh mai bay thưa trên toàn trang, không chặn chạm.
export default function Falling({ color }) {
  const canvas = useRef(null)

  useEffect(() => {
    const el = canvas.current
    const g = el.getContext('2d')
    const resize = () => { el.width = innerWidth; el.height = innerHeight }
    resize()
    window.addEventListener('resize', resize)
    const flakes = Array.from({ length: 40 }, () => ({
      x: Math.random(), y: Math.random(), size: 1 + Math.random() * 2, speed: 0.015 + Math.random() * 0.03, phase: Math.random() * 6,
    }))
    let frame
    const draw = (now) => {
      const t = now / 1000
      g.clearRect(0, 0, el.width, el.height)
      g.fillStyle = color
      for (const f of flakes) {
        g.globalAlpha = f.size / 4
        g.beginPath()
        g.arc((f.x + Math.sin(t * 0.6 + f.phase) * 0.015) * el.width, ((f.y + t * f.speed) % 1) * el.height, f.size, 0, 7)
        g.fill()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [color])

  return <canvas ref={canvas} className="falling" aria-hidden="true" />
}
