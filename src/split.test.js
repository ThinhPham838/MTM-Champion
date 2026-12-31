import test from 'node:test'
import assert from 'node:assert/strict'
import { broken, LIMIT, move, pointsOf, restoreSplit, split, swap } from './split.js'

const make = (types) => [...types].map((type, i) => ({ name: `P${i}`, type: type === '-' ? '' : type, team: '' }))
const names = ['X', 'Y', 'Z', 'T', 'U', 'V']
const sums = (result, people) => result.map((team) => team.reduce((s, n) => s + pointsOf(people.find((p) => p.name === n)), 0))
const spread = (list) => Math.max(...list) - Math.min(...list)

test('60 người vào 6 đội: đủ người, đều quân, bằng điểm', () => {
  const people = make('A'.repeat(12) + 'B'.repeat(24) + 'C'.repeat(24))
  assert.equal(people.length, LIMIT)
  const result = split(people, names, [])
  assert.deepEqual(result.map((t) => t.length), Array(6).fill(10))
  assert.equal(new Set(result.flat()).size, 60)
  assert.ok(spread(sums(result, people)) <= 1)
})

test('sáu người A vào sáu đội thì mỗi đội một người A', () => {
  const people = make('ABBCC'.repeat(6))
  for (let i = 0; i < 30; i++) {
    const kinds = split(people, names, []).map((t) => t.map((n) => people.find((p) => p.name === n).type).join(''))
    assert.deepEqual(kinds, Array(6).fill('CCBBA'))
  }
})

test('số người lẻ thì chênh tối đa một người', () => {
  const people = make('AABBBCCCC-C')
  for (let n = 2; n <= 6; n++) assert.ok(spread(split(people, names.slice(0, n), []).map((t) => t.length)) <= 1)
})

test('giữ người bị khóa, cùng đội và khác đội', () => {
  const people = make('AAABBBCCCC')
  people[0].team = 'X'
  people[1].team = 'X'
  const rules = [{ a: 'P2', b: 'P3', same: true }, { a: 'P4', b: 'P5', same: false }, { a: 'P0', b: 'P9', same: true }]
  for (let i = 0; i < 30; i++) {
    const result = split(people, ['X', 'Y'], rules)
    assert.ok(result[0].includes('P0') && result[0].includes('P1'))
    assert.deepEqual(broken(result, rules), [])
  }
})

test('khóa quá số chỗ thì báo, ràng buộc trái nhau thì chỉ ra', () => {
  const people = make('ABCB')
  assert.equal(split(people.map((p, i) => ({ ...p, team: i < 3 ? 'X' : '' })), ['X', 'Y'], []), null)
  const rules = [{ a: 'P0', b: 'P1', same: true }]
  const apart = people.map((p, i) => ({ ...p, team: ['X', 'Y'][i] ?? '' }))
  assert.deepEqual(broken(split(apart, ['X', 'Y'], rules), rules), rules)
})

test('đổi chỗ và chuyển đội không làm mất ai', () => {
  assert.deepEqual(swap([['a', 'b'], ['c']], 'a', 'c'), [['c', 'b'], ['a']])
  assert.deepEqual(move([['a', 'b'], ['c']], 'a', 1), [['b'], ['c', 'a']])
})

test('lưu hỏng thì làm mới, lưu tốt thì giữ', () => {
  const good = { people: make('AB'), cup: false, count: 2, rules: [], result: [['P0'], ['P1']] }
  assert.deepEqual(restoreSplit(JSON.stringify(good)), good)
  for (const bad of [null, 'x', '{}', JSON.stringify({ ...good, result: [['Lạ'], []] }), JSON.stringify({ ...good, count: 9 })]) assert.deepEqual(restoreSplit(bad).people, [])
})
