import { useEffect, useRef } from 'react'

export default function Icon3D({ name, size = 72 }) {
  const canvas = useRef(null)
  useEffect(() => {
    let unmount
    let gone = false
    // three.js tải riêng, không chặn nội dung.
    import('./icons.js').then(({ mountIcon }) => {
      if (!gone) unmount = mountIcon(canvas.current, name)
    })
    return () => {
      gone = true
      unmount?.()
    }
  }, [name])
  return <canvas ref={canvas} className="icon3d" style={{ width: size, height: size }} aria-hidden="true" />
}
