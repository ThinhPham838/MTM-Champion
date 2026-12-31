import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { groups, groupMatches, squads } from './data.js'
import { standings } from './standings.js'
import { byDay, nextMatch, when } from './matches.js'
import { nextStop } from './snap.js'
import { matches, teams } from './tournament.js'
import { Ticket } from './Versus.jsx'
import Locker from './Locker.jsx'
import Bracket from './Bracket.jsx'
import Scorers from './Scorers.jsx'
import MatchRow from './MatchRow.jsx'
import MatchPage from './MatchPage.jsx'
import Team from './Team.jsx'
import Player, { Bans } from './Player.jsx'
import TeamName from './TeamName.jsx'
import Crest from './Crest.jsx'
import Rules from './Rules.jsx'
import Draw from './Draw.jsx'
import Btc from './Btc.jsx'
import { features } from './features.js'
import Intro from './Intro.jsx'

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pages = { '': 'Trang chủ', lich: 'Lịch đấu', 'xep-hang': 'Xếp hạng', doi: 'Các đội', 'noi-quy': 'Nội quy', 'boc-tham': 'Bốc thăm' }

const icons = {
  lich: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  'xep-hang': 'M5 20v-7M12 20V5M19 20V10',
  doi: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2-7 2-8 0z',
  'noi-quy': 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
  btc: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  'boc-tham': 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3',
}

const subscribe = (fn) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}
const usePage = () => useSyncExternalStore(subscribe, () => location.hash.slice(2))

// Màn mở đầu dẫn vào trang chủ, nên mở thẳng trang khác thì không chiếu.
const showIntro = () => !sessionStorage.getItem('intro') && !still && !location.hash.slice(2)

// Khớp với @media chia màn trong styles.css.
const wide = matchMedia('(min-width: 861px) and (min-height: 640px) and (min-aspect-ratio: 4/3)')
const calm = matchMedia('(prefers-reduced-motion: reduce)')

// CSS snap kéo ngược về chỗ cũ khi chỉ lăn một nấc, nên con lăn chuột cần đoạn này.
function useWheelScreens() {
  useEffect(() => {
    let free = 0
    const onWheel = (e) => {
      if (!wide.matches || e.ctrlKey || !e.deltaY || document.querySelector('main').inert) return
      const root = document.documentElement
      const head = document.querySelector('.site-header .bar').offsetHeight
      const tops = [...document.querySelectorAll('.locker, .screen:not(:empty)')].map((el) => (el.matches('.locker') ? 0 : el.getBoundingClientRect().top + scrollY - head))
      const target = nextStop([...tops, root.scrollHeight - innerHeight], scrollY, e.deltaY > 0, innerHeight - head)
      if (e.timeStamp < free) return e.preventDefault()
      if (target === null) return
      e.preventDefault()
      free = e.timeStamp + 800
      scrollTo({ top: target, behavior: calm.matches ? 'instant' : 'smooth' })
    }
    addEventListener('wheel', onWheel, { passive: false })
    return () => removeEventListener('wheel', onWheel)
  }, [])
}

function Home() {
  const upcoming = nextMatch(matches)
  useWheelScreens()
  return (
    <>
      <Locker title="Giải bóng đá MTM">
        <p>Mấy Thằng Mình FC tổ chức. Sân cỏ nhân tạo 5 người, đá thứ Ba, Năm, Bảy.</p>
      </Locker>
      <div className="screen">
        {upcoming && <Ticket match={upcoming} />}
        <section>
          <h2>Xếp hạng</h2>
          <div className="two">{Object.keys(groups).map((g) => <Standing key={g} group={g} columns={short} />)}</div>
          <a className="more" href="#/xep-hang">Xem bảng đầy đủ</a>
        </section>
      </div>
      <div className="screen"><Scorers limit={5} /></div>
      <div className="screen"><Bracket /></div>
    </>
  )
}

function Schedule() {
  const days = byDay(matches)
  const undated = matches.filter((m) => !m.time)
  const later = days.length ? ', chưa xếp giờ' : ''
  const sections = [
    ...days,
    [`Vòng bảng${later}`, undated.filter((m) => m.group)],
    [`Vòng loại trực tiếp${later}`, undated.filter((m) => !m.group)],
  ].filter(([, list]) => list.length)
  return (
    <>
      <h1 className="page-title">Lịch và kết quả</h1>
      {!days.length && <p className="hint">Ngày giờ các trận đang được xếp.</p>}
      {sections.map(([name, list]) => (
        <section key={name} className="day">
          <h2>{name}</h2>
          <ul className="matches">{list.map((m) => <MatchRow key={m.id} match={m} hourOnly />)}</ul>
        </section>
      ))}
    </>
  )
}

const columns = [['played', 'Trận'], ['won', 'Thắng'], ['drawn', 'Hòa'], ['lost', 'Thua'], ['diff', 'HS'], ['points', 'Điểm']]

const short = columns.filter(([k]) => ['played', 'diff', 'points'].includes(k))

function Standing({ group, columns }) {
  const rows = standings(groups[group], groupMatches.filter((m) => m.group === group))
  // Chưa đá trận nào thì thứ tự chưa có nghĩa, không đánh dấu đội đi tiếp.
  const started = rows.some((r) => r.played)
  return (
    <table>
      <thead>
        <tr><th>Bảng {group}</th>{columns.map(([k, name]) => <th key={k}>{name}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r.team} className={started && i < 2 ? 'through' : undefined}>
            <th><TeamName name={r.team} /></th>
            {columns.map(([k]) => <td key={k}>{k === 'diff' ? r.gf - r.ga : r[k]}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Table() {
  return (
    <>
      <h1 className="page-title">Bảng xếp hạng</h1>
      <p className="hint">Hai đội đầu mỗi bảng vào bán kết.</p>
      <div className="two standings">{Object.keys(groups).map((g) => <Standing key={g} group={g} columns={columns} />)}</div>
      <Scorers />
      <Bans />
    </>
  )
}

const views = { '': Home, lich: Schedule, 'xep-hang': Table, doi: Team, 'noi-quy': Rules, 'boc-tham': Draw }
if (Object.values(features).some(Boolean)) {
  views.btc = Btc
  pages.btc = 'Điều hành'
}
const menu = Object.entries(pages)
// Trang mở đầu bằng ảnh hoặc bố cục riêng, tự lo khoảng cách phía trên.
const ownTop = [Home, MatchPage, Team, Player]

export default function App() {
  const path = usePage()
  const [page, id, number] = path.split('/')
  const upcoming = nextMatch(matches)
  const player = page === 'doi' && squads[teams[id - 1]]?.players.find((p) => p.number === +number)
  const View = page === 'tran' && matches[id - 1] ? MatchPage : player ? Player : (views[page] ?? Home)
  const [intro, setIntro] = useState(showIntro)
  const done = useCallback(() => {
    sessionStorage.setItem('intro', '1')
    setIntro(false)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    const name = View === MatchPage ? `${matches[id - 1].home} - ${matches[id - 1].away}` : player ? `${player.name}, ${teams[id - 1]}` : (View === Team && teams[id - 1]) || pages[page]
    document.title = page && name ? `${name} | MTM FC` : 'Giải bóng đá MTM'
  }, [path])

  return (
    <MotionConfig reducedMotion="user">
      <header className="site-header dark" inert={intro}>
        <div className="strip">
          {upcoming && <a href={`#/tran/${upcoming.id}`}>Trận sắp tới: {upcoming.home} gặp {upcoming.away}, {upcoming.time ? when(upcoming.time) : 'chờ xếp giờ'}</a>}
          <span>Sân cỏ nhân tạo 5 người</span>
        </div>
        <div className="bar">
          <a className="brand" href="#/" aria-label="MTM FC, về trang chủ"><img src="./logo.png" alt="" /><span>MTM FC</span></a>
          <nav aria-label="Menu chính">
            {[menu.slice(0, 3), menu.slice(3)].map((half, i) => (
              <div key={i}>
                {half.map(([to, name]) => (
                  <a key={to} href={`#/${to}`} aria-current={to === (page === 'tran' ? 'lich' : page) ? 'page' : undefined}>
                    {icons[to] && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[to]} /></svg>}
                    {name}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>
      </header>
      <main inert={intro} className={ownTop.includes(View) ? undefined : 'plain-top'}>
        <motion.div key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <View id={id} number={number} />
        </motion.div>
      </main>
      <footer className="dark" inert={intro}>
        <ul>
          {teams.map((team, i) => <li key={team}><a href={`#/doi/${i + 1}`}><Crest team={team} />{team}</a></li>)}
        </ul>
        <nav aria-label="Chân trang">
          {menu.map(([to, name]) => <a key={to} href={`#/${to}`}>{name}</a>)}
        </nav>
        <p>Mấy Thằng Mình FC. Fair play, đoàn kết, thể thao</p>
        <button className="plain" onClick={() => { location.hash = '/'; setIntro(true) }}>Xem lại màn mở đầu</button>
      </footer>
      <AnimatePresence>{intro && <Intro key="intro" onDone={done} />}</AnimatePresence>
    </MotionConfig>
  )
}
