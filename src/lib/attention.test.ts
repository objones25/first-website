import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lastWord, wordAt } from './attention.ts'

test('starts on the last real word, not the punctuation after it', () => {
  assert.equal(lastWord([' is', ' up', '.']), 1)
  assert.equal(lastWord([' that', ' number', '.', ' …']), 1)
})

test('finds the written word under the pointer', () => {
  const spans = [{ from: 0, size: 10 }, { from: 10, size: 20 }, { from: 30, size: 5 }]
  assert.equal(wordAt(spans, 1, 10), 0)
  assert.equal(wordAt(spans, 1, 34.9), 1)
})

test('finds nothing over the question or past the end', () => {
  const spans = [{ from: 0, size: 10 }, { from: 10, size: 20 }]
  assert.equal(wordAt(spans, 1, 5), undefined)
  assert.equal(wordAt(spans, 1, 30), undefined)
})
