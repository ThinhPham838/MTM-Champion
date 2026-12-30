import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import Reveal from './Reveal.jsx'
import { themes, themeFor } from './themes.js'
import { groups, groupMatches, season } from './data.js'
import { standings } from './standings.js'
import { nextMatch } from './matches.js'
import { matches, teams } from './tournament.js'
import Versus from './Versus.jsx'
import Locker from './Locker.jsx'
import Bracket from './Bracket.jsx'
import Scorers from './Scorers.jsx'
import MatchRow from './MatchRow.jsx'
import MatchPage from './MatchPage.jsx'
import Team from './Team.jsx'
import TeamName from './TeamName.jsx'
import Rules from './Rules.jsx'
import Draw from './Draw.jsx'
import Intro from './Intro.jsx'
import Falling from './Falling.jsx'

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pages = { '': 'Trang chủ', lich: 'Lịch đấu', 'xep-hang': 'Xếp hạng', doi: 'Các đội', 'noi-quy': 'Nội quy', 'boc-tham': 'Bốc thăm' }

const subscribe = (fn) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}
const usePage = () => useSyncExternalStore(subscribe, () => location.hash.slice(2))

// Màn mở đầu kết thúc ở ảnh trang chủ, nên mở thẳng trang khác thì không chiếu.
const showIntro = () => !sessionStorage.getItem('intro') && !still && !location.hash.slice(2)

function Home({ theme }) {
  const upcoming = nextMatch(matches)
  return (
    <>
      <section className="hero">
        <img src="./cup.webp" alt="Cúp vô địch đặt giữa sân dưới ánh đèn" />
        <p className="season">{theme.greeting}</p>
        <h1>Giải bóng đá 6 đội</h1>
        <p>Mấy Thằng Mình FC tổ chức. Sân cỏ nhân tạo 5 người, đá thứ Ba, Năm, Bảy.</p>
        <p className="facts">10 trận, mỗi trận 2 hiệp × 15 phút</p>
        <a className="action" href="#/lich">Xem lịch thi đấu</a>
      </section>
      {upcoming && (
        <Versus match={upcoming} heading="Trận sắp tới">
          <a className="action" href={`#/tran/${upcoming.id}`}>Xem trận đấu</a>
        </Versus>
      )}
      <Locker />
      <Scorers limit={5} />
      <Bracket />
    </>
  )
}

function Schedule() {
  return (
    <>
      <h1 className="page-title">Lịch và kết quả</h1>
      <h2>Vòng bảng</h2>
      <ul>{matches.slice(0, groupMatches.length).map((m) => <MatchRow key={m.id} match={m} />)}</ul>
      <h2>Vòng loại trực tiếp</h2>
      <ul>{matches.slice(groupMatches.length).map((m) => <MatchRow key={m.id} match={m} />)}</ul>
    </>
  )
}

const columns = [['played', 'Trận'], ['won', 'Thắng'], ['drawn', 'Hòa'], ['lost', 'Thua'], ['diff', 'HS'], ['points', 'Điểm']]

function Table() {
  return (
    <>
      <h1 className="page-title">Bảng xếp hạng</h1>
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
                  <th><TeamName name={r.team} /></th>
                  {columns.map(([k]) => <td key={k}>{k === 'diff' ? r.gf - r.ga : r[k]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      ))}
      <Scorers />
    </>
  )
}

const views = { '': Home, lich: Schedule, 'xep-hang': Table, doi: Team, 'noi-quy': Rules, 'boc-tham': Draw }
// Trang tự có ảnh lớn thì không cần dải ảnh đầu trang.
const ownPhoto = [Home, MatchPage, Team]

export default function App() {
  const path = usePage()
  const [page, id] = path.split('/')
  const View = page === 'tran' && matches[id - 1] ? MatchPage : (views[page] ?? Home)
  const [intro, setIntro] = useState(showIntro)
  // Xem thử chủ đề khác: thêm ?theme=tet vào địa chỉ, hoặc chọn trên đầu trang.
  const [themeKey, setThemeKey] = useState(() =>
    themeFor(new Date(), new URLSearchParams(location.search).get('theme') ?? season),
  )
  const theme = themes[themeKey]
  useEffect(() => {
    const { style } = document.documentElement
    for (const key of ['accent', 'bg', 'card']) style.setProperty(`--${key}`, theme[key])
  }, [theme])
  const done = useCallback(() => {
    sessionStorage.setItem('intro', '1')
    setIntro(false)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    const name = View === MatchPage ? `${matches[id - 1].home} - ${matches[id - 1].away}` : (View === Team && teams[id - 1]) || pages[page]
    document.title = page && name ? `${name} | MTM FC` : 'MTM FC - Giải bóng đá 6 đội'
  }, [path])

  return (
    <MotionConfig reducedMotion="user">
      <header className="site-header" inert={intro}>
        <a className="brand" href="#/">
          <img src="./logo.png" alt="MTM FC" />
        </a>
        <nav>
          {Object.entries(pages).map(([to, name]) => (
            <a key={to} href={`#/${to}`} aria-current={to === (page === 'tran' ? 'lich' : page) ? 'page' : undefined}>{name}</a>
          ))}
        </nav>
        <select className="theme-picker" aria-label="Chủ đề" value={themeKey} onChange={(e) => setThemeKey(e.target.value)}>
          {Object.entries(themes).map(([key, t]) => <option key={key} value={key}>{t.name}</option>)}
        </select>
      </header>
      <main inert={intro} style={ownPhoto.includes(View) ? undefined : { '--photo': `url(${new URL(theme.photo, document.baseURI)})` }}>
        <motion.div key={path} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <View theme={theme} id={id} />
        </motion.div>
      </main>
      <footer inert={intro}>
        <span>Fair play, đoàn kết, thể thao</span>
        <button onClick={() => { location.hash = '/'; setIntro(true) }}>Xem lại màn mở đầu</button>
      </footer>
      {!intro && !still && theme.falling && (
        <Falling color={theme.falling} />
      )}
      <AnimatePresence>{intro && <Intro key="intro" onDone={done} />}</AnimatePresence>
    </MotionConfig>
  )
}
