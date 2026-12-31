export const TYPES = { A: 3, B: 2, C: 1 }
export const MIN = 7 // số cầu thủ tối thiểu và tối đa mỗi đội, theo Điều 2
export const MAX = 10
export const BUDGET = 100

export const keyOf = (team, player) => `${team}|${player.number}|${player.name}`

// ties: thứ tự bốc sẵn một lần, dùng khi hai đội bằng điểm.
export const emptyMarket = (teams, random = Math.random) => ({
  types: {},
  free: [],
  ties: teams.map((t) => [random(), t]).sort((a, b) => a[0] - b[0]).map(([, t]) => t),
})

export function restoreMarket(saved, teams) {
  try {
    const s = JSON.parse(saved)
    const ok = s.types && typeof s.types === 'object' && s.free.every((p) => typeof p.name === 'string') &&
      s.ties.length === teams.length && teams.every((t) => s.ties.includes(t))
    if (ok) return s
  } catch {
    // chưa lưu gì hoặc lưu hỏng
  }
  return emptyMarket(teams)
}

// Chia tạm khi chưa ai chấm: mỗi đội 2 A, 4 B, còn lại C, chọn người ngẫu nhiên nên sáu đội ngang điểm.
export const randomTypes = (squads, random = Math.random) =>
  Object.fromEntries(Object.entries(squads).flatMap(([team, { players }]) =>
    players
      .map((p) => [random(), keyOf(team, p)])
      .sort((a, b) => a[0] - b[0])
      .map(([, key], i) => [key, i < 2 ? 'A' : i < 6 ? 'B' : 'C'])))

// Tổng 7 cầu thủ cao điểm nhất. Còn người chưa xếp type thì chưa tính được.
export function teamPoints(team, players, types) {
  const list = players.map((p) => TYPES[types[keyOf(team, p)]])
  if (list.length < MIN || list.includes(undefined)) return null
  return list.sort((a, b) => b - a).slice(0, MIN).reduce((a, b) => a + b, 0)
}

// Các đội từ mạnh tới yếu, hoặc null khi còn đội chưa xếp xong.
export function ranking(squads, { types, ties }) {
  const rows = ties.map((team) => ({ team, points: teamPoints(team, squads[team].players, types) }))
  return rows.some((r) => r.points === null) ? null : rows.sort((a, b) => b.points - a.points)
}

export const pairs = (rows) => [0, 2, 4].map((i) => rows.slice(i, i + 2).map((r) => r.team))

// Mỗi dòng một người: "Nam" hoặc "Nam, A". Trùng tên thì bỏ qua.
export function addFree(free, text) {
  const next = [...free]
  for (const line of text.split('\n')) {
    const [, name, type = ''] = line.trim().match(/^(.*?)(?:\s*,\s*([abc]))?$/i)
    if (name && !next.some((p) => p.name.toLowerCase() === name.toLowerCase())) next.push({ name, type: type.toUpperCase(), team: '', price: 0 })
  }
  return next
}

// Suất tăng cường: đội yếu nhất chọn trước, rồi tới đội yếu nhì. Người chọn kiểu này có price = 0.
export const boostTurn = (rows, free) =>
  rows.slice(-2).reverse().map((r) => r.team).find((team) => !free.some((p) => p.team === team && !p.price))

// Phải chừa lại 1 điểm cho mỗi chỗ còn thiếu để đủ 7 người.
export function wallet(team, free) {
  const bought = free.filter((p) => p.team === team && p.price)
  const left = BUDGET - bought.reduce((sum, p) => sum + p.price, 0)
  const max = bought.length >= MAX ? 0 : left - Math.max(0, MIN - bought.length - 1)
  return { bought, left, max }
}

export function assign(free, name, team, price = 0) {
  return free.map((p) => (p.name === name ? { ...p, team, price } : p))
}

// Trả về lý do không chốt được, hoặc '' nếu hợp lệ.
export function bidError(free, name, team, price) {
  if (!free.some((p) => p.name === name && !p.team)) return 'Chọn một cầu thủ chưa có đội.'
  if (!team) return 'Chọn đội trả giá cao nhất.'
  if (!Number.isInteger(price) || price < 1) return 'Giá là số nguyên từ 1 điểm.'
  const { max, bought } = wallet(team, free)
  if (bought.length >= MAX) return `${team} đã đủ ${MAX} người.`
  return price > max ? `${team} chỉ được trả tối đa ${max} điểm.` : ''
}

export function toText(squads, { types, free }) {
  const label = (p, type) => (type ? `${p.name} (${type})` : p.name)
  const teams = Object.entries(squads).map(([team, { players }]) => {
    const got = free.filter((p) => p.team === team).map((p) => `${label(p, p.type)}${p.price ? ` ${p.price} điểm` : ' tăng cường'}`)
    return `${team}: ${players.map((p) => label(p, types[keyOf(team, p)])).join(', ')}${got.length ? `\n  Thêm: ${got.join(', ')}` : ''}`
  })
  const rest = free.filter((p) => !p.team).map((p) => label(p, p.type))
  return [...teams, ...(rest.length ? [`Chưa có đội: ${rest.join(', ')}`] : [])].join('\n')
}
