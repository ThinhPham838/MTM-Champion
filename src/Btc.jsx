import { useEffect, useState } from 'react'
import { squads } from './data.js'
import { features } from './features.js'
import { teams } from './tournament.js'
import { addFree, assign, bidError, boostTurn, BUDGET, keyOf, randomTypes, ranking, restoreMarket, toText, TYPES, wallet } from './market.js'
import Crest from './Crest.jsx'
import { Portrait } from './Roster.jsx'
import { Badge, Segment } from './Segment.jsx'
import Split from './Split.jsx'
import Live from './Live.jsx'
import './btc.css'

const KEY = 'ban-btc'
export const loadMarket = () => restoreMarket(localStorage.getItem(KEY), teams)
const typeNames = { A: 'Nổi trội', B: 'Đá khá', C: 'Phong trào' }

const tabs = [
  { id: 'tran-dau', name: 'Trận đấu', on: features.bangTran },
  { id: 'chia-team', name: 'Chia team', on: features.chiaTeam },
  { id: 'type', name: 'Xếp type', on: features.type || features.tangCuong },
  { id: 'tang-cuong', name: 'Tăng cường', on: features.tangCuong },
  { id: 'dau-gia', name: 'Đấu giá', on: features.dauGia },
].filter((t) => t.on)

// Hai mục này có nút chép riêng.
const own = {
  'tran-dau': 'Trận lưu trên máy này. Tải lại trang hay khóa máy, đồng hồ vẫn chạy đúng.',
  'chia-team': 'Chia đều người và cân tổng điểm: A 3, B 2, C 1. Danh sách chỉ lưu trên máy này.',
}

function Seeds({ rows }) {
  return (
    <aside className="panel">
      <h2>Hạt giống</h2>
      {rows ? (
        <>
          <ol className="seeds">
            {rows.map((r, i) => <li key={r.team} data-pair={i % 2 ? undefined : `Cặp ${i / 2 + 1}`}><span><Crest team={r.team} />{r.team}</span><strong>{r.points} điểm</strong></li>)}
          </ol>
          {features.type && <a className="action" href="#/boc-tham">Bốc thăm theo hạt giống</a>}
        </>
      ) : <p className="hint">Xếp đủ 6 đội, mỗi đội từ 7 người, thì điểm và các cặp hiện ở đây.</p>}
    </aside>
  )
}

function Types({ market, rows, setTypes }) {
  const rated = (team) => squads[team].players.filter((p) => market.types[keyOf(team, p)]).length
  const [team, setTeam] = useState(() => teams.find((t) => rated(t) < squads[t].players.length) ?? teams[0])
  const { players } = squads[team]
  const missing = players.filter((p) => !market.types[keyOf(team, p)])
  const empty = teams.every((t) => !rated(t))
  const next = teams.find((t) => t !== team && rated(t) < squads[t].players.length)
  return (
    <>
      <div className="temp">
        {empty
          ? <><button className="action" onClick={() => setTypes(randomTypes(squads))}>Chia tạm cả 6 đội</button><p>Mỗi đội 2 A, 4 B, còn lại C, chọn ngẫu nhiên. Sáu đội bằng điểm nhau, sửa lại từng người được.</p></>
          : <button className="plain" onClick={() => { if (confirm('Xóa type của cả 6 đội?')) setTypes(Object.fromEntries(Object.keys(market.types).map((k) => [k, '']))) }}>Xóa hết type</button>}
      </div>
      <div className="desk desk-type">
      <div className="team-tabs" role="group" aria-label="Chọn đội">
        {teams.map((t) => (
          <button key={t} aria-pressed={t === team} onClick={() => setTeam(t)}>
            <Crest team={t} /><span>{t}</span><small>{rated(t) === squads[t].players.length ? 'Xong' : `${rated(t)}/${squads[t].players.length}`}</small>
          </button>
        ))}
      </div>
      <section className="panel">
        <div className="panel-head">
          <h2>{team}</h2>
          {missing.length > 0 && <button className="plain" onClick={() => setTypes(Object.fromEntries(missing.map((p) => [keyOf(team, p), 'B'])))}>Điền B cho {missing.length} người còn lại</button>}
        </div>
        <ul className="rate">
          {players.map((p) => {
            const key = keyOf(team, p)
            return (
              <li key={key}>
                <span><b>{p.number}</b>{p.name}</span>
                <Segment label={`Type của ${p.name}`} value={market.types[key]} options={Object.keys(TYPES)} show={(o) => <>{o}<i>{typeNames[o]}</i></>} onChange={(o) => setTypes({ [key]: market.types[key] === o ? '' : o })} />
              </li>
            )
          })}
        </ul>
        {!missing.length && next && <button className="action" onClick={() => setTeam(next)}>Tiếp: {next}</button>}
      </section>
      <Seeds rows={rows} />
      </div>
    </>
  )
}

// Danh sách chờ dùng chung cho tăng cường và đấu giá. onPick: bấm vào tên thì chọn người đó.
function Pool({ free, setFree, onPick, picked, pickLabel }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [many, setMany] = useState('')
  const [note, setNote] = useState('')
  const open = free.filter((p) => !p.team)
  const add = (text) => {
    const next = addFree(free, text)
    setNote(next.length === free.length ? 'Tên này đã có trong danh sách.' : '')
    setFree(next)
  }
  return (
    <section className="panel">
      <div className="panel-head"><h2>Đang chờ</h2><span>{open.length} người</span></div>
      <form className="add" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { add(type ? `${name}, ${type}` : name); setName(''); setType('') } }}>
        <label>Tên cầu thủ<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <Segment label="Type, có thể bỏ trống" value={type} options={Object.keys(TYPES)} onChange={(o) => setType(type === o ? '' : o)} />
        <button className="action" disabled={!name.trim()}>Thêm</button>
      </form>
      <p className="hint" role="status">{note}</p>
      <details>
        <summary>Dán cả danh sách</summary>
        <label>Mỗi dòng một người, ví dụ: Nam, A<textarea rows="5" value={many} onChange={(e) => setMany(e.target.value)} /></label>
        <button className="action" disabled={!many.trim()} onClick={() => { add(many); setMany('') }}>Thêm tất cả</button>
      </details>
      {open.length > 0 && (
        <ul className="waiting">
          {open.map((p) => (
            <li key={p.name}>
              <button className="pick" disabled={!onPick} aria-pressed={picked === p.name} aria-label={`${pickLabel} ${p.name}`} onClick={() => onPick(p.name)}><Badge type={p.type} />{p.name}</button>
              <button className="remove" aria-label={`Xóa ${p.name}`} onClick={() => setFree(free.filter((q) => q !== p))}>×</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Boost({ rows, free, setFree }) {
  if (!rows) return <div className="panel"><h2>Chưa biết đội nào được tăng cường</h2><p>Hai đội có điểm thấp nhất được chọn thêm 1 người. Cần xếp type đủ 6 đội trước.</p><a className="action" href="#/btc/type">Xếp type</a></div>
  const turn = boostTurn(rows, free)
  return (
    <div className="desk desk-boost">
      <section className="stage-panel dark">
        <h2 role="status">{turn ? `${turn} chọn người` : 'Hai đội đã chọn xong'}</h2>
        <p>{turn ? 'Bấm vào tên trong danh sách chờ để đưa người đó về đội.' : 'Muốn đổi thì bấm × cạnh tên cầu thủ.'}</p>
        <div className="boosts">
          {rows.slice(-2).reverse().map((r, i) => {
            const got = free.find((p) => p.team === r.team && !p.price)
            return (
              <div key={r.team} className={r.team === turn ? 'boost now' : 'boost'}>
                <Crest team={r.team} />
                <strong>{r.team}</strong>
                <span>Chọn thứ {i ? 'hai' : 'nhất'}, {r.points} điểm</span>
                <p>{got ? <><Badge type={got.type} />{got.name}<button className="remove" aria-label={`Trả ${got.name} lại danh sách`} onClick={() => setFree(assign(free, got.name, ''))}>×</button></> : 'Chưa chọn'}</p>
              </div>
            )
          })}
        </div>
      </section>
      <Pool free={free} setFree={setFree} pickLabel={`${turn} chọn`} onPick={turn && ((name) => setFree(assign(free, name, turn)))} />
    </div>
  )
}

function Auction({ free, setFree }) {
  const [name, setName] = useState('')
  const [bids, setBids] = useState([]) // các lượt trả giá, lượt cuối đang dẫn
  const [step, setStep] = useState(1)
  const open = free.filter((p) => !p.team)
  const lot = free.find((p) => p.name === name)
  const sold = lot?.team
  const top = bids.at(-1)
  const nextPrice = (top?.price ?? 0) + step
  const call = (who) => { setName(who); setBids([]) }
  const random = () => {
    const others = open.length > 1 ? open.filter((p) => p !== lot) : open
    call(others[Math.floor(Math.random() * others.length)].name)
  }
  return (
    <>
      <div className="desk desk-auction">
        <section className="stage-panel dark">
          {!lot ? (
            <>
              <h2>{open.length ? 'Sẵn sàng đấu giá' : 'Chưa có cầu thủ nào chờ'}</h2>
              <p>{open.length ? 'Gọi ngẫu nhiên, hoặc bấm một tên trong danh sách chờ.' : 'Thêm cầu thủ vào danh sách chờ trước.'}</p>
              <button className="action" disabled={!open.length} onClick={random}>Gọi cầu thủ</button>
            </>
          ) : (
            <>
              <Portrait key={lot.name} seed={free.indexOf(lot)} />
              <h2 className="lot"><Badge type={lot.type} />{lot.name}</h2>
              <p className="price" role="status">
                <strong>{sold ? lot.price : top?.price ?? 0}</strong> điểm
                <span>{sold ? `Đã về ${sold}` : top ? `${top.team} đang dẫn` : 'Chưa ai trả giá'}</span>
              </p>
              {sold ? <button className="action" disabled={!open.length} onClick={random}>{open.length ? 'Gọi người tiếp theo' : 'Đã hết người chờ'}</button> : (
                <>
                  <div className="steps"><span>Mỗi lần bấm tăng</span><Segment label="Bước giá" value={step} options={[1, 5, 10]} show={(o) => `+${o}`} onChange={setStep} /></div>
                  <div className="bidders">
                    {teams.map((t) => (
                      <button key={t} aria-pressed={top?.team === t} disabled={top?.team === t || !!bidError(free, name, t, nextPrice)} onClick={() => setBids([...bids, { team: t, price: nextPrice }])}>
                        <Crest team={t} /><strong>{t}</strong><small>{top?.team === t ? 'Đang dẫn' : `Tối đa ${wallet(t, free).max}`}</small>
                      </button>
                    ))}
                  </div>
                  <div className="stage-actions">
                    <button className="action" disabled={!top} onClick={() => setFree(assign(free, name, top.team, top.price))}>{top ? `Chốt cho ${top.team}` : 'Chốt'}</button>
                    <button className="plain" disabled={!top} onClick={() => setBids(bids.slice(0, -1))}>Lùi một lượt</button>
                    <button className="plain" onClick={() => call('')}>Để lại sau</button>
                  </div>
                </>
              )}
            </>
          )}
        </section>
        <Pool free={free} setFree={setFree} pickLabel="Đấu giá" picked={name} onPick={call} />
      </div>
      <h2 className="squads-title">Đội hình đã mua</h2>
      <div className="bought">
        {teams.map((t) => {
          const { bought, left } = wallet(t, free)
          return (
            <section key={t} className="panel">
              <h3><Crest team={t} />{t}</h3>
              <p>Còn <strong>{left}</strong>/{BUDGET} điểm, {bought.length} người</p>
              <progress value={left} max={BUDGET} aria-label={`Điểm còn lại của ${t}`} />
              <ul>
                {bought.map((p) => <li key={p.name}><span><Badge type={p.type} />{p.name}</span>{p.price}<button className="remove" aria-label={`Hủy mua ${p.name}`} onClick={() => { setFree(assign(free, p.name, '')); if (p.name === name) call('') }}>×</button></li>)}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

export default function Btc({ id }) {
  const [market, setMarket] = useState(loadMarket)
  const [copied, setCopied] = useState('')
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(market)), [market])
  const rows = ranking(squads, market)
  const setFree = (free) => setMarket((m) => ({ ...m, free }))
  const setTypes = (types) => setMarket((m) => ({ ...m, types: { ...m.types, ...types } }))
  const tab = (tabs.find((t) => t.id === id) ?? tabs[0]).id
  const copy = () =>
    navigator.clipboard.writeText(toText(squads, market)).then(
      () => setCopied('Đã chép. Bản này có type từng người, chỉ gửi cho đội trưởng và trọng tài.'),
      () => setCopied('Trình duyệt không cho chép. Hãy chụp màn hình.'),
    )
  return (
    <>
      <h1 className="page-title">Bàn điều hành</h1>
      <div className="desk-bar">
        <div className="desk-tabs" role="navigation" aria-label="Việc cần làm">
          {tabs.map((t) => <a key={t.id} href={`#/btc/${t.id}`} aria-current={t.id === tab ? 'page' : undefined}>{t.name}</a>)}
        </div>
        {!own[tab] && <button className="plain" onClick={copy}>Chép kết quả</button>}
      </div>
      <p className="hint" role="status">{own[tab] ?? (copied || 'Kết quả chỉ lưu trên máy này. Làm xong nhớ bấm Chép kết quả để giữ lại.')}</p>
      {tab === 'tran-dau' && <Live />}
      {tab === 'chia-team' && <Split />}
      {tab === 'type' && <Types market={market} rows={rows} setTypes={setTypes} />}
      {tab === 'tang-cuong' && <Boost rows={rows} free={market.free} setFree={setFree} />}
      {tab === 'dau-gia' && <Auction free={market.free} setFree={setFree} />}
    </>
  )
}
