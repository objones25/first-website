import { test } from 'node:test'
import assert from 'node:assert/strict'
import { indexedHeads, shellHeads } from './pages.ts'
import { redirects } from '../src/data/projects.ts'

test('no old address points at a page that does not exist, or at another old address', () => {
  const pages = new Set(indexedHeads().map(head => head.path))
  for (const [from, to] of Object.entries(redirects)) {
    assert.ok(pages.has(to.split('#')[0]), `${from} -> ${to}`)
    assert.ok(!pages.has(from), `${from} is also a real page`)
  }
})

test('old addresses are not indexed', () => {
  assert.ok(shellHeads().every(head => head.noindex))
})
