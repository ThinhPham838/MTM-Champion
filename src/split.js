import { TYPES } from './market.js'

export const LIMIT = 60 // sáu đội, mỗi đội 10 người
export const pointsOf = (p) => TYPES[p.type] ?? TYPES.B // chưa xếp type thì tính như B

// result: mỗi đội một mảng tên. Trả về các ràng buộc { a, b, same } chưa đạt.
export function broken(result, rules) {
  const at = (name) => result.findIndex((team) => team.includes(name))
  return rules.filter((r) => (at(r.a) === at(r.b)) !== r.same)
}

// people: { name, type, team }, team là đội bị khóa sẵn hoặc ''. Chia đều quân số, rồi cân tổng điểm và số người mỗi type.
// Trả về null khi một đội bị khóa nhiều người hơn số chỗ.
export function split(people, names, rules, random = Math.random) {
  const lock = people.map((p) => names.indexOf(p.team))
  const locked = names.map((_, t) => lock.filter((l) => l === t).length)
  const rule = rules.map((r) => [people.findIndex((p) => p.name === r.a), people.findIndex((p) => p.name === r.b), r.same])
  const shuffle = (list) => list.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x)

  const rate = (side) => {
    const points = names.map(() => 0)
    const types = names.map(() => ({ A: 0, B: 0, C: 0 }))
    people.forEach((p, i) => { points[side[i]] += pointsOf(p); types[side[i]][p.type || 'B']++ })
    const wrong = rule.filter(([a, b, same]) => (side[a] === side[b]) !== same).length
    const even = types.flatMap(Object.values).reduce((sum, n) => sum + n * n, 0)
    return {
      cost: wrong * 1e6 + points.reduce((sum, n) => sum + n * n, 0) * 10 + even,
      good: !wrong && [points, ...['A', 'B', 'C'].map((k) => types.map((c) => c[k]))].every((list) => Math.max(...list) - Math.min(...list) <= 1),
    }
  }

  let best
  for (let round = 0; round < 20 && !best?.good; round++) {
    const extra = shuffle(names.map((_, t) => t)).sort((a, b) => locked[b] - locked[a]).slice(0, people.length % names.length)
    const room = names.map((_, t) => Math.floor(people.length / names.length) + (extra.includes(t) ? 1 : 0) - locked[t])
    if (room.some((n) => n < 0)) return null
    // Rải từng type, mỗi người vào đội còn chỗ đang có ít người type đó nhất.
    const side = [...lock]
    const same = (t, type) => side.filter((s, i) => s === t && pointsOf(people[i]) === type).length
    for (const i of shuffle(people.map((_, i) => i)).sort((a, b) => pointsOf(people[b]) - pointsOf(people[a]))) {
      if (lock[i] >= 0) continue
      const type = pointsOf(people[i])
      const open = shuffle(names.map((_, t) => t).filter((t) => room[t] > 0))
      side[i] = open.sort((a, b) => same(a, type) - same(b, type))[0]
      room[side[i]]--
    }
    let now = rate(side)
    for (let better = true; better;) {
      better = false
      for (let i = 0; i < side.length; i++) for (let j = 0; j < i; j++) {
        if (lock[i] >= 0 || lock[j] >= 0 || side[i] === side[j]) continue
        ;[side[i], side[j]] = [side[j], side[i]]
        const next = rate(side)
        if (next.cost < now.cost) { now = next; better = true } else [side[i], side[j]] = [side[j], side[i]]
      }
    }
    if (!best || now.cost < best.cost) best = { ...now, side }
  }
  // Người điểm thấp đứng trước, để lúc công bố người mạnh ra sau cùng.
  return names.map((_, t) => people.filter((_, i) => best.side[i] === t).sort((a, b) => pointsOf(a) - pointsOf(b)).map((p) => p.name))
}

// Đổi chỗ hai người, hoặc chuyển một người sang đội to khi không có người thứ hai.
export const swap = (result, a, b) => result.map((team) => team.map((n) => (n === a ? b : n === b ? a : n)))
export const move = (result, name, to) => result.map((team, t) => (t === to ? [...team.filter((n) => n !== name), name] : team.filter((n) => n !== name)))

export function restoreSplit(saved) {
  try {
    const s = JSON.parse(saved)
    const known = new Set(s.people.map((p) => p.name))
    const ok = s.people.every((p) => typeof p.name === 'string' && typeof p.team === 'string') && s.count >= 2 && s.count <= 6 &&
      s.rules.every((r) => known.has(r.a) && known.has(r.b)) &&
      (s.result === null || (s.result.length === (s.cup ? 6 : s.count) && s.result.flat().every((n) => known.has(n))))
    if (ok) return s
  } catch {
    // chưa lưu gì hoặc lưu hỏng
  }
  return { people: [], cup: true, count: 2, rules: [], result: null }
}
