import '@fontsource/lora/400.css'
import '@fontsource/lora/400-italic.css'
import '@fontsource/lora/700.css'
import './rules.css'
import { motion } from 'motion/react'
import Reveal from './Reveal.jsx'
import { intro, articles } from './rules.js'

// Nhánh hoa góc khung; màu lấy theo chủ đề.
function Corner({ at }) {
  const flower = (x, y, r) => (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-9" rx="6.5" ry="9" transform={`rotate(${a})`} />)}
      <circle r="3.5" className="heart" />
    </g>
  )
  return (
    <svg className={`corner ${at}`} viewBox="0 0 140 100" aria-hidden="true">
      <path d="M2 2C40 14 74 22 132 14M28 10C34 34 30 58 14 82M62 18C74 34 84 40 100 44" />
      {flower(32, 30, 1.2)}
      {flower(72, 20, 0.85)}
      {flower(17, 68, 0.75)}
      {flower(102, 45, 0.6)}
    </svg>
  )
}

export default function Rules() {
  return (
    <motion.article
      className="paper"
      initial={{ opacity: 0, rotateX: 14, y: 60 }}
      animate={{ opacity: 1, rotateX: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 70, damping: 16 }}
      style={{ transformPerspective: 1200, transformOrigin: 'top' }}
    >
      <Corner at="left" />
      <Corner at="right" />
      <img className="seal" src="./logo.png" alt="Logo MTM FC" />
      <p className="org">Đội bóng Mấy Thằng Mình FC</p>
      <h1>Nội quy</h1>
      <p className="sub">Giải bóng đá 6 đội</p>
      <p className="lead">Luật futsal FIFA · Sân cỏ nhân tạo 5 người · Thi đấu thứ Ba, Năm, Bảy</p>
      <p className="intro-text">{intro}</p>

      {articles.map(({ title, note, items, table }, i) => (
        <Reveal as="section" key={title}>
          <h2><span>Điều {i + 1}</span>{title}</h2>
          {note && <p className="note">{note}</p>}
          {table && (
            <table className="cards">
              <thead><tr><th>Vi phạm</th><th>Xử lý trong trận</th><th>Xử lý sau trận</th></tr></thead>
              <tbody>
                {table.map(([what, during, after]) => (
                  <tr key={what}>
                    <th>{what}</th>
                    <td data-label="Xử lý trong trận">{during}</td>
                    <td data-label="Xử lý sau trận">{after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <ol>{items.map((text) => <li key={text}>{text}</li>)}</ol>
        </Reveal>
      ))}

      <p className="source">Tham khảo: Luật Futsal FIFA 2025/26; UEFA – Futsal rules: a quick guide; điều lệ các giải bóng đá phong trào sân 5 người.</p>
      <div className="sign">
        <strong>Ban tổ chức giải</strong>
        <em>Ký và ghi rõ họ tên</em>
      </div>
      <button className="print" onClick={() => window.print()}>In hoặc lưu PDF</button>
    </motion.article>
  )
}
