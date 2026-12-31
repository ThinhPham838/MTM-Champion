import test from 'node:test'
import assert from 'node:assert/strict'
import { drawSeeded, emptyDraw, fitsPots, move, drawNext, restore, schedule, toData } from './draw.js'
import { groups, groupMatches } from './data.js'

const teams = ['1', '2', '3', '4', '5', '6']

test('mỗi bảng tối đa 3 đội, đội không bị nhân đôi', () => {
  let s = emptyDraw(teams)
  for (const t of ['1', '2', '3', '4']) s = move(s, t, 'A')
  assert.deepEqual(s.A, ['1', '2', '3'])
  s = move(s, '1', 'B')
  assert.deepEqual([s.A, s.B, s.pool], [['2', '3'], ['1'], ['4', '5', '6']])
  assert.equal(move(s, '9', 'A'), s)
})

test('bốc lần lượt A, B cho đến đủ 3 đội mỗi bảng', () => {
  let s = emptyDraw(teams)
  for (let i = 0; i < 6; i++) s = drawNext(s, () => 0)
  assert.deepEqual([s.A, s.B, s.pool], [['1', '3', '5'], ['2', '4', '6'], []])
  assert.equal(drawNext(s), s)
})

test('bốc theo hạt giống: cùng cặp luôn khác bảng, đủ 3 đội mỗi bảng', () => {
  const pots = [['1', '2'], ['3', '4'], ['5', '6']]
  for (let n = 0; n < 200; n++) {
    let s = emptyDraw(teams)
    for (let i = 0; i < 6; i++) s = drawSeeded(s, pots)
    assert.deepEqual([s.A.length, s.B.length, fitsPots(s, pots)], [3, 3, true])
    assert.equal(drawSeeded(s, pots), s)
  }
  assert.equal(fitsPots({ A: ['1', '2'], B: [], pool: ['3', '4', '5', '6'] }, pots), false)
})

test('dữ liệu lưu trong máy bị hỏng thì bốc lại từ đầu', () => {
  const good = move(emptyDraw(teams), '1', 'A')
  assert.deepEqual(restore(JSON.stringify(good), teams), good)
  for (const bad of [null, 'x', '{}', '{"A":["1"],"B":["1"],"pool":[]}']) assert.deepEqual(restore(bad, teams), emptyDraw(teams))
})

test('lịch vòng bảng đúng thứ tự đang dùng trong data.js', () => {
  assert.deepEqual(schedule(groups), groupMatches.map(({ group, home, away }) => ({ group, home, away })))
})

test('đoạn chép ra chạy được như data.js', () => {
  const code = toData({ A: ['1', '3', '5'], B: ['2', '4', "a'6"] }, [{ time: '2027-01-12T19:30', venue: 'Sân 1' }]).replaceAll('export const', 'const')
  const out = new Function(`${code}; return { groups, groupMatches }`)()
  assert.equal(out.groupMatches.length, 6)
  assert.deepEqual([out.groupMatches[0].time, out.groupMatches[0].venue, out.groupMatches[1].time], ['2027-01-12T19:30', 'Sân 1', ''])
  assert.equal(out.groups.B[2], "a'6")
})
