// The shape of skills.json, which `npm run skills` writes from the skills
// repository. Each deploy refreshes it; the committed copy is for local work and
// for a deploy that cannot read the repository. Do not edit skills.json by hand.

export const SKILLS_REPO = 'https://github.com/objones25/claude-code-toolkit'
// What `/plugin install <name> --marketplace <this>` takes.
export const MARKETPLACE = 'objones25/claude-code-toolkit'

// The plugins are whatever the repository's .claude-plugin/marketplace.json
// lists, in its order, so a new plugin appears here without a change to the site.
export interface Plugin {
  name: string
  // Null when the marketplace entry has none.
  description: string | null
  // The plugin's folder in the repository; null when it is hosted elsewhere.
  path: string | null
  skills: Skill[]
  hooks: Hook[]
  rules: Rule[]
}

// One script that the plugin's hooks/hooks.json runs, and each event (with its
// matcher, when there is one) that runs it, as in 'PreToolUse: Bash'.
export interface Hook {
  name: string
  path: string
  events: string[]
}

// A markdown file in the plugin's rules/ folder.
export interface Rule {
  name: string
  // The first heading; null when the file has none.
  title: string | null
  path: string
  // The frontmatter's paths patterns; null when it loads in every session.
  paths: string[] | null
}

export interface Skill {
  name: string
  // Null when the skill's description could not be read.
  summary: string | null
  // True when only the user can start it (disable-model-invocation).
  userOnly: boolean
  // The skill's folder in the repository.
  path: string
  files: FileNode[]
}

// A folder has children; a file does not.
export interface FileNode {
  name: string
  children?: FileNode[]
}

export interface SkillsData {
  commit: string
  commitDate: string
  plugins: Plugin[]
}
