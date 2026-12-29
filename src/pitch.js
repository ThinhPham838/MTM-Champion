import * as THREE from 'three'

const SIZE = 30 // cạnh sân, đơn vị three
const BALL = 0.9 // bán kính banh
const RING = 3 // bán kính vòng tròn giữa sân

const onLine = (x, z) => Math.abs(z) < 0.07 || Math.abs(Math.hypot(x, z) - RING) < 0.07
const stripe = (x) => Math.floor((x + SIZE / 2) / 2.5) % 2

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// Mặt sân: sọc cỏ, vạch giữa, vòng tròn.
function ground(theme) {
  const map = canvasTexture(1024, (g, s) => {
    const px = s / SIZE
    for (let i = 0; i * 2.5 < SIZE; i++) {
      g.fillStyle = i % 2 ? theme.turfAlt : theme.turf
      g.fillRect(i * 2.5 * px, 0, 2.5 * px + 1, s)
    }
    g.strokeStyle = '#f4f4ee'
    g.lineWidth = 0.14 * px
    g.beginPath()
    g.moveTo(0, s / 2)
    g.lineTo(s, s / 2)
    g.moveTo(s / 2 + RING * px, s / 2)
    g.arc(s / 2, s / 2, RING * px, 0, Math.PI * 2)
    g.stroke()
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshLambertMaterial({ map }))
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

// Cỏ thật: mỗi ngọn là một bản sao (instancing), gió lắc trong vertex shader.
function grass(theme, count, time) {
  const blade = new THREE.PlaneGeometry(0.06, 0.26, 1, 3).translate(0, 0.13, 0)
  const pos = blade.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * (1 - (pos.getY(i) / 0.26) * 0.85))
  blade.computeVertexNormals()

  const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float bend = uv.y * uv.y;
      transformed.x += bend * 0.07 * sin(uTime * 1.8 + instanceMatrix[3][0] * 0.7 + instanceMatrix[3][2] * 0.5);`,
    )
  }

  const mesh = new THREE.InstancedMesh(blade, material, count)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * SIZE
    const z = (Math.random() - 0.5) * SIZE
    const line = onLine(x, z)
    dummy.position.set(x, 0, z)
    dummy.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, (Math.random() - 0.5) * 0.5)
    dummy.scale.setScalar(line ? 0.55 : 0.7 + Math.random() * 0.6)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
    color.set(line ? '#f4f4ee' : stripe(x) ? theme.turfAlt : theme.turf)
    mesh.setColorAt(i, color.multiplyScalar(0.85 + Math.random() * 0.6))
  }
  return mesh
}

// Logo chiếu thẳng lên mặt cầu: nhìn chính diện thì giống hệt logo 2D.
function ball(logo) {
  const uniforms = { map: { value: logo }, flatness: { value: 0 } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 vLocal; varying vec3 vNormalW;
      void main() {
        vLocal = normalize(position);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D map; uniform float flatness;
      varying vec3 vLocal; varying vec3 vNormalW;
      void main() {
        vec2 uv = vec2(vLocal.z < 0.0 ? -vLocal.x : vLocal.x, vLocal.y) * 0.495 + 0.5;
        vec3 n = normalize(vNormalW);
        vec3 light = normalize(vec3(-0.4, 0.6, 0.7));
        float shade = 0.4 + 0.65 * max(dot(n, light), 0.0);
        float shine = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0) * 0.45;
        vec3 lit = texture2D(map, uv).rgb * shade + shine;
        gl_FragColor = vec4(mix(lit, texture2D(map, uv).rgb, flatness), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return { mesh: new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), material), uniforms }
}

function dots(count, color, size, place) {
  const points = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) points.set(place(i), i * 3)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(points, 3))
  const map = canvasTexture(32, (g) => {
    g.fillStyle = '#fff'
    g.beginPath()
    g.ellipse(16, 16, 15, 11, 0.6, 0, Math.PI * 2)
    g.fill()
  })
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color, size, map, alphaTest: 0.5 }))
}

const clamp = (v) => Math.min(1, Math.max(0, v))
const easeIn = (v) => v * v * v
const easeInOut = (v) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2)

// Trả về { kick, dispose }. Ném lỗi nếu máy không có WebGL.
export function createPitch(canvas, { theme, target, onDone }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.autoClear = false

  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const time = { value: 0 }
  const world = new THREE.Scene()
  world.background = new THREE.Color(theme.sky)
  world.fog = new THREE.Fog(theme.sky, 14, 30)
  const sun = new THREE.DirectionalLight('#ffffff', 2)
  sun.position.set(-4, 8, 3)
  world.add(new THREE.HemisphereLight('#dfeaff', '#10301a', 1.8), sun)
  world.add(ground(theme), grass(theme, small ? 28000 : 70000, time))

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasTexture(128, (g) => {
        const fade = g.createRadialGradient(64, 64, 8, 64, 64, 64)
        fade.addColorStop(0, 'rgba(0,0,0,.75)')
        fade.addColorStop(1, 'rgba(0,0,0,0)')
        g.fillStyle = fade
        g.fillRect(0, 0, 128, 128)
      }),
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.27
  world.add(shadow)

  const falling = theme.falling
    ? dots(350, theme.falling, 0.11, () => [(Math.random() - 0.5) * 16, Math.random() * 7, (Math.random() - 0.5) * 14])
    : null
  if (falling) world.add(falling)

  // Hạt cao su đen văng lên lúc giao bóng.
  const speeds = Array.from({ length: 160 }, () => {
    const a = Math.random() * Math.PI * 2
    const v = 1 + Math.random() * 3
    return [Math.cos(a) * v, 2 + Math.random() * 3, Math.sin(a) * v]
  })
  const crumbs = dots(speeds.length, '#0b0b0b', 0.09, () => [0, -1, 0])
  crumbs.frustumCulled = false
  world.add(crumbs)

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  // Banh vẽ riêng bằng camera trực giao theo pixel, để đáp đúng chỗ logo menu.
  const overlay = new THREE.Scene()
  const screen = new THREE.OrthographicCamera(0, 1, 1, 0, -5000, 5000)
  const logo = new THREE.TextureLoader().load('./logo.png')
  logo.colorSpace = THREE.SRGBColorSpace
  const { mesh, uniforms } = ball(logo)
  overlay.add(mesh)

  let width, height, start
  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const far = Math.max(1, 0.85 / camera.aspect) // màn dọc: lùi ra cho thấy trọn vòng tròn
    world.fog.near = 14 * far
    world.fog.far = 30 * far
    camera.position.set(0, 4.6 * far, 8.5 * far)
    camera.lookAt(0, 0.6, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    screen.right = width
    screen.top = height
    screen.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  let kickedAt = null
  const clock = new THREE.Timer()
  const centre = new THREE.Vector3()

  renderer.setAnimationLoop((now) => {
    clock.update(now)
    const t = clock.getElapsed()
    time.value = t
    const since = kickedAt === null ? 0 : t - kickedAt

    const hop = kickedAt === null ? Math.abs(Math.sin(t * 3)) * 0.18 : 0
    centre.set(0, BALL + 0.15 + hop, 0)
    const distance = camera.position.distanceTo(centre)
    const radius = (BALL * height) / (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    centre.project(camera)
    start = { x: ((centre.x + 1) / 2) * width, y: ((centre.y + 1) / 2) * height, r: radius }

    const zoom = easeIn(clamp((since - 0.35) / 0.8))
    const land = easeInOut(clamp((since - 1.15) / 0.95))
    const full = Math.hypot(width, height) * 0.62 // đủ che kín màn hình
    let x = THREE.MathUtils.lerp(start.x, width / 2, zoom)
    let y = THREE.MathUtils.lerp(start.y, height / 2, zoom)
    let r = THREE.MathUtils.lerp(start.r, full, zoom)
    if (land > 0) {
      const rect = target.getBoundingClientRect()
      x = THREE.MathUtils.lerp(width / 2, rect.x + rect.width / 2, land)
      y = THREE.MathUtils.lerp(height / 2, height - rect.y - rect.height / 2, land)
      // Nội suy theo tỉ lệ để thu nhỏ đều mắt.
      r = full * (rect.width / 2 / full) ** land
    }
    mesh.position.set(x, y, 0)
    mesh.scale.setScalar(r)
    mesh.rotation.y = Math.PI * 2 * (zoom + land) // tròn vòng: kết thúc đúng mặt trước
    mesh.rotation.z = kickedAt === null ? Math.sin(t * 1.5) * 0.08 : 0
    uniforms.flatness.value = land

    shadow.scale.setScalar(1 - hop)
    shadow.visible = zoom < 0.15

    if (falling) {
      const p = falling.geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        const next = p.getY(i) - 0.012
        p.setY(i, next < 0 ? 7 : next)
        p.setX(i, p.getX(i) + Math.sin(t + i) * 0.004)
      }
      p.needsUpdate = true
    }
    if (kickedAt !== null && since < 1.2) {
      const p = crumbs.geometry.attributes.position
      speeds.forEach(([vx, vy, vz], i) => p.setXYZ(i, vx * since, 0.3 + vy * since - 6 * since * since, vz * since))
      p.needsUpdate = true
    }

    renderer.clear()
    // Lúc banh che kín màn hình thì bỏ sân, lộ trang web phía sau khi banh thu nhỏ.
    if (land === 0) renderer.render(world, camera)
    renderer.clearDepth()
    renderer.render(overlay, screen)

    if (land === 1) {
      renderer.setAnimationLoop(null)
      onDone()
    }
  })

  return {
    kick() {
      if (kickedAt === null) kickedAt = clock.getElapsed()
    },
    dispose() {
      renderer.setAnimationLoop(null)
      window.removeEventListener('resize', resize)
      for (const scene of [world, overlay]) {
        scene.traverse((o) => {
          o.geometry?.dispose()
          o.material?.map?.dispose()
          o.material?.dispose()
        })
      }
      logo.dispose()
      renderer.dispose()
    },
  }
}
