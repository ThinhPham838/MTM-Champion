import test from 'node:test'
import assert from 'node:assert/strict'
import { allMatches, nextMatch, scorers, form, winner, kickoff, countdown } from './matches.js'
import { groups, groupMatches, knockout, squads } from './data.js'

const all = allMatches(groups, groupMatches, knockout)

test('gộp đủ 10 trận, đánh số 1 đến 10', () => {
  assert.deepEqual(all.map((m) => m.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  assert.equal(all[9].label, 'Chung kết')
})

test('trận sắp tới: chưa có tỷ số, sớm nhất; chưa có giờ xếp sau', () => {
  const m = [
    { id: 1, score: [1, 0], time: '2027-01-01T19:00' },
    { id: 2, score: null, time: '' },
    { id: 3, score: null, time: '2027-01-09T19:00' },
    { id: 4, score: null, time: '2027-01-07T19:00' },
  ]
  assert.equal(nextMatch(m).id, 4)
  assert.equal(nextMatch(m.slice(0, 2)).id, 2)
  assert.equal(nextMatch(m.slice(0, 1)), undefined)
})

test('giờ đá là giờ Việt Nam, người xem ở đâu cũng đếm ngược đúng', () => {
  assert.equal(kickoff('2027-01-12T19:30').toISOString(), '2027-01-12T12:30:00.000Z')
  assert.deepEqual(countdown(((2 * 24 + 4) * 60 + 5) * 60000 + 9000), [2, 4, 5, 9])
  assert.deepEqual(countdown(-5), [0, 0, 0, 0])
})

test('vua phá lưới: cộng theo người và đội, bỏ phản lưới', () => {
  const g = (team, player, own) => ({ team, player, own })
  const list = scorers([{ goals: [g('X', 'Nam'), g('Y', 'Nam'), g('X', 'An')] }, { goals: [g('X', 'An'), g('X', 'Bo', true)] }, {}])
  assert.deepEqual(list.map((s) => [s.player, s.team, s.goals]), [['An', 'X', 2], ['Nam', 'X', 1], ['Nam', 'Y', 1]])
})

test('đội thắng và phong độ tính cả luân lưu', () => {
  const m = [
    { home: 'X', away: 'Y', score: [1, 1], pens: [3, 4] },
    { home: 'Y', away: 'X', score: [0, 2] },
    { home: 'X', away: 'Z', score: [2, 2] },
    { home: 'X', away: 'Z', score: null },
  ]
  assert.deepEqual(m.map(winner), [1, 1, null, null])
  assert.deepEqual(form('X', m), ['B', 'T', 'H'])
})

test('data.js: tên đội, cầu thủ, bàn thắng và giờ đá khớp nhau', () => {
  const teams = Object.values(groups).flat()
  assert.deepEqual(Object.keys(squads).sort(), [...teams].sort(), 'squads phải đủ 6 đội')
  for (const [team, { players }] of Object.entries(squads)) {
    assert.equal(new Set(players.map((p) => p.number)).size, players.length, `${team}: trùng số áo`)
    assert.ok(players.length <= 10, `${team}: tối đa 10 cầu thủ`)
  }
  for (const m of all) {
    const at = `${m.home} - ${m.away}`
    if (m.time) assert.ok(!Number.isNaN(+kickoff(m.time)), `${at}: sai giờ đá`)
    if (!m.goals.length) continue
    const count = [m.home, m.away].map((t) => m.goals.filter((g) => g.team === t).length)
    assert.deepEqual(count, m.score, `${at}: số bàn trong goals khác tỷ số`)
    for (const g of m.goals) {
      const roster = squads[g.own ? (g.team === m.home ? m.away : m.home) : g.team].players
      if (roster.length) assert.ok(roster.some((p) => p.name === g.player), `${at}: không có cầu thủ ${g.player}`)
    }
  }
})
