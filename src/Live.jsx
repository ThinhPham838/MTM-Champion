import { useEffect, useRef, useState } from 'react'
import { groupMatches, knockout, squads } from './data.js'
import { discipline, matches, teams } from './tournament.js'
import { BREAK, fouls, go, HALF, halfMs, halfOf, newGame, pause, restoreGames, score, sendOffs, shift, shootout, shortFor, stamp, TIMEOUT, toLine, usedTimeout } from './live.js'
import { kit } from './Locker.jsx'
import Crest from './Crest.jsx'
import { Segment } from './Segment.jsx'

const KEY = 'bang-tran'
const raw = [...groupMatches, ...knockout]
const names = { goal: 'Bàn thắng', yellow: 'Thẻ vàng', red: 'Thẻ đỏ', foul: 'Lỗi', timeout: 'Hội ý' }
const phases = { cho: 'Chưa bắt đầu', h1: 'Hiệp 1', nghi: 'Nghỉ giữa hiệp', h2: 'Hiệp 2', pens: 'Luân lưu', xong: 'Đã kết thúc' }
const mmss = (ms) => { const s = Math.floor(Math.max(0, ms) / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }

const bannedFrom = (id, team) => discipline.bans.filter((b) => b.team === team && b.next?.id === id).map((b) => b.player)

// Chọn cầu thủ. Giờ của mốc đã ghi từ lúc bấm nút, nên chọn chậm cũng không sai phút.
function Picker({ ask, sides, g, id, onPick, onClose }) {
  const box = useRef(null)
  const [own, setOwn] = useState(Boolean(ask.own))
  useEffect(() => { box.current.showModal() }, [])
  const goal = ask.type === 'goal'
  const from = own ? 1 - ask.side : ask.side
  const out = new Set(sendOffs(g, from).map((e) => e.player))
  const { players } = squads[sides[from]]
  const banned = bannedFrom(id, sides[from])
  const why = (p) => (out.has(p.name) ? 'Đã bị đuổi' : banned.includes(p.name) ? 'Treo giò' : '')
  return (
    <dialog ref={box} className="picker-box" onClose={onClose} onClick={(e) => e.target === box.current && onClose()}>
      <div>
        <h2>{names[ask.type]} cho {sides[ask.side]}</h2>
        {goal && <Segment label="Kiểu bàn thắng" value={own} options={[false, true]} show={(o) => (o ? 'Phản lưới' : 'Ghi bàn')} onChange={setOwn} />}
        <p>{own ? `Cầu thủ ${sides[from]} đá phản lưới:` : 'Chọn cầu thủ:'}</p>
        <div className="players">
          {[...players].sort((a, b) => a.number - b.number).map((p) => (
            <button key={p.number} disabled={why(p) && ask.player !== p.name} onClick={() => onPick(p.name, own)}><b style={kit(teams.indexOf(sides[from]))}>{p.number}</b><span>{p.name}{why(p) && <small>{why(p)}</small>}</span></button>
          ))}
        </div>
        <div className="split-actions">
          {(goal || !players.length) && <button className="action" onClick={() => onPick('', own)}>Chưa rõ, chọn sau</button>}
          <button className="plain" onClick={onClose}>Hủy</button>
        </div>
      </div>
    </dialog>
  )
}

function Side({ g, id, side, team, now, onAsk, onAdd }) {
  const live = g.phase === 'h1' || g.phase === 'h2'
  const n = fouls(g, side)
  const banned = bannedFrom(id, team)
  const short = shortFor(g, side, now)
  const pause = g.events.findLast((e) => e.type === 'timeout' && e.side === side && e.half === halfOf(g))
  const rest = live && pause ? pause.time + TIMEOUT - now : 0
  return (
    <section className="panel side-desk" aria-label={team}>
      <h3><Crest team={team} />{team}</h3>
      <button className="action goal" disabled={!live} onClick={() => onAsk('goal', side)}>Bàn thắng</button>
      <div className="cards">
        <button disabled={g.phase === 'cho' || g.phase === 'xong'} onClick={() => onAsk('yellow', side)}><i className="card" />Thẻ vàng</button>
        <button disabled={g.phase === 'cho' || g.phase === 'xong'} onClick={() => onAsk('red', side)}><i className="card red" />Thẻ đỏ</button>
        <button disabled={!live} className={n >= 5 ? 'warn' : undefined} onClick={() => onAdd('foul', side)}><b>{n}</b>Lỗi</button>
        <button disabled={!live || usedTimeout(g, side)} onClick={() => onAdd('timeout', side)}><b>{usedTimeout(g, side) ? 0 : 1}</b>Hội ý</button>
      </div>
      <div className="alerts" role="status">
        {banned.length > 0 && g.phase !== 'xong' && <p>Treo giò, không được ra sân: {banned.join(', ')}</p>}
        {live && n === 5 && <p>Lỗi kế tiếp: sút phạt 10 m, không hàng rào.</p>}
        {live && n > 5 && <p>Đối phương được sút phạt 10 m, không hàng rào.</p>}
        {rest > 0 && <p>Hội ý còn {mmss(rest + 999)}</p>}
        {live && short.map((ms, i) => <p key={i}>Đá thiếu người còn {mmss(ms + 999)}</p>)}
      </div>
    </section>
  )
}

function Shootout({ g, sides, update }) {
  if (!g.pens) return (
    <div className="shootout">
      <p>Hòa sau 30 phút. Đội nào sút trước?</p>
      <div className="stage-actions">{sides.map((t, i) => <button key={t} className="action" onClick={() => update({ ...g, pens: { first: i, kicks: [] } })}>{t}</button>)}</div>
    </div>
  )
  const { kicks, first } = g.pens
  const { goals, next, winner } = shootout(g.pens)
  const kick = (list) => update({ ...g, pens: { first, kicks: list } })
  return (
    <div className="shootout">
      {sides.map((t, side) => {
        const own = kicks.filter((_, i) => (first + i) % 2 === side)
        return (
          <div key={t} className="kicks">
            <strong>{t}</strong>
            <span role="img" aria-label={`Vào ${goals[side]} trên ${own.length} quả`}>
              {Array.from({ length: Math.max(5, Math.ceil(kicks.length / 2)) }, (_, i) => <i key={i} className={own[i] === undefined ? undefined : own[i] ? 'in' : 'out'}>{own[i] === undefined ? '' : own[i] ? '✓' : '×'}</i>)}
            </span>
            <b>{goals[side]}</b>
          </div>
        )
      })}
      {g.phase === 'pens' && (
        <>
          <p role="status">{winner === null ? `${sides[next]} sút` : `${sides[winner]} thắng luân lưu`}</p>
          <div className="stage-actions">
            {winner === null
              ? <><button className="action" onClick={() => kick([...kicks, true])}>Vào</button><button className="action miss" onClick={() => kick([...kicks, false])}>Không vào</button></>
              : <button className="action" onClick={() => update({ ...g, phase: 'xong' })}>Kết thúc trận</button>}
            <button className="plain" onClick={() => (kicks.length ? kick(kicks.slice(0, -1)) : update({ ...g, pens: null }))}>Lùi một bước</button>
          </div>
        </>
      )}
    </div>
  )
}

function Board({ id, game, setGame }) {
  const match = matches[id - 1]
  const sides = [match.home, match.away]
  const [now, setNow] = useState(Date.now)
  const [ask, setAsk] = useState(null)
  const [copied, setCopied] = useState('')
  const g = game ?? newGame()
  const { phase } = g
  const active = g.since !== null
  const goals = score(g)

  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [active])
  // Giữ màn hình sáng khi đồng hồ chạy; máy không hỗ trợ thì thôi.
  useEffect(() => {
    if (!active) return
    let lock
    let live = true
    const hold = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').then((l) => { if (live) lock = l; else l.release() }, () => {})
    hold()
    document.addEventListener('visibilitychange', hold)
    return () => { live = false; lock?.release(); document.removeEventListener('visibilitychange', hold) }
  }, [active])

  const update = (next) => { setNow(Date.now()); setCopied(''); setGame(next) }
  const to = (next) => update(go(g, next, Date.now()))
  const add = (type, side) => update({ ...g, events: [...g.events, { type, side, player: '', ...stamp(g, Date.now()) }] })
  const pick = (player, own) => {
    const event = { ...ask, player, own }
    update({ ...g, events: ask.index === undefined ? [...g.events, event] : g.events.map((e, i) => (i === ask.index ? { ...e, player, own } : e)) })
    setAsk(null)
  }
  const endHalf = (next) => { if (halfMs(g, Date.now()) >= HALF || confirm('Chưa đủ 15 phút. Vẫn kết thúc hiệp?')) to(next) }
  const ended = !match.group && goals[0] === goals[1] ? 'pens' : 'xong'
  const unknown = g.events.filter((e) => e.type === 'goal' && !e.player).length
  const copy = () =>
    navigator.clipboard.writeText(toLine(raw[id - 1], sides, g)).then(
      () => setCopied(`Đã chép. Mở src/data.js, dán đè lên dòng của trận ${match.home} gặp ${match.away}.`),
      () => setCopied('Trình duyệt không cho chép. Hãy chụp màn hình.'),
    )

  const ms = halfMs(g, now)
  const clock = phase === 'nghi' ? mmss(g.since + BREAK - now + 999) : mmss(Math.min(ms, HALF))
  return (
    <>
      <section className="stage-panel dark board">
        <p className="phase" role="status">{match.label}, {phases[phase].toLowerCase()}{(phase === 'h1' || phase === 'h2') && !active && ', đang dừng'}</p>
        <div className="board-score">
          <div><Crest team={sides[0]} /><strong>{sides[0]}</strong></div>
          <b aria-label={`Tỷ số ${goals.join(' - ')}`}>{goals[0]}<i>-</i>{goals[1]}</b>
          <div><Crest team={sides[1]} /><strong>{sides[1]}</strong></div>
        </div>
        {phase !== 'pens' && phase !== 'xong' && <p className="clock" role="timer">{clock}{phase !== 'nghi' && ms > HALF && <span>+{mmss(ms - HALF)}</span>}</p>}
        {g.pens || phase === 'pens' ? <Shootout g={g} sides={sides} update={update} /> : null}
        <div className="stage-actions">
          {phase === 'cho' && <button className="action" onClick={() => to('h1')}>Bắt đầu hiệp 1</button>}
          {phase === 'nghi' && <button className="action" onClick={() => to('h2')}>Bắt đầu hiệp 2</button>}
          {(phase === 'h1' || phase === 'h2') && (
            <>
              <button className="action" onClick={() => update(active ? pause(g, Date.now()) : { ...g, since: Date.now() })}>{active ? 'Tạm dừng' : 'Chạy tiếp'}</button>
              <button className="action miss" onClick={() => endHalf(phase === 'h1' ? 'nghi' : ended)}>{phase === 'h1' ? 'Hết hiệp 1' : 'Hết trận'}</button>
              <span className="nudge">
                <button className="plain" aria-label="Lùi đồng hồ 1 phút" onClick={() => update(shift(g, -60000, Date.now()))}>−1 phút</button>
                <button className="plain" aria-label="Tăng đồng hồ 1 phút" onClick={() => update(shift(g, 60000, Date.now()))}>+1 phút</button>
              </span>
            </>
          )}
          {phase === 'xong' && (
            <>
              <button className="action" onClick={copy}>Chép cho data.js</button>
              <button className="plain" onClick={() => update({ ...g, phase: 'h2', pens: null })}>Mở lại hiệp 2</button>
            </>
          )}
          {phase === 'pens' && !g.pens && <button className="plain" onClick={() => update({ ...g, phase: 'h2' })}>Quay lại hiệp 2</button>}
        </div>
        {phase === 'xong' && <p className="hint" role="status">{copied || (unknown ? `Còn ${unknown} bàn chưa rõ người ghi. Bấm mốc đó bên dưới để chọn, nếu không data.js sẽ để trống danh sách ghi bàn.` : 'Tỷ số lên web sau khi dán vào data.js và đẩy lên GitHub.')}</p>}
      </section>

      <div className="side-desks">
        {sides.map((t, i) => <Side key={t} g={g} id={id} side={i} team={t} now={now} onAdd={add} onAsk={(type, side) => setAsk({ type, side, ...stamp(g, Date.now()) })} />)}
      </div>

      {g.events.length > 0 && (
        <section className="panel log">
          <div className="panel-head"><h2>Diễn biến</h2><button className="plain" onClick={() => { if (confirm('Xóa toàn bộ trận này để làm lại?')) update(undefined) }}>Xóa trận này</button></div>
          <ol>
            {g.events.map((e, index) => ({ ...e, index })).reverse().map((e) => {
              const editable = ['goal', 'yellow', 'red'].includes(e.type)
              const text = <><b>{e.minute}′</b><span>{names[e.type]}{e.own && ' (phản lưới)'}<small>{[editable && (e.player || 'Chưa rõ người'), sides[e.side]].filter(Boolean).join(', ')}</small></span></>
              return (
                <li key={e.index}>
                  {editable ? <button className="pick" aria-label={`Sửa: phút ${e.minute}, ${names[e.type]}, ${e.player || 'chưa rõ người'}`} onClick={() => setAsk(e)}>{text}</button> : <div className="pick">{text}</div>}
                  <button className="remove" aria-label={`Xóa mốc phút ${e.minute}, ${names[e.type]}`} onClick={() => { if (confirm(`Xóa ${names[e.type].toLowerCase()} phút ${e.minute}?`)) update({ ...g, events: g.events.filter((_, i) => i !== e.index) }) }}>×</button>
                </li>
              )
            })}
          </ol>
        </section>
      )}
      {ask && <Picker ask={ask} sides={sides} g={g} id={id} onPick={pick} onClose={() => setAsk(null)} />}
    </>
  )
}

export default function Live() {
  const [games, setGames] = useState(() => restoreGames(localStorage.getItem(KEY)))
  const ready = matches.filter((m) => teams.includes(m.home) && teams.includes(m.away))
  // Mở lại đúng trận đang đá dở, không có thì lấy trận đầu tiên chưa có tỷ số.
  const [id, setId] = useState(() => (ready.find((m) => games[m.id] && games[m.id].phase !== 'xong') ?? ready.find((m) => !m.score && !games[m.id]) ?? ready[0]).id)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(games)), [games])
  const setGame = (game) => setGames((all) => {
    const { [id]: _, ...rest } = all
    return game ? { ...rest, [id]: game } : rest
  })
  const state = (m) => (games[m.id] ? `${score(games[m.id]).join(' - ')}, ${phases[games[m.id].phase].toLowerCase()}` : m.score ? `đã có kết quả ${m.score.join(' - ')}` : 'chưa đá')
  return (
    <>
      <label className="match-pick">Trận
        <select value={id} onChange={(e) => setId(+e.target.value)}>
          {matches.map((m) => <option key={m.id} value={m.id} disabled={!ready.includes(m)}>{m.label}: {m.home} gặp {m.away}{ready.includes(m) ? ` (${state(m)})` : ''}</option>)}
        </select>
      </label>
      <Board key={id} id={id} game={games[id]} setGame={setGame} />
    </>
  )
}
