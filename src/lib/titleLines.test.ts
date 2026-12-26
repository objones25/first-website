import assert from 'node:assert/strict'
import { test } from 'node:test'
import { titleLines } from './titleLines.ts'

test('keeps a title that fits on one line', () => {
  assert.deepEqual(titleLines('Advanced Topics in Security'), ['Advanced Topics in Security'])
})

test('breaks a long title at the space nearest its middle', () => {
  assert.deepEqual(titleLines('Differential and Integral Calculus with Applications'), ['Differential and Integral', 'Calculus with Applications'])
})

test('leaves a long title without spaces alone', () => {
  assert.deepEqual(titleLines('x'.repeat(40)), ['x'.repeat(40)])
})
