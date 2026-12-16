import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { TestContext } from 'node:test'
import { readSkills, summaryFrom } from './skillsData.ts'

function repoWith(t: TestContext, files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'skills-test-'))
  t.after(() => rmSync(root, { recursive: true }))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return root
}

const skillMd = (description: string) => `---\nname: x\ndescription: ${description}\n---\n\n# Body\n`

test('the summary is the first sentence of the description', () => {
  const text = skillMd('"Write and debug Python: asyncio, httpx. Use when the user asks. Not for X."')
  assert.equal(summaryFrom(text), 'Write and debug Python: asyncio, httpx.')
})

test('a dot inside a file name does not end the sentence', () => {
  const text = skillMd('"Writes a lean CLAUDE.md, rules and .mcp.json files. Use when starting."')
  assert.equal(summaryFrom(text), 'Writes a lean CLAUDE.md, rules and .mcp.json files.')
})

test('a description of one sentence is used whole', () => {
  assert.equal(summaryFrom(skillMd('Does one thing')), 'Does one thing')
})

test('a description folded over several lines is joined', () => {
  assert.equal(summaryFrom(skillMd('>-\n  Builds and\n  audits suites. Use when\n  testing.')), 'Builds and audits suites.')
})

test('Windows line endings are accepted', () => {
  assert.equal(summaryFrom(skillMd('Does a thing. Use it.').replaceAll('\n', '\r\n')), 'Does a thing.')
})

for (const [problem, text] of [
  ['no frontmatter', '# Just a heading\n'],
  ['no description', '---\nname: x\n---\n'],
  ['an empty description', skillMd('""')],
  ['a description that is not text', skillMd('[a, b]')],
  ['invalid YAML', skillMd('"never closed')],
]) {
  test(`${problem} is an error`, () => {
    assert.throws(() => summaryFrom(text))
  })
}

test('lists top-level skills by name and leaves out archived and other folders', t => {
  const root = repoWith(t, {
    'zeta/SKILL.md': skillMd('Z.'),
    'alpha/SKILL.md': skillMd('A.'),
    'archive/old/SKILL.md': skillMd('Old.'),
    'hooks/README.md': 'hooks',
    'README.md': 'not a skill',
  })
  const { skills, problems } = readSkills(root)
  assert.deepEqual(skills.map(s => s.name), ['alpha', 'zeta'])
  assert.deepEqual(problems, [])
})

test('lists a skill\'s files as a tree, folders first', t => {
  const root = repoWith(t, {
    'alpha/SKILL.md': skillMd('A.'),
    'alpha/AUDIT.md': '',
    'alpha/scripts/run.py': '',
    'alpha/references/one.md': '',
    'alpha/references/deep/two.md': '',
  })
  assert.deepEqual(readSkills(root).skills[0].files, [
    {
      name: 'references',
      children: [{ name: 'deep', children: [{ name: 'two.md' }] }, { name: 'one.md' }],
    },
    { name: 'scripts', children: [{ name: 'run.py' }] },
    { name: 'AUDIT.md' },
    { name: 'SKILL.md' },
  ])
})

test('a skill with an unreadable description stays listed and is reported', t => {
  const root = repoWith(t, {
    'broken/SKILL.md': '# No frontmatter\n',
    'fine/SKILL.md': skillMd('Fine.'),
  })
  const { skills, problems } = readSkills(root)
  assert.deepEqual(skills.map(s => [s.name, s.summary]), [['broken', null], ['fine', 'Fine.']])
  assert.equal(problems.length, 1)
  assert.match(problems[0], /^broken\/SKILL\.md: /)
})

test('a repository with no skills is an error', t => {
  assert.throws(() => readSkills(repoWith(t, { 'README.md': 'empty' })), /no skills/)
})
