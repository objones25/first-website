import { test } from 'node:test'
import assert from 'node:assert/strict'
import { edits } from './edits.ts'

test('crosses out the words a rewrite dropped', () => {
  assert.deepEqual(edits('what food is fibre', 'food fibre'), [
    { cut: ['what'], put: [] }, { keep: 'food' }, { cut: ['is'], put: [] }, { keep: 'fibre' },
  ])
})

test('ignores case and punctuation, and keeps the words as they were typed', () => {
  assert.deepEqual(edits('population cycles?', 'Population Cycles'), [{ keep: 'population' }, { keep: 'cycles?' }])
})

test('pairs a changed word with its replacement', () => {
  assert.deepEqual(edits('a vertice', 'a Vertex'), [{ keep: 'a' }, { cut: ['vertice'], put: ['Vertex'] }])
})

test('records a word added between two that stayed', () => {
  assert.deepEqual(edits('population cycles', 'population AND cycles'), [
    { keep: 'population' }, { cut: [], put: ['AND'] }, { keep: 'cycles' },
  ])
})
