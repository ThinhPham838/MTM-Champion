// Mục 3 nội quy: thẻ vàng 1 điểm, thẻ đỏ 3 điểm.
const cardPoints = (cards, team) => cards.filter((c) => c.team === team).reduce((sum, c) => sum + (c.red ? 3 : 1), 0)

// Mục 3 nội quy: điểm, hiệu số, bàn thắng, ít điểm thẻ.
// shortcut: hòa cả bốn thì giữ thứ tự trong data.js; bốc thăm xong đổi thứ tự ở đó.
export function standings(teams, matches) {
  const rows = Object.fromEntries(
    teams.map((team) => [team, { team, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, cards: 0, points: 0 }]),
  )
  for (const { home, away, score, cards = [] } of matches) {
    if (!score || !rows[home] || !rows[away]) continue
    for (const [team, i] of [[home, 0], [away, 1]]) {
      const row = rows[team]
      const diff = score[i] - score[1 - i]
      row.played++
      row[diff > 0 ? 'won' : diff < 0 ? 'lost' : 'drawn']++
      row.points += diff > 0 ? 3 : diff < 0 ? 0 : 1
      row.gf += score[i]
      row.ga += score[1 - i]
      row.cards += cardPoints(cards, team)
    }
  }
  return Object.values(rows).sort(
    (a, b) => b.points - a.points || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.cards - b.cards,
  )
}

// Thay "Nhất A", "Thắng BK1"... bằng tên đội khi đã xác định được.
export function bracket(groups, groupMatches, knockout) {
  const names = {}
  for (const [g, teams] of Object.entries(groups)) {
    if (groupMatches.some((x) => x.group === g && !x.score)) continue
    const [first, second] = standings(teams, groupMatches.filter((x) => x.group === g))
    names[`Nhất ${g}`] = first.team
    names[`Nhì ${g}`] = second.team
  }
  return knockout.map((k) => {
    const match = { ...k, home: names[k.home] ?? k.home, away: names[k.away] ?? k.away }
    const [h, a] = k.score && k.score[0] === k.score[1] ? (k.pens ?? k.score) : (k.score ?? [0, 0])
    if (h !== a) {
      names[`Thắng ${k.id}`] = h > a ? match.home : match.away
      names[`Thua ${k.id}`] = h > a ? match.away : match.home
    }
    return match
  })
}
