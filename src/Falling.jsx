import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Tuyết hoặc cánh mai bay trên toàn trang, không chặn chạm.
export default function Falling({ color }) {
  const canvas = useRef(null)

  useEffect(() => {
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true })
    } catch {
      return // không có WebGL thì bỏ hiệu ứng
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))

    const petal = document.createElement('canvas')
    petal.width = petal.height = 32
    const g = petal.getContext('2d')
    g.fillStyle = '#fff'
    // Viền tối mỏng để hạt trắng vẫn thấy trên nền sáng.
    g.strokeStyle = 'rgba(70,100,140,.55)'
    g.lineWidth = 2
    g.ellipse(16, 16, 13, 10, 0.6, 0, Math.PI * 2)
    g.fill()
    g.stroke()
    const map = new THREE.CanvasTexture(petal)

    const count = 70
    const data = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.02 + Math.random() * 0.04,
      phase: Math.random() * 6,
    }))
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    const material = new THREE.PointsMaterial({ color, map, size: 9 * renderer.getPixelRatio(), sizeAttenuation: false, transparent: true, depthWrite: false })
    const scene = new THREE.Scene()
    scene.add(new THREE.Points(geometry, material))
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1)

    const resize = () => renderer.setSize(window.innerWidth, window.innerHeight, false)
    resize()
    window.addEventListener('resize', resize)

    renderer.setAnimationLoop((now) => {
      const t = now / 1000
      const p = geometry.attributes.position
      data.forEach((d, i) => {
        const y = 1 - ((d.y + t * d.speed) % 1)
        p.setXYZ(i, d.x + Math.sin(t * 0.8 + d.phase) * 0.02, y, 0)
      })
      p.needsUpdate = true
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      window.removeEventListener('resize', resize)
      geometry.dispose()
      material.dispose()
      map.dispose()
      renderer.dispose()
    }
  }, [color])

  return <canvas ref={canvas} className="falling" aria-hidden="true" />
}
