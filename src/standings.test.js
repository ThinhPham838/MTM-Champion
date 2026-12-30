import test from 'node:test'
import assert from 'node:assert/strict'
import { standings, bracket } from './standings.js'

const m = (home, away, score, cards = []) => ({ home, away, score, cards })
const order = (teams, matches) => standings(teams, matches).map((r) => r.team)

test('thắng 3, hòa 1, bỏ qua trận chưa đá', () => {
  const rows = standings(['X', 'Y', 'Z'], [m('X', 'Y', [2, 0]), m('Y', 'Z', [1, 1]), m('Z', 'X', null)])
  assert.deepEqual(rows.map((r) => [r.team, r.points, r.played]), [['X', 3, 1], ['Z', 1, 1], ['Y', 1, 2]])
})

test('bằng điểm và hiệu số: xét tổng bàn thắng', () => {
  assert.deepEqual(order(['X', 'Y', 'Z', 'W'], [m('X', 'Z', [1, 0]), m('Y', 'W', [3, 2])]).slice(0, 2), ['Y', 'X'])
})

test('còn bằng nữa: đội ít điểm thẻ xếp trên', () => {
  assert.deepEqual(order(['X', 'Y'], [m('X', 'Y', [1, 1], [{ team: 'X', red: true }, { team: 'Y' }, { team: 'Y' }])]), ['Y', 'X'])
})

test('bán kết, chung kết tự điền đội; hòa thì xét luân lưu', () => {
  const groups = { A: ['X', 'Y'], B: ['Z', 'W'] }
  const group = [
    { group: 'A', ...m('X', 'Y', [1, 0]) },
    { group: 'B', ...m('Z', 'W', null) },
  ]
  const ko = [
    { id: 'BK1', home: 'Nhất A', away: 'Nhì B', score: null },
    { id: 'BK2', home: 'Nhất B', away: 'Nhì A', score: null },
    { id: 'CK', home: 'Thắng BK1', away: 'Thắng BK2', score: null },
  ]
  // Bảng B chưa đá xong: giữ tên vị trí.
  assert.deepEqual(bracket(groups, group, ko).map((k) => [k.home, k.away])[0], ['X', 'Nhì B'])

  group[1].score = [2, 0]
  ko[0] = { ...ko[0], score: [1, 1], pens: [3, 4] }
  ko[1] = { ...ko[1], score: [2, 0] }
  const [, , final] = bracket(groups, group, ko)
  assert.deepEqual([final.home, final.away], ['W', 'Z'])
})
