// The shape of skills.json, which `npm run skills` writes from the skills
// repository. Each deploy refreshes it; the committed copy is for local work and
// for a deploy that cannot read the repository. Do not edit skills.json by hand.

export const SKILLS_REPO = 'https://github.com/objones25/my-skills'

export interface Skill {
  name: string
  // Null when the skill's description could not be read.
  summary: string | null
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
  skills: Skill[]
}
