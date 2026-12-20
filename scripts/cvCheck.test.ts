import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkCv } from './cvCheck.ts'

const contact =
  'Owen Beckett Jones · Santa Barbara, CA · objones@ucsb.edu · github.com/objones25 · owenbeckettjones.com'
const clean = `${contact}\nB.S. Applied Mathematics, GPA 3.92\nPretrained a 478.6M-parameter model on 9.7B tokens\nSept 2024`

test('a clean one-page CV has no problems', () => {
  assert.deepEqual(checkCv(clean, 1), [])
})

test('two pages is a problem', () => {
  const problems = checkCv(clean, 2)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /2 pages/)
})

test('zero pages is a problem', () => {
  assert.equal(checkCv(clean, 0).length, 1)
})

test('phone numbers are caught in every format', () => {
  for (const phone of ['(805) 555-0100', '805-555-0100', '805.555.0100', '+1 805 555 0100']) {
    assert.equal(checkCv(`${clean}\n${phone}`, 1).length, 1, phone)
  }
})

test('other email addresses are caught', () => {
  const problems = checkCv(`${clean}\nsomeone@gmail.com`, 1)
  assert.equal(problems.length, 1)
  assert.match(problems[0], /someone@gmail\.com/)
})

test('an email split over a line break is still caught', () => {
  assert.equal(checkCv(`${clean}\nsomeone@gmail.\ncom`, 1).length, 1)
})

test('a run of seven or more digits is caught', () => {
  assert.equal(checkCv(`${clean}\n8041234`, 1).length, 1)
})

test('a year range is not mistaken for an ID', () => {
  assert.deepEqual(checkCv(`${clean}\n2024–2028`, 1), [])
})
