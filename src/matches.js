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
const parts = (time) => Object.fromEntries(fmt.formatToParts(kickoff(time)).map((x) => [x.type, x.value]))
export const day = (time) => { const p = parts(time); return `${p.weekday}, ${p.day}/${p.month}` }
export const clock = (time) => { const p = parts(time); return `${p.hour}:${p.minute}` }
export const when = (time) => (time ? `${day(time)}, ${clock(time)}` : 'Ngày giờ đang cập nhật')

// [['Thứ Ba, 12/1', [trận, trận]], ...] từ sớm đến muộn; bỏ trận chưa có giờ.
export function byDay(matches) {
  const days = {}
  for (const m of matches.filter((m) => m.time).sort((a, b) => a.time.localeCompare(b.time))) (days[day(m.time)] ??= []).push(m)
  return Object.entries(days)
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

// Gộp bàn thắng hoặc thẻ của một đội theo cầu thủ: Nam 4′, 17′.
export function tally(events, team) {
  const rows = new Map()
  for (const { player, minute, own = false } of events.filter((e) => e.team === team).sort((a, b) => a.minute - b.minute)) {
    const key = `${player}|${own}`
    if (!rows.has(key)) rows.set(key, { player, own, minutes: [] })
    rows.get(key).minutes.push(minute)
  }
  return [...rows.values()]
}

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
