import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import Reveal from './Reveal.jsx'
import { themes, themeFor } from './themes.js'
import { groups, groupMatches, knockout, season } from './data.js'
import { standings, bracket } from './standings.js'
import Rules from './Rules.jsx'

// three.js nặng, chỉ tải khi cần chiếu màn giao bóng.
const Intro = lazy(() => import('./Intro.jsx'))
const Falling = lazy(() => import('./Falling.jsx'))
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pages = { '': 'Trang chủ', lich: 'Lịch và kết quả', 'xep-hang': 'Xếp hạng', 'noi-quy': 'Nội quy' }

const subscribe = (fn) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}
const usePage = () => useSyncExternalStore(subscribe, () => location.hash.slice(2))

const showIntro = () =>
  !sessionStorage.getItem('intro') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Home({ theme }) {
  return (
    <>
      <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgb(0 0 0 / 0.7), rgb(0 0 0 / 0.15)), url(./${theme.photo})` }}>
        {theme.greeting && <p className="season">{theme.greeting}</p>}
        <h1>Giải bóng đá 6 đội</h1>
        <p>Mấy Thằng Mình FC tổ chức. Sân cỏ nhân tạo 5 người, đá thứ Ba, Năm, Bảy.</p>
        <p className="facts">10 trận, mỗi trận 2 hiệp × 15 phút</p>
        <a className="action" href="#/lich">Xem lịch thi đấu</a>
      </section>
      <section className="groups">
        {Object.entries(groups).map(([g, teams], i) => (
          <Reveal key={g} delay={i * 0.1}>
            <h2>Bảng {g}</h2>
            <ul>{teams.map((t) => <li key={t}>{t}</li>)}</ul>
          </Reveal>
        ))}
      </section>
    </>
  )
}

function Match({ label, home, away, score, pens }) {
  return (
    <Reveal as="li" className="match">
      <small>{label}</small>
      <span>{home}</span>
      <b>
        {score ? score.join(' - ') : 'vs'}
        {pens && <small> (luân lưu {pens.join(' - ')})</small>}
      </b>
      <span>{away}</span>
    </Reveal>
  )
}

function Schedule() {
  return (
    <>
      <h1>Lịch và kết quả</h1>
      <h2>Vòng bảng</h2>
      <ul>{groupMatches.map((m) => <Match key={m.home + m.away} label={`Bảng ${m.group}`} {...m} />)}</ul>
      <h2>Vòng loại trực tiếp</h2>
      <ul>{bracket(groups, groupMatches, knockout).map((m) => <Match key={m.id} label={m.name} {...m} />)}</ul>
    </>
  )
}

const columns = [['played', 'Trận'], ['won', 'Thắng'], ['drawn', 'Hòa'], ['lost', 'Thua'], ['diff', 'HS'], ['points', 'Điểm']]

function Table() {
  return (
    <>
      <h1>Bảng xếp hạng</h1>
      {Object.entries(groups).map(([g, teams]) => (
        <Reveal as="section" key={g}>
          <h2>Bảng {g}</h2>
          <table>
            <thead>
              <tr><th>Đội</th>{columns.map(([k, name]) => <th key={k}>{name}</th>)}</tr>
            </thead>
            <tbody>
              {standings(teams, groupMatches.filter((m) => m.group === g)).map((r) => (
                <tr key={r.team}>
                  <th>{r.team}</th>
                  {columns.map(([k]) => <td key={k}>{k === 'diff' ? r.gf - r.ga : r[k]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      ))}
    </>
  )
}

const views = { '': Home, lich: Schedule, 'xep-hang': Table, 'noi-quy': Rules }

export default function App() {
  const page = usePage()
  const View = views[page] ?? Home
  const [intro, setIntro] = useState(showIntro)
  const logo = useRef(null)
  // Xem thử chủ đề khác: thêm ?theme=tet vào địa chỉ, hoặc chọn ở cuối trang.
  const [themeKey, setThemeKey] = useState(() =>
    themeFor(new Date(), new URLSearchParams(location.search).get('theme') ?? season),
  )
  const theme = themes[themeKey]
  useEffect(() => {
    const { style } = document.documentElement
    style.setProperty('--hero', theme.hero)
    style.setProperty('--accent', theme.accent)
  }, [theme])
  const done = useCallback(() => {
    sessionStorage.setItem('intro', '1')
    setIntro(false)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  return (
    <MotionConfig reducedMotion="user">
      <header inert={intro}>
        <a className="brand" href="#/">
          <img ref={logo} src="./logo.png" alt="MTM FC" style={{ visibility: intro ? 'hidden' : 'visible' }} />
        </a>
        <nav>
          {Object.entries(pages).map(([path, name]) => (
            <a key={path} href={`#/${path}`} aria-current={path === page ? 'page' : undefined}>{name}</a>
          ))}
        </nav>
      </header>
      <main inert={intro}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <View theme={theme} />
          </motion.div>
        </AnimatePresence>
      </main>
      <footer inert={intro}>
        <span>Fair play, đoàn kết, thể thao</span>
        <label>
          Chủ đề{' '}
          <select value={themeKey} onChange={(e) => setThemeKey(e.target.value)}>
            {Object.entries(themes).map(([key, t]) => <option key={key} value={key}>{t.name}</option>)}
          </select>
        </label>
        <button onClick={() => { location.hash = '/'; setIntro(true) }}>Xem lại giao bóng</button>
      </footer>
      {!intro && !still && theme.falling && (
        <Suspense fallback={null}>
          <Falling color={theme.falling} />
        </Suspense>
      )}
      {intro && (
        <Suspense fallback={<div className="intro loading" />}>
          <Intro theme={theme} targetRef={logo} onDone={done} />
        </Suspense>
      )}
    </MotionConfig>
  )
}
