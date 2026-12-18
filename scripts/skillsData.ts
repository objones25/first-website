import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix, resolve, sep } from 'node:path'
import { parse } from 'yaml'
import type { FileNode, Hook, Plugin, Rule, Skill } from '../src/data/skills.ts'

const MARKETPLACE_FILE = join('.claude-plugin', 'marketplace.json')

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/

function frontmatterOf(skillMd: string): Record<string, unknown> {
  const match = FRONTMATTER.exec(skillMd)
  if (!match) throw new Error('no frontmatter')
  const data: unknown = parse(match[1])
  if (typeof data !== 'object' || data === null) throw new Error('frontmatter is not a mapping')
  return data as Record<string, unknown>
}

// The first sentence of a SKILL.md description says what the skill does. The
// rest tells Claude when to load it, which a reader of the site does not need.
export function summaryFrom(skillMd: string): string {
  const description = frontmatterOf(skillMd).description
  if (typeof description !== 'string' || description.trim() === '') {
    throw new Error('no description in the frontmatter')
  }

  const text = description.replace(/\s+/g, ' ').trim()
  return /^.*?[.!?](?= [A-Z])/.exec(text)?.[0] ?? text
}

export function isUserOnly(skillMd: string): boolean {
  return frontmatterOf(skillMd)['disable-model-invocation'] === true
}

// The marketplace file is the list of plugins. Without it nothing can be listed,
// so that is an error; a problem with one plugin or skill is reported in
// `problems` and the rest are still listed.
export function readPlugins(root: string): { plugins: Plugin[]; problems: string[] } {
  const entries = marketplaceEntries(root)
  const problems: string[] = []
  const plugins: Plugin[] = []

  for (const [index, entry] of entries.entries()) {
    const name = typeof entry?.name === 'string' && entry.name !== '' ? entry.name : null
    if (name === null) {
      problems.push(`marketplace plugin ${index + 1}: no name`)
      continue
    }
    const description = typeof entry.description === 'string' ? entry.description : null
    const path = localPath(root, entry.source)
    if (path === null) {
      problems.push(`${name}: its source is not a folder in this repository, so its skills are not listed`)
      plugins.push({ name, description, path: null, skills: [], hooks: [], rules: [] })
      continue
    }
    plugins.push({
      name,
      description,
      path,
      skills: readSkills(root, posix.join(path, 'skills'), problems),
      hooks: readHooks(root, path, problems),
      rules: readRules(root, path, problems),
    })
  }
  return { plugins, problems }
}

function marketplaceEntries(root: string): Record<string, unknown>[] {
  let data: unknown
  try {
    data = JSON.parse(readFileSync(join(root, MARKETPLACE_FILE), 'utf8'))
  } catch (error) {
    throw new Error(`cannot read the marketplace file: ${error instanceof Error ? error.message : String(error)}`)
  }
  const plugins = (data as { plugins?: unknown })?.plugins
  if (!Array.isArray(plugins) || plugins.length === 0) throw new Error('the marketplace file lists no plugins')
  return plugins
}

// A relative source such as "./plugins/x", as a repository path with no leading
// "./". Anything else (a git or GitHub source, or a path leaving the repository)
// is null.
function localPath(root: string, source: unknown): string | null {
  if (typeof source !== 'string' || !source.startsWith('./')) return null
  const full = resolve(root, source)
  if (!full.startsWith(resolve(root) + sep)) return null
  return posix.normalize(source.slice(2)).replace(/\/$/, '')
}

// A skill is a folder under the plugin's skills/ with a SKILL.md. A skill whose
// frontmatter cannot be read is still listed, without a summary.
function readSkills(root: string, skillsDir: string, problems: string[]): Skill[] {
  const dir = join(root, skillsDir)
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(join(dir, entry.name, 'SKILL.md')))
    .map(entry => entry.name)
    .sort()
    .map(name => {
      const path = posix.join(skillsDir, name)
      let summary: string | null = null
      let userOnly = false
      try {
        const text = readFileSync(join(root, path, 'SKILL.md'), 'utf8')
        summary = summaryFrom(text)
        userOnly = isUserOnly(text)
      } catch (error) {
        problems.push(`${path}/SKILL.md: ${error instanceof Error ? error.message : String(error)}`)
      }
      return { name, summary, userOnly, path, files: listFiles(join(root, path)) }
    })
}

const PLUGIN_ROOT = '${CLAUDE_PLUGIN_ROOT}/'

// hooks/hooks.json is the file Claude Code loads, so it says which hooks run and
// when. A command hook names its script as the command or one of its arguments,
// starting with ${CLAUDE_PLUGIN_ROOT}.
function readHooks(root: string, pluginPath: string, problems: string[]): Hook[] {
  const file = posix.join(pluginPath, 'hooks', 'hooks.json')
  if (!existsSync(join(root, file))) return []

  const hooks = new Map<string, Hook>()
  try {
    const events = (JSON.parse(readFileSync(join(root, file), 'utf8')) as { hooks?: unknown }).hooks ?? {}
    if (typeof events !== 'object' || events === null || Array.isArray(events)) throw new Error('"hooks" is not an object')
    for (const [event, groups] of Object.entries(events)) {
      if (!Array.isArray(groups)) throw new Error(`${event} is not a list`)
      for (const group of groups) {
        const label = typeof group?.matcher === 'string' && group.matcher !== '' ? `${event}: ${group.matcher}` : event
        for (const hook of Array.isArray(group?.hooks) ? group.hooks : []) {
          const words = [hook?.command, ...(Array.isArray(hook?.args) ? hook.args : [])]
          const script = words.find((word): word is string => typeof word === 'string' && word.startsWith(PLUGIN_ROOT))
          if (script === undefined) continue
          const path = posix.join(pluginPath, script.slice(PLUGIN_ROOT.length))
          const entry = hooks.get(path) ?? { name: posix.basename(path).replace(/\.[^.]+$/, ''), path, events: [] }
          if (!entry.events.includes(label)) entry.events.push(label)
          hooks.set(path, entry)
        }
      }
    }
  } catch (error) {
    problems.push(`${file}: ${error instanceof Error ? error.message : String(error)}`)
    return []
  }
  return [...hooks.values()]
}

// Rules are not a plugin feature: the repository's install-rules skill copies
// rules/*.md into ~/.claude/rules. A rule whose frontmatter has `paths` loads
// only with matching files; the others load in every session.
function readRules(root: string, pluginPath: string, problems: string[]): Rule[] {
  const dir = posix.join(pluginPath, 'rules')
  if (!existsSync(join(root, dir))) return []
  return readdirSync(join(root, dir), { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry => entry.name)
    .sort()
    .map(fileName => {
      const path = posix.join(dir, fileName)
      const text = readFileSync(join(root, path), 'utf8')
      let paths: string[] | null = null
      if (FRONTMATTER.test(text)) {
        try {
          const patterns = frontmatterOf(text).paths
          if (Array.isArray(patterns) && patterns.every(p => typeof p === 'string') && patterns.length > 0) paths = patterns
        } catch (error) {
          problems.push(`${path}: ${error instanceof Error ? error.message : String(error)}`)
        }
      }
      const title = /^# (.+)$/m.exec(text.replace(FRONTMATTER, ''))?.[1].trim() ?? null
      return { name: fileName.replace(/\.md$/, ''), title, path, paths }
    })
}

// Folders first, then files, each by name.
function listFiles(dir: string): FileNode[] {
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))
  return [
    ...entries
      .filter(entry => entry.isDirectory())
      .map(entry => ({ name: entry.name, children: listFiles(join(dir, entry.name)) })),
    ...entries.filter(entry => !entry.isDirectory()).map(entry => ({ name: entry.name })),
  ]
}
