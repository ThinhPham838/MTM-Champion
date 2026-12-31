import { useEffect, useRef, useState } from 'react'
import { teams } from './tournament.js'
import { addFree, MAX, MIN, TYPES } from './market.js'
import { broken, LIMIT, move, pointsOf, restoreSplit, split, swap } from './split.js'
import Crest from './Crest.jsx'
import { Portrait } from './Roster.jsx'
import { Badge, Segment } from './Segment.jsx'

const KEY = 'chia-team'
// Buổi đá thường gọi đội theo màu áo.
const shirts = { 'Áo trắng': '#eceef0', 'Áo đỏ': '#c0262d', 'Áo xanh': '#2f7fd1', 'Áo vàng': '#e8b92e', 'Áo đen': '#0b0c0d', 'Áo cam': '#e2711d' }

const Mark = ({ team }) => (team in shirts ? <i className="swatch" style={{ background: shirts[team] }} /> : <Crest team={team} />)

function People({ people, names, setPeople }) {
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const add = () => {
    const next = addFree(people, text)
    const skipped = text.split('\n').filter((l) => l.trim()).length - (next.length - people.length)
    setPeople(next.slice(0, LIMIT))
    setNote(next.length > LIMIT ? `Chỉ nhận tối đa ${LIMIT} người, phần dư đã bỏ.` : skipped ? `Bỏ qua ${skipped} tên bị trùng.` : '')
    setText('')
  }
  const edit = (name, change) => setPeople(people.map((p) => (p.name === name ? { ...p, ...change } : p)))
  return (
    <section className="panel">
      <div className="panel-head"><h2>Người chơi</h2><span>{people.length} người</span></div>
      <label className="paste">Dán danh sách, mỗi dòng một người. Thêm type nếu có, ví dụ: Nam, A
        <textarea rows="5" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="split-actions">
        <button className="action" disabled={!text.trim()} onClick={add}>Thêm vào danh sách</button>
        {people.length
          ? <button className="plain" onClick={() => { if (confirm('Xóa cả danh sách người chơi?')) setPeople([]) }}>Xóa danh sách</button>
          : <button className="plain" onClick={() => setText(Array.from({ length: names.length * 5 }, (_, i) => `Người ${i + 1}, ${'ABBCC'[i % 5]}`).join('\n'))}>Điền danh sách mẫu</button>}
      </div>
      <p className="hint" role="status">{note}</p>
      {people.length > 0 && (
        <ul className="people">
          {people.map((p) => (
            <li key={p.name}>
              <strong>{p.name}</strong>
              <Segment label={`Type của ${p.name}`} value={p.type} options={Object.keys(TYPES)} onChange={(o) => edit(p.name, { type: p.type === o ? '' : o })} />
              <select aria-label={`Đội của ${p.name}`} value={p.team} onChange={(e) => edit(p.name, { team: e.target.value })}>
                <option value="">Đội nào cũng được</option>
                {names.map((t) => <option key={t} value={t}>Giữ ở {t}</option>)}
              </select>
              <button className="remove" aria-label={`Xóa ${p.name}`} onClick={() => setPeople(people.filter((q) => q !== p))}>×</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Pairs({ people, rules, setRules }) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [same, setSame] = useState(false)
  const has = (name) => people.some((p) => p.name === name)
  const pick = (label, value, onChange, other) => (
    <select aria-label={label} value={has(value) ? value : ''} onChange={(e) => onChange(e.target.value)}>
      <option value="">{label}</option>
      {people.filter((p) => p.name !== other).map((p) => <option key={p.name}>{p.name}</option>)}
    </select>
  )
  const add = () => {
    // Cặp đã có thì thay bằng lựa chọn mới.
    setRules([...rules.filter((r) => !([r.a, r.b].includes(a) && [r.a, r.b].includes(b))), { a, b, same }])
    setA('')
    setB('')
  }
  return (
    <div className="pairs">
      <h3>Cặp đặc biệt</h3>
      {people.length < 2 ? <p className="hint">Thêm người chơi trước, rồi chọn hai người phải cùng đội hoặc khác đội.</p> : (
        <>
          {pick('Người thứ nhất', a, setA, b)}
          <Segment label="Cùng hay khác đội" value={same} options={[false, true]} show={(o) => (o ? 'Cùng đội' : 'Khác đội')} onChange={setSame} />
          {pick('Người thứ hai', b, setB, a)}
          <button className="action" disabled={!has(a) || !has(b)} onClick={add}>Thêm cặp</button>
        </>
      )}
      <ul>
        {rules.map((r) => <li key={`${r.a}|${r.b}`}><span>{r.a} và {r.b} {r.same ? 'cùng đội' : 'khác đội'}</span><button className="remove" aria-label={`Bỏ cặp ${r.a} và ${r.b}`} onClick={() => setRules(rules.filter((q) => q !== r))}>×</button></li>)}
      </ul>
    </div>
  )
}

function Result({ people, names, rules, result, setResult, shown, setShown, again }) {
  const [picked, setPicked] = useState('')
  const [copied, setCopied] = useState('')
  const seed = (name) => people.findIndex((p) => p.name === name)
  const person = (name) => people[seed(name)]
  // Công bố xoay vòng: mỗi đội một người rồi tới lượt sau.
  const order = Array.from({ length: Math.max(...result.map((t) => t.length)) }, (_, i) => result.flatMap((team, t) => (team[i] ? [{ name: team[i], team: names[t] }] : []))).flat()
  const done = shown >= order.length
  const last = order[Math.min(shown, order.length) - 1]
  const visible = done ? null : new Set(order.slice(0, shown).map((o) => o.name))
  const wrong = broken(result, rules)
  const box = useRef(null)
  useEffect(() => { if (shown === 0) box.current.scrollIntoView({ behavior: 'smooth' }) }, [shown])

  useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setShown(shown + 1), shown ? Math.max(500, Math.min(1100, 18000 / order.length)) : 300)
    return () => clearTimeout(timer)
  }, [done, shown, order.length, setShown])

  const click = (name) => {
    const from = result.findIndex((t) => t.includes(name))
    if (!picked || result[from].includes(picked)) return setPicked(picked === name ? '' : name)
    setResult(swap(result, picked, name))
    setPicked('')
  }
  const copy = () =>
    navigator.clipboard.writeText(names.map((t, i) => `${t}: ${result[i].join(', ')}`).join('\n')).then(
      () => setCopied('Đã chép tên từng đội, không kèm type. Gửi vào nhóm được.'),
      () => setCopied('Trình duyệt không cho chép. Hãy chụp màn hình.'),
    )
  return (
    <section className="split-result" ref={box}>
      {!done && (
        <div className="stage-panel dark reveal">
          {last && (
            <>
              <Portrait key={last.name} seed={seed(last.name)} />
              <h2>{last.name}</h2>
              <p><Mark team={last.team} />{last.team}</p>
            </>
          )}
          <button className="plain" onClick={() => setShown(Infinity)}>Hiện hết</button>
        </div>
      )}
      <div className="panel-head">
        <h2 role="status">{done ? 'Đã chia xong' : 'Đang công bố'}</h2>
        {done && <div className="split-actions"><button className="action" onClick={copy}>Chép đội hình</button><button className="plain" onClick={again}>Chia lại</button><button className="plain" onClick={() => { setPicked(''); setShown(0) }}>Xem lại công bố</button></div>}
      </div>
      {done && <p className="hint" role="status">{picked ? `Đang chọn ${picked}. Bấm một người ở đội khác để đổi chỗ, hoặc bấm Chuyển sang đây.` : copied || 'Muốn chỉnh tay thì bấm một người, rồi bấm người ở đội khác để đổi chỗ.'}</p>}
      {done && wrong.length > 0 && <p className="problem">Chưa đạt: {wrong.map((r) => `${r.a} và ${r.b} ${r.same ? 'cùng đội' : 'khác đội'}`).join('; ')}.</p>}
      <div className="sides">
        {names.map((t, i) => {
          const members = visible ? result[i].filter((n) => visible.has(n)) : result[i]
          return (
            <section key={t} className="panel">
              <h3><Mark team={t} />{t}</h3>
              <p>{members.length} người, <strong>{members.reduce((sum, n) => sum + pointsOf(person(n)), 0)}</strong> điểm</p>
              <ul>
                {members.map((n) => (
                  <li key={n}><button className="pick" disabled={!done} aria-pressed={picked === n} onClick={() => click(n)}><Portrait seed={seed(n)} /><span>{n}</span><Badge type={person(n).type} /></button></li>
                ))}
              </ul>
              {picked && !result[i].includes(picked) && <button className="plain" onClick={() => { setResult(move(result, picked, i)); setPicked('') }}>Chuyển sang đây</button>}
            </section>
          )
        })}
      </div>
    </section>
  )
}

export default function Split() {
  const [state, setState] = useState(() => restoreSplit(localStorage.getItem(KEY)))
  const [shown, setShown] = useState(Infinity) // số người đã công bố; tải lại trang thì hiện hết
  const [error, setError] = useState('')
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])
  const { people, cup, count, rules, result } = state
  const names = cup ? teams : Object.keys(shirts).slice(0, count)
  const set = (change) => { setError(''); setState((s) => ({ ...s, ...change })) }

  const setPeople = (next) => {
    const same = next.length === people.length
    const has = (name) => next.some((p) => p.name === name)
    set({ people: next, rules: rules.filter((r) => has(r.a) && has(r.b)), result: same ? result : null })
  }
  // Đổi số đội thì bỏ khóa ở các đội không còn.
  const setTeams = (change) => {
    const s = { cup, count, ...change }
    const left = s.cup ? teams : Object.keys(shirts).slice(0, s.count)
    set({ ...change, people: people.map((p) => (left.includes(p.team) ? p : { ...p, team: '' })), result: null })
  }
  const run = () => {
    const next = split(people, names, rules)
    if (!next) return setError('Một đội đang giữ nhiều người hơn số chỗ. Bỏ bớt người giữ sẵn ở đội đó.')
    set({ result: next })
    setShown(matchMedia('(prefers-reduced-motion: reduce)').matches ? Infinity : 0)
  }
  const each = people.length / names.length
  const unrated = people.filter((p) => !p.type).length
  return (
    <>
      <div className="desk desk-split">
        <People people={people} names={names} setPeople={setPeople} />
        <section className="panel setup">
          <h2>Cách chia</h2>
          <Segment label="Dùng cho" value={cup} options={[true, false]} show={(o) => (o ? 'Sáu đội của giải' : 'Buổi đá thường')} onChange={(o) => o !== cup && setTeams({ cup: o })} />
          {!cup && <><h3>Số đội</h3><Segment label="Số đội" value={count} options={[2, 3, 4, 5, 6]} onChange={(o) => o !== count && setTeams({ count: o })} /></>}
          <div className="marks">{names.map((t) => <span key={t}><Mark team={t} />{t}</span>)}</div>
          <Pairs people={people} rules={rules} setRules={(next) => set({ rules: next })} />
          <button className="action go" disabled={people.length < names.length} onClick={run}>{result ? 'Chia lại' : 'Chia team'}</button>
          <p className="hint">
            {people.length < names.length ? `Cần ít nhất ${names.length} người.` : `Mỗi đội ${Number.isInteger(each) ? each : `${Math.floor(each)} đến ${Math.ceil(each)}`} người.`}
            {cup && people.length >= names.length && (each < MIN || each > MAX) && ` Nội quy cần ${MIN} đến ${MAX} người mỗi đội.`}
            {unrated > 0 && ` ${unrated} người chưa có type, tạm tính như B.`}
          </p>
          {error && <p className="problem" role="alert">{error}</p>}
        </section>
      </div>
      {result && <Result people={people} names={names} rules={rules} result={result} setResult={(next) => set({ result: next })} shown={shown} setShown={setShown} again={run} />}
    </>
  )
}
