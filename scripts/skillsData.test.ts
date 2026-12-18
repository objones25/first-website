import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { TestContext } from 'node:test'
import { hookSummaryFrom, isUserOnly, readPlugins, summaryFrom } from './skillsData.ts'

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

const marketplace = (plugins: unknown[]) => JSON.stringify({ name: 'mk', plugins })
const local = (name: string, description = `${name} plugin.`) => ({ name, source: `./plugins/${name}`, description })

test('a skill can be marked as started only by the user', () => {
  assert.equal(isUserOnly(`---\nname: x\ndescription: D.\ndisable-model-invocation: true\n---\n`), true)
  assert.equal(isUserOnly(skillMd('D.')), false)
})

test('plugins come from the marketplace file, in its order, with their skills by name', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([local('zcore'), local('aml')]),
    'plugins/zcore/skills/zeta/SKILL.md': skillMd('Z.'),
    'plugins/zcore/skills/alpha/SKILL.md': skillMd('A.'),
    'plugins/zcore/hooks/hooks.json': '{}',
    'plugins/aml/skills/torch/SKILL.md': skillMd('T.'),
    'archive/old/SKILL.md': skillMd('Old.'),
    'plugins/unlisted/skills/x/SKILL.md': skillMd('X.'),
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(
    plugins.map(p => [p.name, p.description, p.path, p.skills.map(s => [s.name, s.path])]),
    [
      ['zcore', 'zcore plugin.', 'plugins/zcore', [['alpha', 'plugins/zcore/skills/alpha'], ['zeta', 'plugins/zcore/skills/zeta']]],
      ['aml', 'aml plugin.', 'plugins/aml', [['torch', 'plugins/aml/skills/torch']]],
    ],
  )
  assert.deepEqual(problems, [])
})

test('a plugin with no skills folder is listed with no skills', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([local('hooksonly'), local('core')]),
    'plugins/hooksonly/hooks/hooks.json': '{}',
    'plugins/core/skills/a/SKILL.md': skillMd('A.'),
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins.map(p => [p.name, p.skills.length]), [['hooksonly', 0], ['core', 1]])
  assert.deepEqual(problems, [])
})

test('a plugin hosted elsewhere is listed without skills and reported', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([{ name: 'far', source: { source: 'github', repo: 'a/b' }, description: 'Far.' }, local('core')]),
    'plugins/core/skills/a/SKILL.md': skillMd('A.'),
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins.map(p => [p.name, p.path, p.description, p.skills.length]), [['far', null, 'Far.', 0], ['core', 'plugins/core', 'core plugin.', 1]])
  assert.equal(problems.length, 1)
  assert.match(problems[0], /^far: /)
})

test('a plugin source outside the repository is reported, not read', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([{ name: 'out', source: '../elsewhere' }, local('core')]),
    'plugins/core/skills/a/SKILL.md': skillMd('A.'),
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins.map(p => [p.name, p.skills.length]), [['out', 0], ['core', 1]])
  assert.match(problems[0], /^out: /)
})

test('a plugin entry without a name is skipped and reported', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([{ source: './plugins/x' }, local('core')]),
    'plugins/core/skills/a/SKILL.md': skillMd('A.'),
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins.map(p => p.name), ['core'])
  assert.equal(problems.length, 1)
})

test('lists a skill\'s files as a tree, folders first', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([local('core')]),
    'plugins/core/skills/alpha/SKILL.md': skillMd('A.'),
    'plugins/core/skills/alpha/AUDIT.md': '',
    'plugins/core/skills/alpha/scripts/run.py': '',
    'plugins/core/skills/alpha/references/one.md': '',
    'plugins/core/skills/alpha/references/deep/two.md': '',
  })
  assert.deepEqual(readPlugins(root).plugins[0].skills[0].files, [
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
    '.claude-plugin/marketplace.json': marketplace([local('core')]),
    'plugins/core/skills/broken/SKILL.md': '# No frontmatter\n',
    'plugins/core/skills/fine/SKILL.md': skillMd('Fine.'),
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins[0].skills.map(s => [s.name, s.summary, s.userOnly]), [['broken', null, false], ['fine', 'Fine.', false]])
  assert.equal(problems.length, 1)
  assert.match(problems[0], /^plugins\/core\/skills\/broken\/SKILL\.md: /)
})

for (const [problem, files] of [
  ['no marketplace file', { 'README.md': 'empty' }],
  ['a marketplace file that is not JSON', { '.claude-plugin/marketplace.json': '{' }],
  ['a marketplace file with no plugins', { '.claude-plugin/marketplace.json': marketplace([]) }],
] as const) {
  test(`${problem} is an error`, t => {
    assert.throws(() => readPlugins(repoWith(t, files)), /marketplace/)
  })
}

const hooksJson = JSON.stringify({
  hooks: {
    PreToolUse: [
      { matcher: 'Bash', hooks: [{ type: 'command', command: 'python3', args: ['${CLAUDE_PLUGIN_ROOT}/hooks/guard.py'] }] },
    ],
    Stop: [
      { hooks: [{ type: 'command', command: 'python3', args: ['${CLAUDE_PLUGIN_ROOT}/hooks/guard.py'] }] },
      { hooks: [{ type: 'command', command: 'python3', args: ['${CLAUDE_PLUGIN_ROOT}/skills/s/hooks/index.py'] }] },
      { hooks: [{ type: 'command', command: '${CLAUDE_PLUGIN_ROOT}/hooks/plain.sh' }] },
    ],
  },
})

test('a hook summary is the first line of the script docstring, without the wiring prefix', () => {
  assert.equal(hookSummaryFrom('"""PreToolUse hook (matcher "Bash"): guard git branches.\n\nMore."""\n'), 'Guard git branches.')
  assert.equal(hookSummaryFrom('#!/usr/bin/env python3\n"""Stop hook: flag weakened tests."""\n'), 'Flag weakened tests.')
  assert.equal(hookSummaryFrom("'''Claude Code hook that flags AI-sounding prose.'''\n"), 'Claude Code hook that flags AI-sounding prose.')
  assert.equal(hookSummaryFrom('"""\nSessionStart hook: list the scripts.\n"""\n'), 'List the scripts.')
})

test('a script with no docstring has no hook summary', () => {
  assert.throws(() => hookSummaryFrom('import sys\n'), /no docstring/)
})

test('hooks are the scripts hooks.json runs, once each, in order, with their summaries', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([local('core')]),
    'plugins/core/hooks/hooks.json': hooksJson,
    'plugins/core/hooks/guard.py': '"""PreToolUse hook (matcher "Bash"): guard git."""\n',
    'plugins/core/skills/s/hooks/index.py': '"""SessionStart hook: list scripts."""\n',
    'plugins/core/hooks/plain.sh': 'echo hi\n',
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins[0].hooks, [
    { name: 'guard', path: 'plugins/core/hooks/guard.py', summary: 'Guard git.' },
    { name: 'index', path: 'plugins/core/skills/s/hooks/index.py', summary: 'List scripts.' },
    { name: 'plain', path: 'plugins/core/hooks/plain.sh', summary: null },
  ])
  assert.equal(problems.length, 1)
  assert.match(problems[0], /^plugins\/core\/hooks\/plain\.sh: /)
})

test('a plugin without hooks.json has no hooks', t => {
  const root = repoWith(t, { '.claude-plugin/marketplace.json': marketplace([local('core')]) })
  assert.deepEqual(readPlugins(root).plugins[0].hooks, [])
})

test('a hooks.json that cannot be read is reported and the plugin is still listed', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([local('core')]),
    'plugins/core/hooks/hooks.json': '{',
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins[0].hooks, [])
  assert.match(problems[0], /^plugins\/core\/hooks\/hooks\.json: /)
})

test('rules are the markdown files in rules/, with their title and text', t => {
  const root = repoWith(t, {
    '.claude-plugin/marketplace.json': marketplace([local('core')]),
    'plugins/core/rules/writing.md': '# Writing\n\nPlain words.\n',
    'plugins/core/rules/python.md': '---\npaths:\n  - "**/*.py"\n---\n\n# Python\n\n- Type every signature.\n- Use uv.\n',
    'plugins/core/rules/untitled.md': 'No heading.\n',
    'plugins/core/rules/notes.txt': 'not a rule',
  })
  const { plugins, problems } = readPlugins(root)
  assert.deepEqual(plugins[0].rules, [
    { name: 'python', title: 'Python', path: 'plugins/core/rules/python.md', text: '- Type every signature.\n- Use uv.' },
    { name: 'untitled', title: null, path: 'plugins/core/rules/untitled.md', text: 'No heading.' },
    { name: 'writing', title: 'Writing', path: 'plugins/core/rules/writing.md', text: 'Plain words.' },
  ])
  assert.deepEqual(problems, [])
})
