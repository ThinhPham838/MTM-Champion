import test from 'node:test'
import assert from 'node:assert/strict'
import { fouls, go, halfMs, newGame, pause, restoreGames, score, shift, shootout, shortFor, stamp, toLine, usedTimeout } from './live.js'

const MIN = 60000
const add = (g, now, type, side, more = {}) => ({ ...g, events: [...g.events, { type, side, ...more, ...stamp(g, now) }] })

test('đồng hồ: dừng thì đứng, hiệp 2 chạy lại từ 0, bù giờ vẫn ghi phút 15 và 30', () => {
  let g = go(newGame(), 'h1', 0)
  assert.equal(stamp(g, 0).minute, 1)
  g = pause(g, 4 * MIN)
  assert.equal(halfMs(g, 9 * MIN), 4 * MIN)
  g = { ...g, since: 10 * MIN }
  assert.equal(stamp(g, 11 * MIN).minute, 6)
  assert.equal(stamp(g, 25 * MIN).minute, 15)
  g = go(g, 'nghi', 22 * MIN)
  assert.equal(halfMs(g, 25 * MIN), 16 * MIN)
  g = go(g, 'h2', 27 * MIN)
  assert.equal(halfMs(g, 28 * MIN), MIN)
  assert.equal(stamp(g, 28 * MIN).minute, 17)
  assert.equal(stamp(g, 60 * MIN).minute, 30)
})

test('chỉnh đồng hồ không xuống dưới 0 và không sửa trận cũ', () => {
  const g = go(newGame(), 'h1', 0)
  assert.equal(halfMs(shift(g, MIN, 2 * MIN), 2 * MIN), 3 * MIN)
  assert.equal(halfMs(shift(g, -9 * MIN, 2 * MIN), 2 * MIN), 0)
  assert.deepEqual(g.ran, [0, 0])
})

test('tỷ số, lỗi và hội ý; lỗi và hội ý tính lại ở hiệp 2', () => {
  let g = go(newGame(), 'h1', 0)
  g = add(add(add(g, 1, 'goal', 1), 2, 'foul', 0), 3, 'timeout', 0)
  assert.deepEqual([score(g), fouls(g, 0), usedTimeout(g, 0)], [[0, 1], 1, true])
  g = go(g, 'h2', 4)
  assert.deepEqual([score(g), fouls(g, 0), usedTimeout(g, 0)], [[0, 1], 0, false])
})

test('đá thiếu người 2 phút, hai thẻ vàng cũng bị đuổi, thua bàn thì đủ người sớm', () => {
  let g = go(newGame(), 'h1', 0)
  g = add(g, 0, 'yellow', 0, { player: 'Nam' })
  assert.deepEqual(shortFor(g, 0, 1), [])
  g = add(g, MIN, 'yellow', 0, { player: 'Nam' })
  assert.deepEqual(shortFor(g, 0, 2 * MIN), [MIN])
  assert.deepEqual(shortFor(g, 0, 3 * MIN), [])
  g = add(g, 1.5 * MIN, 'red', 0, { player: 'An' })
  assert.equal(shortFor(add(g, 2 * MIN, 'goal', 0), 0, 2 * MIN).length, 2)
  assert.deepEqual(shortFor(add(g, 2 * MIN, 'goal', 1), 0, 2 * MIN), [1.5 * MIN])
})

test('luân lưu: thắng sớm, hết 5 lượt hòa thì sút từng lượt', () => {
  const run = (text, first = 0) => shootout({ first, kicks: [...text].map((c) => c === 'x') })
  assert.equal(run('x-x-x').winner, null)
  assert.equal(run('x-x-x-').winner, 0)
  assert.equal(run('x-x-x-', 1).winner, 1)
  assert.equal(run('xxxxxxxxxx').winner, null)
  assert.equal(run('xxxxxxxxxxx').winner, null)
  assert.deepEqual([run('xxxxxxxxxxx-').winner, run('xxxxxxxxxxx-').goals], [0, [6, 5]])
  assert.equal(run('xxxxxxxxxx-x').winner, 1)
  assert.equal(run('xxx').next, 1)
})

test('dòng chép ra là một trận đúng kiểu data.js', () => {
  const raw = { id: 'BK1', home: 'Nhất A', away: 'Nhì B', score: null, pens: null, cards: [], goals: [] }
  let g = go(newGame(), 'h1', 0)
  g = add(add(add(g, 1, 'goal', 0, { player: "D'Nam" }), 2, 'goal', 1, { player: 'Bo', own: true }), 3, 'red', 1, { player: 'An' })
  g = { ...add(g, 4, 'foul', 0), pens: { first: 0, kicks: [true, false] } }
  const [line] = new Function(`return [${toLine(raw, ['X', 'Y'], g)}]`)()
  assert.deepEqual(line, { ...raw, score: [1, 1], pens: [1, 0], cards: [{ team: 'Y', player: 'An', minute: 1, red: true }], goals: [{ team: 'X', player: "D'Nam", minute: 1 }, { team: 'Y', player: 'Bo', minute: 1, own: true }] })
  assert.match(toLine(raw, ['X', 'Y'], add(g, 5, 'goal', 0, { player: '' })), /score: \[2, 1\].*goals: \[\]/)
  assert.equal('pens' in new Function(`return [${toLine({ group: 'A' }, ['X', 'Y'], g)}]`)()[0], false)
})

test('lưu hỏng thì bỏ, trận tốt vẫn giữ', () => {
  const g = go(newGame(), 'h1', 5)
  assert.deepEqual(restoreGames(JSON.stringify({ 1: g, 2: { phase: 'la' }, 3: null })), { 1: g })
  for (const bad of [null, 'x', '5']) assert.deepEqual(restoreGames(bad), {})
})
