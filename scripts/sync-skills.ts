// Writes src/data/skills.json from the public skills repository.
//
//   npm run skills
//
// Exits 1 when anything could not be read. The deploy carries on regardless and
// reports it at the end (see .github/workflows/deploy.yml), so a problem in the
// skills repository cannot stop the site from deploying.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SKILLS_REPO, type SkillsData } from '../src/data/skills.ts'
import { readPlugins } from './skillsData.ts'

const OUTPUT = join(import.meta.dirname, '..', 'src', 'data', 'skills.json')
const GIT_TIMEOUT_MS = 60_000

function git(...args: string[]): string {
  return execFileSync('git', args, {
    encoding: 'utf8',
    timeout: GIT_TIMEOUT_MS,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).trim()
}

const clone = mkdtempSync(join(tmpdir(), 'skills-repo-'))
try {
  git('clone', '--quiet', '--depth', '1', SKILLS_REPO, clone)
  const { plugins, problems } = readPlugins(clone)
  const [commit, commitDate] = git('-C', clone, 'log', '-1', '--format=%H %cs').split(' ')

  const data: SkillsData = { commit: commit.slice(0, 7), commitDate, plugins }
  writeFileSync(OUTPUT, JSON.stringify(data, null, 2) + '\n')
  const skillCount = plugins.reduce((n, plugin) => n + plugin.skills.length, 0)
  console.log(`${plugins.length} plugins, ${skillCount} skills at ${data.commit} (${commitDate})`)

  for (const problem of problems) console.error(problem)
  if (problems.length > 0) process.exitCode = 1
} finally {
  rmSync(clone, { recursive: true, force: true })
}
