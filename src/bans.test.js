import test from 'node:test'
import assert from 'node:assert/strict'
import { discipline, record } from './bans.js'

const card = (player, red, team = 'X') => ({ team, player, minute: 5, ...(red && { red: true }) })
const game = (id, cards, more = {}) => ({ id, group: 'A', home: 'X', away: 'Y', time: '', score: cards ? [0, 0] : null, cards: cards ?? [], goals: [], ...more })
const run = (...matches) => discipline(matches, ['X', 'Y'])
const short = ({ bans }) => bans.map((b) => [b.player, b.reason, b.next?.id, b.active])

test('thẻ đỏ và 2 vàng trong một trận: nghỉ trận kế, đá xong trận đó thì hết án', () => {
  assert.deepEqual(short(run(game(1, [card('Nam', true), card('An'), card('An')]), game(2))), [
    ['Nam', 'thẻ đỏ', 2, true], ['An', '2 thẻ vàng trong một trận', 2, true],
  ])
  assert.equal(run(game(1, [card('Nam', true)]), game(2, [])).bans[0].active, false)
})

test('vàng tích lũy qua hai trận, đếm lại sau khi bị treo', () => {
  assert.deepEqual(run(game(1, [card('Nam')]), game(2)), { bans: [], yellow: { 'X|Nam': 1 } })
  const r = run(game(1, [card('Nam')]), game(2, [card('Nam')]), game(3))
  assert.deepEqual([short(r), r.yellow], [[['Nam', '2 thẻ vàng tích lũy', 3, true]], {}])
})

test('hết vòng bảng thì xóa thẻ vàng nhưng giữ án treo giò', () => {
  const semi = (cards) => game(7, cards, { group: undefined })
  assert.deepEqual(run(game(1, [card('Nam')]), semi()), { bans: [], yellow: {} })
  assert.deepEqual(short(run(game(1, [card('Nam')]), semi([card('Nam')]))), [])
  assert.deepEqual(short(run(game(1, [card('Nam', true)]), semi())), [['Nam', 'thẻ đỏ', 7, true]])
})

test('chưa biết trận kế thì còn chờ, đội đã bị loại thì thôi', () => {
  const other = (score) => game(3, null, { home: 'Y', away: 'Z', score })
  assert.deepEqual(short(run(game(1, [card('Nam', true)]), other(null))), [['Nam', 'thẻ đỏ', undefined, true]])
  assert.equal(run(game(1, [card('Nam', true)]), other([1, 0])).bans[0].active, false)
})

test('trận xếp theo giờ đá, không theo số thứ tự; trùng tên khác đội không lẫn', () => {
  const r = run(game(2, [card('Nam', true)], { time: '2027-01-01T19:00' }), game(1, null, { time: '2027-01-05T19:00' }))
  assert.deepEqual(short(r), [['Nam', 'thẻ đỏ', 1, true]])
  const goals = [{ team: 'X', player: 'Nam', minute: 9 }, { team: 'X', player: 'Nam', minute: 4 }, { team: 'Y', player: 'Nam', minute: 7 }, { team: 'Y', player: 'Nam', minute: 8, own: true }]
  const [row] = record([game(1, [card('Nam'), card('Nam', true, 'Y')], { goals })], 'X', 'Nam')
  assert.deepEqual([row.goals, row.own, row.yellow, row.red], [[4, 9], [8], [5], []])
})
