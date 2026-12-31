import { useEffect, useState } from 'react'
import '@fontsource/barlow-condensed/700.css'
import './rules.css'
import { intro, articles as base } from './rules.js'
import { extra } from './rules-extra.js'
import { features } from './features.js'

// Điều bật thêm đứng trước Điều khoản chung.
const articles = [...base.slice(0, -1), ...Object.keys(extra).filter((k) => features[k]).map((k) => extra[k]), base.at(-1)]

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

// Điều đang đọc: điều cuối cùng có tiêu đề đã lên tới gần header; hết trang thì tính là điều cuối.
function useCurrent() {
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    const update = () => {
      const tops = articles.map((_, i) => document.getElementById(`dieu-${i + 1}`).getBoundingClientRect().top)
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      setCurrent(end ? articles.length - 1 : Math.max(0, tops.findLastIndex((top) => top <= 160)))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])
  return current
}

export default function Rules() {
  const current = useCurrent()
  const jump = (i) => document.getElementById(`dieu-${i + 1}`).scrollIntoView({ behavior: 'smooth' })
  return (
    <div className="rulebook">
      <header className="rule-hero">
          <h1>Luật chơi</h1>
          <p>Nội quy Giải bóng đá MTM. Luật futsal FIFA, sân cỏ nhân tạo 5 người, thi đấu thứ Ba, Năm, Bảy.</p>
          <p className="fine">{intro}</p>
      </header>

      <div className="facts-grid">
        {facts.map(([big, small]) => (
          <div key={big} className="fact">
            <b>{big}</b>
            <span>{small}</span>
          </div>
        ))}
      </div>

      <div className="rule-body">
        <nav className="toc" aria-label="Mục lục nội quy">
          {articles.map((a, i) => (
            <button key={a.title} aria-current={i === current ? 'true' : undefined} onClick={() => jump(i)}>
              <b>{i + 1}</b>{a.title}
            </button>
          ))}
        </nav>
        {/* Màn hẹp: ô chọn thay cho cột menu. */}
        <select className="toc-pick" aria-label="Đi tới điều" value={current} onChange={(e) => jump(Number(e.target.value))}>
          {articles.map((a, i) => <option key={a.title} value={i}>Điều {i + 1}: {a.title}</option>)}
        </select>
        <div>
          {articles.map(({ title, note, items, table }, i) => (
            <section key={title} id={`dieu-${i + 1}`} className="chapter">
              <h2><b>{i + 1}</b>{title}</h2>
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
            </section>
          ))}

          <p className="source">Tham khảo: Luật Futsal FIFA 2025/26; UEFA – Futsal rules: a quick guide; điều lệ các giải bóng đá phong trào sân 5 người.</p>
          <div className="sign">
            <strong>Ban tổ chức giải</strong>
            <em>Ký và ghi rõ họ tên</em>
          </div>
          <button className="action" onClick={() => window.print()}>In hoặc lưu PDF</button>
        </div>
      </div>
    </div>
  )
}
