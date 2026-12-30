import { bracket } from './standings.js'

export const allMatches = (groups, groupMatches, knockout) =>
  [
    ...groupMatches.map((m) => ({ ...m, label: `Bảng ${m.group}` })),
    ...bracket(groups, groupMatches, knockout).map((m) => ({ ...m, label: m.name })),
  ].map((m, i) => ({ ...m, id: i + 1 }))

export const nextMatch = (matches) =>
  matches.filter((m) => !m.score).sort((a, b) => (a.time || '9').localeCompare(b.time || '9'))[0]

export const kickoff = (time) => new Date(`${time}+07:00`)

const fmt = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })
export const when = (time) => {
  if (!time) return 'Ngày giờ đang cập nhật'
  const p = Object.fromEntries(fmt.formatToParts(kickoff(time)).map((x) => [x.type, x.value]))
  return `${p.weekday}, ${p.day}/${p.month}, ${p.hour}:${p.minute}`
}

// [ngày, giờ, phút, giây]
export function countdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
}

// 0: đội nhà thắng, 1: đội khách thắng, null: hòa hoặc chưa đá.
export function winner({ score, pens }) {
  const [h, a] = score && score[0] === score[1] ? (pens ?? score) : (score ?? [0, 0])
  return h === a ? null : h > a ? 0 : 1
}

export const form = (team, matches) =>
  matches
    .filter((m) => m.score && (m.home === team || m.away === team))
    .map((m) => (winner(m) === null ? 'H' : [m.home, m.away][winner(m)] === team ? 'T' : 'B'))

export function scorers(matches) {
  const rows = new Map()
  for (const { team, player, own } of matches.flatMap((m) => m.goals ?? [])) {
    if (own) continue
    const key = `${team}|${player}`
    const row = rows.get(key) ?? { player, team, goals: 0 }
    row.goals++
    rows.set(key, row)
  }
  return [...rows.values()].sort((a, b) => b.goals - a.goals || a.player.localeCompare(b.player, 'vi'))
}
