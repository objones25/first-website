import assert from 'node:assert/strict'
import { test } from 'node:test'
import { packWall } from './wall.ts'

const measure = (word: string) => word.length

test('fills every line down to the bottom, starting again when the rules run out', () => {
  const words = packWall(['ab cd', 'ef'], measure, { width: 8, height: 30, line: 10, space: 1 })
  assert.deepEqual([...new Set(words.map(w => w.y))], [10, 20, 30])
  assert.deepEqual(words.slice(0, 4).map(w => w.word), ['ab', 'cd', 'ef', 'ab'])
})

test('keeps every word inside the width', () => {
  for (const w of packWall(['one three', 'fifteen'], measure, { width: 12, height: 50, line: 10, space: 1 })) assert.ok(w.x + measure(w.word) <= 12)
})

test('gives the words of one rule the same turn to leave', () => {
  const [a, b, c] = packWall(['ab cd', 'ef'], measure, { width: 20, height: 10, line: 10, space: 1 })
  assert.equal(a.turn, b.turn)
  assert.notEqual(a.turn, c.turn)
})

test('stops when there is nothing to pack or no room', () => {
  assert.deepEqual(packWall([], measure, { width: 10, height: 10, line: 10, space: 1 }), [])
  assert.deepEqual(packWall(['ab'], measure, { width: 0, height: 10, line: 10, space: 1 }), [])
})
