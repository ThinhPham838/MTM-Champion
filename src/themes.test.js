import test from 'node:test'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { themeFor, themes } from './themes.js'

test('tự chọn chủ đề theo tháng', () => {
  assert.equal(themeFor(new Date(2026, 11, 29)), 'noel')
  assert.equal(themeFor(new Date(2027, 0, 15)), 'tet')
  assert.equal(themeFor(new Date(2027, 1, 6)), 'tet')
  assert.equal(themeFor(new Date(2027, 6, 1)), 'thuong')
})

test('ép chủ đề bằng tên; tên lạ thì quay về tự chọn', () => {
  assert.equal(themeFor(new Date(2027, 6, 1), 'tet'), 'tet')
  assert.equal(themeFor(new Date(2027, 6, 1), 'xyz'), 'thuong')
  assert.equal(themeFor(new Date(2027, 6, 1), 'toString'), 'thuong')
})

test('chủ đề nào cũng đủ cùng các trường', () => {
  for (const t of Object.values(themes)) assert.deepEqual(Object.keys(t).sort(), Object.keys(themes.thuong).sort())
})

test('ảnh trang chủ của chủ đề nào cũng có file thật', () => {
  for (const t of Object.values(themes)) assert.ok(existsSync(new URL(`../public/${t.photo}`, import.meta.url)), t.name)
})
