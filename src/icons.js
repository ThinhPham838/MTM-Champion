import * as THREE from 'three'

// Một renderer dùng chung cho mọi icon (trình duyệt giới hạn số context WebGL),
// vẽ xong chép sang canvas 2D của từng icon.
const SIZE = 256
const icons = new Set()
let renderer, scene, camera
const models = {}
let accent

const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.25, ...extra })
const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  return m
}
const group = (...children) => new THREE.Group().add(...children)
const extrude = (points, depth) => {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const bevel = { depth, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 3 }
  return new THREE.ExtrudeGeometry(shape, bevel).translate(0, 0, -depth / 2)
}

// Vật liệu dùng màu nhấn của chủ đề; màu được cập nhật khi vẽ.
const tint = (extra) => (accent ??= mat('#b6ff2e', extra))

const builders = {
  trophy() {
    const gold = tint()
    const cup = [[0, 0.02], [0.28, 0.06], [0.6, 0.45], [0.68, 1.05], [0.62, 1.07], [0.52, 0.55], [0, 0.3]]
    const handle = (side) => mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 32), gold, side * 0.68, 0.68)
    return group(
      mesh(new THREE.LatheGeometry(cup.map(([x, y]) => new THREE.Vector2(x, y)), 48), gold),
      handle(1),
      handle(-1),
      mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.45, 24), gold, 0, -0.18),
      mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.34, 32), mat('#151a2e'), 0, -0.56),
    ).translateY(-0.18)
  },
  ball() {
    const g = group(mesh(new THREE.IcosahedronGeometry(1, 4), mat('#f6f7fb')))
    const patch = mat('#151a2e')
    const spots = new THREE.IcosahedronGeometry(1, 0).attributes.position
    const seen = new Set()
    for (let i = 0; i < spots.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(spots, i)
      const key = v.toArray().map((n) => n.toFixed(2)).join()
      if (seen.has(key)) continue
      seen.add(key)
      const p = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 5), patch)
      p.position.copy(v).multiplyScalar(0.975)
      p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())
      g.add(p)
    }
    return g
  },
  whistle() {
    const body = tint()
    const barrel = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.55, 40), body, -0.25, -0.1)
    barrel.rotation.x = Math.PI / 2
    return group(
      barrel,
      mesh(new THREE.BoxGeometry(1.05, 0.42, 0.55), body, 0.28, 0.31),
      mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), mat('#151a2e'), 0.05, 0.53),
      mesh(new THREE.TorusGeometry(0.22, 0.06, 12, 28), mat('#e8ecf5', { metalness: 0.8 }), -0.9, 0.3),
    )
  },
  cards() {
    const card = (color, x, tilt, z) => {
      const c = mesh(new THREE.BoxGeometry(0.85, 1.3, 0.1), mat(color), x, 0, z)
      c.rotation.z = tilt
      return c
    }
    return group(card('#ffd400', -0.3, 0.22, 0.12), card('#ff2d46', 0.3, -0.18, -0.12))
  },
  jersey() {
    const shirt = extrude([[-0.55, -0.9], [0.55, -0.9], [0.55, 0.25], [0.85, 0.05], [1.1, 0.5], [0.6, 0.9], [0.25, 0.9], [0, 0.7], [-0.25, 0.9], [-0.6, 0.9], [-1.1, 0.5], [-0.85, 0.05], [-0.55, 0.25]], 0.22)
    return group(mesh(shirt, tint()), mesh(new THREE.BoxGeometry(0.16, 0.7, 0.42), mat('#ffffff'), 0, -0.15))
  },
  shield() {
    const shape = extrude([[0, -1], [0.75, -0.45], [0.85, 0.75], [0, 1], [-0.85, 0.75], [-0.75, -0.45]], 0.24)
    const star = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 + Math.PI / 2
      const r = i % 2 ? 0.18 : 0.42
      return [Math.cos(a) * r, Math.sin(a) * r]
    })
    return group(mesh(shape, mat('#e8ecf5')), mesh(extrude(star, 0.42), tint()))
  },
  flag() {
    const cloth = mesh(extrude([[0, 0], [1.2, 0.3], [0, 0.75]], 0.08), tint(), -0.45, 0.2)
    return group(
      cloth,
      mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 16), mat('#e8ecf5', { metalness: 0.7 }), -0.52, -0.05),
      mesh(new THREE.SphereGeometry(0.14, 24, 16), tint(), -0.52, 1.05),
    )
  },
}

function draw(icon, t) {
  const model = (models[icon.name] ??= builders[icon.name]())
  model.rotation.set(0.22 + Math.sin(t * 1.3 + icon.phase) * 0.12, icon.name === 'ball' ? t : Math.sin(t * 1.1 + icon.phase) * 0.8, 0)
  const rest = model.userData.y ??= model.position.y
  model.position.y = rest + Math.sin(t * 2 + icon.phase) * 0.08
  accent?.color.set(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b6ff2e')
  scene.add(model)
  renderer.render(scene, camera)
  scene.remove(model)
  const g = icon.canvas.getContext('2d')
  g.clearRect(0, 0, SIZE, SIZE)
  g.drawImage(renderer.domElement, 0, 0)
}

function setup() {
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(SIZE, SIZE)
  scene = new THREE.Scene()
  const key = new THREE.DirectionalLight('#ffffff', 2.6)
  key.position.set(2, 3, 4)
  const rim = new THREE.DirectionalLight('#ffffff', 1.2)
  rim.position.set(-4, 1, -2)
  scene.add(new THREE.HemisphereLight('#ffffff', '#2a2f45', 1.6), key, rim)
  camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20)
  camera.position.z = 4.6
  // Đổi chủ đề thì vẽ lại, kể cả khi đã tắt chuyển động.
  new MutationObserver(() => icons.forEach((i) => draw(i, 0))).observe(document.documentElement, { attributeFilter: ['style'] })
}

// Gắn một icon vào canvas; trả về hàm gỡ.
export function mountIcon(canvas, name) {
  try {
    if (!renderer) setup()
  } catch {
    return () => {} // không có WebGL thì để trống
  }
  canvas.width = canvas.height = SIZE
  const icon = { canvas, name, phase: Math.random() * 6, visible: true }
  const watcher = new IntersectionObserver(([entry]) => (icon.visible = entry.isIntersecting))
  watcher.observe(canvas)
  icons.add(icon)
  draw(icon, 0)
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    renderer.setAnimationLoop((now) => icons.forEach((i) => i.visible && draw(i, now / 1000)))
  }
  return () => {
    watcher.disconnect()
    icons.delete(icon)
    if (!icons.size) renderer.setAnimationLoop(null)
  }
}
