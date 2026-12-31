// Bảng điều khiển trận. Đồng hồ tính từ mốc giờ thật nên khóa máy hay tải lại trang vẫn chạy đúng.
export const HALF = 15 * 60000
export const BREAK = 5 * 60000
export const SHORT = 2 * 60000 // đá thiếu người sau thẻ đỏ
export const TIMEOUT = 60000

const PHASES = ['cho', 'h1', 'nghi', 'h2', 'pens', 'xong']

// ran: số ms đã đá ở mỗi hiệp. since: mốc bắt đầu của đoạn đang chạy (hoặc của giờ nghỉ), null là đang dừng.
// events: { type: goal | yellow | red | foul | timeout, side: 0 nhà, 1 khách, player, own, half, minute, at, time }. side của bàn thắng là đội được tính bàn.
export const newGame = () => ({ phase: 'cho', since: null, ran: [0, 0], events: [], pens: null })

export const halfOf = (g) => (['cho', 'h1', 'nghi'].includes(g.phase) ? 0 : 1)
const playing = (g) => g.phase === 'h1' || g.phase === 'h2'
const running = (g, now) => (playing(g) && g.since !== null ? now - g.since : 0)
export const halfMs = (g, now) => g.ran[halfOf(g)] + running(g, now)
const played = (g, now) => g.ran[0] + g.ran[1] + running(g, now)

export const pause = (g, now) => ({ ...g, since: null, ran: g.ran.map((ms, i) => (i === halfOf(g) ? ms + running(g, now) : ms)) })
export const go = (g, phase, now) => ({ ...pause(g, now), phase, since: ['h1', 'nghi', 'h2'].includes(phase) ? now : null })
export const shift = (g, ms, now) => {
  const next = pause(g, now)
  next.ran[halfOf(g)] = Math.max(0, next.ran[halfOf(g)] + ms)
  return { ...next, since: g.since === null ? null : now }
}

// Bù giờ vẫn ghi phút 15 hoặc 30.
export const stamp = (g, now) => ({
  half: halfOf(g),
  minute: halfOf(g) * 15 + Math.min(15, Math.floor(halfMs(g, now) / 60000) + 1),
  at: played(g, now),
  time: now,
})

const count = (g, type, side, half) => g.events.filter((e) => e.type === type && e.side === side && (half === undefined || e.half === half)).length
export const score = (g) => [0, 1].map((side) => count(g, 'goal', side))
export const fouls = (g, side) => count(g, 'foul', side, halfOf(g))
export const usedTimeout = (g, side) => count(g, 'timeout', side, halfOf(g)) > 0

// Các lần bị đuổi: thẻ đỏ, hoặc thẻ vàng thứ hai trong trận.
export function sendOffs(g, side) {
  const yellow = {}
  return g.events.filter((e) => e.side === side && (e.type === 'red' || (e.type === 'yellow' && e.player && (yellow[e.player] = (yellow[e.player] ?? 0) + 1) === 2)))
}

// Thời gian còn phải đá thiếu người. Mỗi bàn thua trả lại một người.
export function shortFor(g, side, now) {
  let ends = sendOffs(g, side).map((e) => e.at + SHORT).sort((a, b) => a - b)
  for (const goal of g.events.filter((e) => e.type === 'goal' && e.side !== side)) {
    const i = ends.findIndex((end) => goal.at >= end - SHORT && goal.at < end)
    if (i >= 0) ends = ends.filter((_, j) => j !== i)
  }
  return ends.map((end) => end - played(g, now)).filter((ms) => ms > 0)
}

// pens: { first: đội sút trước, kicks: [vào hay không, lần lượt hai đội] }. Dừng ngay khi đội kia không đuổi kịp.
export function shootout({ first, kicks }) {
  const goals = [0, 0]
  const taken = [0, 0]
  kicks.forEach((hit, i) => { const side = (first + i) % 2; taken[side]++; goals[side] += hit ? 1 : 0 })
  const rounds = Math.max(5, ...taken)
  const lead = [0, 1].findIndex((s) => goals[s] > goals[1 - s] + rounds - taken[1 - s])
  return { goals, taken, next: (first + kicks.length) % 2, winner: lead < 0 ? null : lead }
}

const literal = (v) => {
  if (Array.isArray(v)) return `[${v.map(literal).join(', ')}]`
  if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${literal(x)}`).join(', ')} }`
  return typeof v === 'string' && !/['\\\n]/.test(v) ? `'${v}'` : JSON.stringify(v)
}

// Một dòng thay thẳng vào data.js. raw: trận trong data.js; sides: tên thật của hai đội.
export function toLine(raw, sides, g) {
  const sorted = [...g.events].sort((a, b) => a.at - b.at)
  const goals = sorted.filter((e) => e.type === 'goal')
  const base = ({ side, player, minute }) => ({ team: sides[side], player, minute })
  return `  ${literal({
    ...raw,
    score: score(g),
    ...('pens' in raw && { pens: g.pens?.kicks.length ? shootout(g.pens).goals : null }),
    cards: sorted.filter((e) => e.type === 'yellow' || e.type === 'red').map((e) => ({ ...base(e), ...(e.type === 'red' && { red: true }) })),
    // npm test đòi goals khớp tỷ số, nên còn bàn chưa rõ người ghi thì để trống cả danh sách.
    goals: goals.some((e) => !e.player) ? [] : goals.map((e) => ({ ...base(e), ...(e.own && { own: true }) })),
  })},`
}

export function restoreGames(saved) {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(saved) ?? {}).filter(([, g]) =>
      PHASES.includes(g?.phase) && Array.isArray(g.events) && g.ran?.length === 2 && g.ran.every(Number.isFinite) &&
      (g.pens === null || Array.isArray(g.pens?.kicks))))
  } catch {
    return {}
  }
}
