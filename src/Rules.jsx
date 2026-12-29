import '@fontsource/barlow-condensed/700.css'
import { useEffect, useState } from 'react'
import './rules.css'
import Icon3D from './Icon3D.jsx'
import Reveal from './Reveal.jsx'
import { intro, articles } from './rules.js'

// Icon của từng điều, theo đúng thứ tự trong rules.js.
const looks = ['flag', 'shield', 'trophy', 'ball', 'cards', 'jersey', 'whistle', 'shield']

const facts = [
  ['5', 'người mỗi đội trên sân'],
  ['2×15′', 'mỗi trận, nghỉ 5 phút'],
  ['0–3', 'xử thua khi vi phạm nặng'],
  ['6 m', 'chấm phạt đền'],
]

const tones = ['yellow', 'double', 'red', 'black']

// "Số người: 5 người..." thì in đậm phần tên mục.
function Line({ text }) {
  const [, head, rest] = text.match(/^([^:.(]{3,24}): (.*)$/) ?? []
  return head ? <><strong>{head}</strong> {rest}</> : text
}

export default function Rules() {
  const [active, setActive] = useState(0)
  // Tô sáng điều đang đọc: điều nào chạm dải giữa màn hình thì chọn.
  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.id.slice(5)) - 1)),
      { rootMargin: '-30% 0px -65% 0px' },
    )
    document.querySelectorAll('.chapter').forEach((el) => watcher.observe(el))
    return () => watcher.disconnect()
  }, [])
  // Màn hẹp: kéo dải mục lục theo điều đang đọc.
  useEffect(() => {
    const current = document.querySelector('.toc [aria-current]')
    current?.parentElement.scrollTo({ left: current.offsetLeft - 8, behavior: 'smooth' })
  }, [active])
  const jump = (i) => document.getElementById(`dieu-${i + 1}`).scrollIntoView({ behavior: 'smooth' })
  return (
    <div className="rulebook">
      <header className="rule-hero">
        <div>
          <h1>Luật chơi</h1>
          <p>Nội quy giải bóng đá 6 đội của Mấy Thằng Mình FC. Luật futsal FIFA, sân cỏ nhân tạo 5 người, thi đấu thứ Ba, Năm, Bảy.</p>
          <p className="fine">{intro}</p>
        </div>
        <Icon3D name="whistle" size={210} />
      </header>

      <div className="facts-grid">
        {facts.map(([big, small], i) => (
          <Reveal key={big} delay={i * 0.08} className="fact">
            <b>{big}</b>
            <span>{small}</span>
          </Reveal>
        ))}
      </div>

      <div className="rule-body">
      <nav className="toc" aria-label="Mục lục nội quy">
        {articles.map((a, i) => (
          <button key={a.title} aria-current={i === active || undefined} onClick={() => jump(i)}>
            <b>{i + 1}</b>{a.title}
          </button>
        ))}
      </nav>
      <div>

      {articles.map(({ title, note, items, table }, i) => (
        <Reveal as="section" key={title} id={`dieu-${i + 1}`} className="chapter">
          <div className="chapter-head">
            <Icon3D name={looks[i]} size={96} />
            <h2><small>Điều {i + 1}</small>{title}</h2>
          </div>
          {note && <p className="note">{note}</p>}
          {table && (
            <div className="penalties">
              {table.map(([what, during, after], n) => (
                <div key={what} className={`penalty ${tones[n]}`}>
                  <h3>{what}</h3>
                  <dl>
                    <dt>Xử lý trong trận</dt><dd>{during}</dd>
                    <dt>Xử lý sau trận</dt><dd>{after}</dd>
                  </dl>
                </div>
              ))}
            </div>
          )}
          <ul>{items.map((text) => <li key={text}><Line text={text} /></li>)}</ul>
        </Reveal>
      ))}
      </div>
      </div>

      <p className="source">Tham khảo: Luật Futsal FIFA 2025/26; UEFA – Futsal rules: a quick guide; điều lệ các giải bóng đá phong trào sân 5 người.</p>
      <div className="sign">
        <strong>Ban tổ chức giải</strong>
        <em>Ký và ghi rõ họ tên</em>
      </div>
      <button className="action" onClick={() => window.print()}>In hoặc lưu PDF</button>
    </div>
  )
}
