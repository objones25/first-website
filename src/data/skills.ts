// The Claude Code plugins the owner has switched on, listed on the About page.
// Kept by hand: update it when the setup changes.
export interface Plugin {
  name: string
  what: string
  href: string
}

export const plugins: Plugin[] = [
  { name: 'My own skills', what: 'small skills, one per job, plus hooks and rules', href: 'https://github.com/objones25/claude-code-toolkit' },
  { name: "Matt Pocock's skills", what: 'planning, TDD, code review', href: 'https://github.com/mattpocock/skills' },
  { name: 'Karpathy guidelines', what: 'habits against common coding-agent mistakes', href: 'https://github.com/forrestchang/andrej-karpathy-skills' },
  { name: 'ponytail', what: 'the smallest change that solves the task', href: 'https://github.com/DietrichGebert/ponytail' },
  { name: 'claude-mem', what: 'memory between sessions', href: 'https://github.com/thedotmack/claude-mem' },
  { name: 'UI UX Pro Max', what: 'interface design', href: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill' },
  { name: 'unslop', what: 'cleaning up AI-looking interfaces', href: 'https://github.com/heydamir/unslop' },
  { name: 'Runpod', what: 'renting and running GPUs', href: 'https://github.com/runpod/runpod-plugins-official' },
  { name: 'Pyright', what: 'Python type checking', href: 'https://github.com/anthropics/claude-plugins-official' },
]
