import test from 'node:test'
import assert from 'node:assert/strict'
import { addFree, assign, bidError, boostTurn, emptyMarket, keyOf, pairs, randomTypes, ranking, restoreMarket, teamPoints, toText, wallet } from './market.js'

const teams = ['1', '2', '3', '4', '5', '6']
const players = Array.from({ length: 8 }, (_, i) => ({ number: i + 1, name: `P${i + 1}` }))
const squads = Object.fromEntries(teams.map((t) => [t, { players }]))
// Đội n có n cầu thủ A, còn lại C.
const types = Object.fromEntries(teams.flatMap((t) => players.map((p, i) => [keyOf(t, p), i < +t ? 'A' : 'C'])))

test('điểm đội lấy 7 người cao nhất, thiếu type thì chưa tính', () => {
  assert.equal(teamPoints('1', players, types), 3 + 6)
  assert.equal(teamPoints('1', players, {}), null)
  assert.equal(teamPoints('1', players.slice(0, 6), types), null)
})

test('xếp mạnh tới yếu, chia 3 cặp, bằng điểm theo thứ tự đã bốc', () => {
  const rows = ranking(squads, { types, ties: teams })
  assert.deepEqual(pairs(rows), [['6', '5'], ['4', '3'], ['2', '1']])
  assert.equal(ranking(squads, { types: {}, ties: teams }), null)
  const same = Object.fromEntries(Object.keys(types).map((k) => [k, 'B']))
  assert.deepEqual(ranking(squads, { types: same, ties: ['3', '1', '2', '6', '5', '4'] }).map((r) => r.team), ['3', '1', '2', '6', '5', '4'])
})

test('chia tạm: mỗi đội 2 A, 4 B, còn lại C và bằng điểm nhau', () => {
  const temp = randomTypes(squads)
  for (const t of teams) {
    assert.equal(players.map((p) => temp[keyOf(t, p)]).sort().join(''), 'AABBBBCC')
    assert.equal(teamPoints(t, players, temp), 15)
  }
})

test('nhập danh sách tự do: đọc type, bỏ dòng trống và tên trùng', () => {
  const free = addFree([], 'Nam, a\n\n  Tuấn \nnam')
  assert.deepEqual(free.map((p) => [p.name, p.type]), [['Nam', 'A'], ['Tuấn', '']])
})

test('tăng cường: đội yếu nhất trước, mỗi đội một người', () => {
  const rows = ranking(squads, { types, ties: teams })
  let free = addFree([], 'X\nY\nZ')
  assert.equal(boostTurn(rows, free), '1')
  free = assign(free, 'X', '1')
  assert.equal(boostTurn(rows, free), '2')
  assert.equal(boostTurn(rows, assign(free, 'Y', '2')), undefined)
})

test('đấu giá: chừa điểm cho đủ 7 người, không quá 10 người', () => {
  let free = addFree([], Array.from({ length: 12 }, (_, i) => `N${i}`).join('\n'))
  assert.equal(wallet('1', free).max, 94)
  assert.match(bidError(free, 'N0', '1', 95), /tối đa 94/)
  for (const bad of [0, -1, 1.5, NaN]) assert.ok(bidError(free, 'N0', '1', bad))
  assert.equal(bidError(free, 'N0', '1', 94), '')
  free = assign(free, 'N0', '1', 94)
  assert.ok(bidError(free, 'N0', '2', 1))
  for (let i = 1; i < 7; i++) {
    assert.equal(bidError(free, `N${i}`, '1', 1), '')
    free = assign(free, `N${i}`, '1', 1)
  }
  assert.equal(wallet('1', free).left, 0)
  assert.ok(bidError(free, 'N7', '1', 1))
  const ten = free.map((p, i) => ({ ...p, team: i < 10 ? '2' : '', price: i < 10 ? 1 : 0 }))
  assert.match(bidError(ten, 'N10', '2', 1), /đủ 10/)
})

test('lưu hỏng thì làm mới, lưu tốt thì giữ', () => {
  const good = { ...emptyMarket(teams), types }
  assert.deepEqual(restoreMarket(JSON.stringify(good), teams), good)
  for (const bad of [null, 'x', '{}', '{"types":{},"free":[{}],"ties":[]}']) assert.deepEqual(restoreMarket(bad, teams).types, {})
})

test('bản chép có đủ type, giá và người chưa có đội', () => {
  const free = assign(addFree([], 'X, A\nY'), 'X', '1', 5)
  const text = toText(squads, { types, free })
  assert.match(text, /1: P1 \(A\)/)
  assert.match(text, /Thêm: X \(A\) 5 điểm/)
  assert.match(text, /Chưa có đội: Y/)
})
