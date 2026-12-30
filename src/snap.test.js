import test from 'node:test'
import assert from 'node:assert/strict'
import { nextStop } from './snap.js'

test('mỗi nấc lăn sang đúng một màn, màn dài thì cuộn thường', () => {
  const stops = [0, 800, 1600, 1780]
  assert.equal(nextStop(stops, 0, true, 800), 800)
  assert.equal(nextStop(stops, 800, false, 800), 0)
  assert.equal(nextStop(stops, 1600, true, 800), 1780)
  assert.equal(nextStop(stops, 1780, true, 800), null)
  assert.equal(nextStop(stops, 0, false, 800), null)
  assert.equal(nextStop([0, 800, 2000], 800, true, 800), null)
})
