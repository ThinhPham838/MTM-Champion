export function Segment({ label, value, options, onChange, show = (o) => o }) {
  return (
    <div className="segment" role="group" aria-label={label}>
      {options.map((o) => <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{show(o)}</button>)}
    </div>
  )
}

export const Badge = ({ type }) => type && <b className="badge" aria-label={`type ${type}`}>{type}</b>
