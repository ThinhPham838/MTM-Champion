import { when } from './matches.js'
import Reveal from './Reveal.jsx'

export default function MatchRow({ match: { id, label, home, away, score, pens, time, venue } }) {
  return (
    <Reveal as="li">
      <a className="match" href={`#/tran/${id}`}>
        <small>{[label, when(time), venue].filter(Boolean).join(' · ')}</small>
        <span>{home}</span>
        <b>
          {score ? score.join(' - ') : 'vs'}
          {pens && <small> (luân lưu {pens.join(' - ')})</small>}
        </b>
        <span>{away}</span>
      </a>
    </Reveal>
  )
}
