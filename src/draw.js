export const SIZE = 3 // số đội mỗi bảng

export const emptyDraw = (teams) => ({ A: [], B: [], pool: [...teams] })

// Chuyển một đội sang 'A', 'B' hoặc 'pool'. Bảng đầy hoặc đội lạ: giữ nguyên.
export function move(state, team, to) {
  const known = [...state.A, ...state.B, ...state.pool].includes(team)
  if (!known || state[to].includes(team) || (to !== 'pool' && state[to].length >= SIZE)) return state
  const next = { A: [], B: [], pool: [] }
  for (const key of ['A', 'B', 'pool']) next[key] = state[key].filter((t) => t !== team)
  next[to].push(team)
  return next
}

export function drawNext(state, random = Math.random) {
  if (!state.pool.length) return state
  const to = state.A.length <= state.B.length && state.A.length < SIZE ? 'A' : 'B'
  return move(state, state.pool[Math.floor(random() * state.pool.length)], to)
}

// Bốc theo hạt giống: hết cặp này tới cặp kia, hai đội cùng cặp luôn khác bảng.
export const nextPot = (state, pots) => pots.map((pot) => pot.filter((t) => state.pool.includes(t))).find((left) => left.length) ?? []

export const fitsPots = (state, pots) => pots.every((pot) => ['A', 'B'].every((g) => pot.filter((t) => state[g].includes(t)).length < 2))

export function drawSeeded(state, pots, random = Math.random) {
  const left = nextPot(state, pots)
  if (!left.length) return state
  const team = left[Math.floor(random() * left.length)]
  const mate = pots.find((pot) => pot.includes(team)).find((t) => t !== team)
  const to = state.A.includes(mate) ? 'B' : state.B.includes(mate) || random() < 0.5 ? 'A' : 'B'
  return move(state, team, to)
}

export function restore(saved, teams) {
  try {
    const s = JSON.parse(saved)
    const all = [...s.A, ...s.B, ...s.pool]
    const same = all.length === teams.length && teams.every((t) => all.includes(t))
    if (same && s.A.length <= SIZE && s.B.length <= SIZE) return s
  } catch {
    // chưa lưu gì hoặc lưu hỏng
  }
  return emptyDraw(teams)
}

// Vòng tròn 1 lượt, xen kẽ bảng A và B.
export function schedule(groups) {
  return [[0, 1], [1, 2], [2, 0]].flatMap(([h, a]) =>
    Object.entries(groups).map(([group, teams]) => ({ group, home: teams[h], away: teams[a] })),
  )
}

// slots: lịch đang có; trận thứ n giữ nguyên giờ và sân, chỉ đổi đội.
export function toData({ A, B }, slots = []) {
  const q = (v) => JSON.stringify(v)
  const lines = schedule({ A, B }).map(
    (m, i) => `  { group: ${q(m.group)}, home: ${q(m.home)}, away: ${q(m.away)}, time: ${q(slots[i]?.time ?? '')}, venue: ${q(slots[i]?.venue ?? '')}, score: null, cards: [], goals: [] },`,
  )
  return `export const groups = {\n  A: ${q(A)},\n  B: ${q(B)},\n}\n\nexport const groupMatches = [\n${lines.join('\n')}\n]\n`
}
