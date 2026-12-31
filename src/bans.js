// Treo giò theo Điều 5: 2 thẻ vàng tích lũy qua các trận, 2 thẻ vàng trong 1 trận, hoặc thẻ đỏ thì nghỉ 1 trận kế tiếp.
// Thẻ vàng xóa sau vòng bảng; án treo giò đã nhận thì vẫn giữ sang bán kết.
// shortcut: lỗi bị loại khỏi giải (đánh nhau) không có trong data.js, BTC tự báo.
const inOrder = (matches) =>
  [...matches].sort((a, b) => !a.group - !b.group || (a.time || '9').localeCompare(b.time || '9') || a.id - b.id)

// bans: { team, player, reason, from, next, active }. next: trận phải nghỉ, chưa biết thì undefined.
// yellow: số thẻ vàng đang tính, khóa là "đội|tên".
export function discipline(matches, teams) {
  const bans = []
  const yellow = {}
  for (const team of teams) {
    const own = inOrder(matches.filter((m) => m.home === team || m.away === team))
    const inGroup = own.some((m) => m.group && !m.score)
    let count = {}
    own.forEach((match, i) => {
      if (!match.group && own[i - 1]?.group) count = {}
      if (!match.score) return
      const cards = match.cards.filter((c) => c.team === team)
      for (const player of new Set(cards.map((c) => c.player))) {
        const mine = cards.filter((c) => c.player === player)
        const yellows = mine.filter((c) => !c.red).length
        let reason = mine.some((c) => c.red) ? 'thẻ đỏ' : yellows > 1 ? '2 thẻ vàng trong một trận' : ''
        if (yellows === 1) count[player] = (count[player] ?? 0) + 1
        if (count[player] === 2) {
          count[player] = 0
          reason ||= '2 thẻ vàng tích lũy'
        }
        if (!reason) continue
        const next = own[i + 1]
        // Hết vòng bảng mà không còn trận nào là đội đã dừng bước.
        const waiting = matches.some((m) => m.group === match.group && m.group && !m.score)
        bans.push({ team, player, reason, from: match, next, active: next ? !next.score : waiting })
      }
    })
    const knockout = own.some((m) => !m.group && m.score)
    if (inGroup || knockout) for (const [player, n] of Object.entries(count)) if (n) yellow[`${team}|${player}`] = n
  }
  return { bans, yellow }
}

// Từng trận của một cầu thủ: phút ghi bàn, phản lưới, thẻ.
export const record = (matches, team, player) =>
  inOrder(matches.filter((m) => m.home === team || m.away === team)).map((match) => {
    const minutes = (list) => list.filter((e) => e.player === player).map((e) => e.minute).sort((a, b) => a - b)
    const cards = match.cards.filter((c) => c.team === team)
    return {
      match,
      goals: minutes(match.goals.filter((g) => !g.own && g.team === team)),
      own: minutes(match.goals.filter((g) => g.own && g.team !== team)),
      yellow: minutes(cards.filter((c) => !c.red)),
      red: minutes(cards.filter((c) => c.red)),
    }
  })
