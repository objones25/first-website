import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import type { Skill } from '../src/data/skills.ts'

// The first sentence of a SKILL.md description says what the skill does. The
// rest tells Claude when to load it, which a reader of the site does not need.
export function summaryFrom(skillMd: string): string {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(skillMd)
  if (!frontmatter) throw new Error('no frontmatter')

  const description: unknown = parse(frontmatter[1])?.description
  if (typeof description !== 'string' || description.trim() === '') {
    throw new Error('no description in the frontmatter')
  }

  const text = description.replace(/\s+/g, ' ').trim()
  return /^.*?[.!?](?= [A-Z])/.exec(text)?.[0] ?? text
}

// A skill whose description cannot be read is still listed, without a summary,
// and named in `problems`.
export function readSkills(root: string): { skills: Skill[]; problems: string[] } {
  const names = readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(join(root, entry.name, 'SKILL.md')))
    .map(entry => entry.name)
    .sort()
  if (names.length === 0) throw new Error(`no skills found in ${root}`)

  const problems: string[] = []
  const skills = names.map(name => {
    let summary: string | null = null
    try {
      summary = summaryFrom(readFileSync(join(root, name, 'SKILL.md'), 'utf8'))
    } catch (error) {
      problems.push(`${name}/SKILL.md: ${error instanceof Error ? error.message : String(error)}`)
    }
    return {
      name,
      summary,
      references: countFiles(join(root, name, 'references'), true, () => true),
      scripts: countFiles(join(root, name, 'scripts'), false, isScript),
    }
  })
  return { skills, problems }
}

const isScript = (file: string) => /\.(py|sh)$/.test(file) && !/^test_.*\.py$/.test(file)

function countFiles(dir: string, recursive: boolean, matches: (file: string) => boolean): number {
  if (!existsSync(dir)) return 0
  return readdirSync(dir, { withFileTypes: true, recursive })
    .filter(entry => entry.isFile() && matches(entry.name)).length
}
