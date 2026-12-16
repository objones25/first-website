import { useState } from 'react'
import { SKILLS_REPO, type FileNode, type Skill, type SkillsData } from '@/data/skills'
import skillsJson from '@/data/skills.json'
import { PageTransition } from '@/components/layout/PageTransition'
import { ClipReveal, Reveal } from '@/components/motion/Reveal'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { pageMeta } from '@/data/pageMeta'

const { commit, commitDate, skills }: SkillsData = skillsJson

const INSTALL = `git clone ${SKILLS_REPO}
cd my-skills
mkdir -p ~/.claude/skills
cp -R ${skills[0].name} ~/.claude/skills/`

export default function Skills() {
  useDocumentMeta(pageMeta.skills.title, pageMeta.skills.description)

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-6 pt-16 md:pt-20 pb-24 md:pb-32">
        <header className="mb-12 md:mb-16">
          <ClipReveal className="section-label mb-4">// Skills</ClipReveal>
          <ClipReveal as="h1" delay={0.06} className="display pb-[0.15em]">
            Skills
          </ClipReveal>
          <Reveal delay={0.12}>
            <p className="lead mt-4 max-w-2xl">{pageMeta.skills.description}</p>
            <p className="mono mt-4 text-text-muted">
              {skills.length} skills · updated {commitDate} ({commit})
            </p>
            <a
              href={SKILLS_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="mono mt-6 inline-flex min-h-11 items-center border border-border-strong px-3 uppercase tracking-wider text-text-muted hover:text-text hover:border-accent transition-colors duration-200"
            >
              [ Repository ↗ ]
            </a>
          </Reveal>
        </header>

        <section aria-labelledby="install-heading" className="mb-14 md:mb-20 max-w-2xl">
          <h2 id="install-heading" className="section-label mb-4">// Install one</h2>
          <CodeBlock text={INSTALL} prompt copyLabel="Copy install commands" />
        </section>

        <section aria-labelledby="list-heading">
          <h2 id="list-heading" className="section-label mb-4">// All skills</h2>
          <ul className="divide-y divide-border border-y border-border">
            {skills.map(skill => (
              <SkillRow key={skill.name} skill={skill} />
            ))}
          </ul>
        </section>
      </div>
    </PageTransition>
  )
}

function SkillRow({ skill }: { skill: Skill }) {
  return (
    <li className="py-5 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8">
      <h3 className="min-w-0">
        <a
          href={`${SKILLS_REPO}/tree/main/${skill.name}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center break-words font-medium hover:underline underline-offset-4 md:min-h-0"
        >
          {skill.name} ↗
        </a>
      </h3>
      <div className="min-w-0">
        {skill.summary && <p className="text-text-muted leading-relaxed">{skill.summary}</p>}
        <details className="mt-1">
          <FoldSummary label="Files" of={skill.name} />
          <FileList nodes={skill.files} />
        </details>
      </div>
    </li>
  )
}

// Every folder is its own closed <details>, so opening a skill shows only its
// top level.
function FileList({ nodes }: { nodes: FileNode[] }) {
  return (
    <ul className="mono ml-1 border-l border-border pl-4 text-text-muted">
      {nodes.map(node => (
        <li key={node.name}>
          {node.children ? (
            <details>
              <FoldSummary label={`${node.name}/`} />
              <FileList nodes={node.children} />
            </details>
          ) : (
            <span className="block break-all py-1">{node.name}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

function FoldSummary({ label, of }: { label: string; of?: string }) {
  return (
    <summary className="mono flex min-h-11 cursor-pointer items-center gap-2 text-text-muted hover:text-text transition-colors duration-200">
      <span aria-hidden="true" className="[details[open]>summary>&]:hidden">+</span>
      <span aria-hidden="true" className="hidden [details[open]>summary>&]:inline">−</span>
      <span className="min-w-0 break-all">
        {label}
        {of && <span className="sr-only"> in {of}</span>}
      </span>
    </summary>
  )
}

function CodeBlock({ text, prompt = false, copyLabel }: { text: string; prompt?: boolean; copyLabel: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      // Clipboard access can be refused (permissions, insecure context). The
      // text is on screen to select by hand, so say so instead of failing silently.
      setState('failed')
    }
  }

  return (
    <div className="border border-border-strong bg-surface">
      <pre className="mono overflow-x-auto px-4 py-3 text-text leading-relaxed">
        {text.split('\n').map(line => (
          <span key={line} className="block">
            {prompt && <span aria-hidden="true" className="text-text-muted select-none">$ </span>}
            {line}
          </span>
        ))}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copyLabel}
        className="mono flex min-h-11 w-full items-center border-t border-border px-4 text-text-muted hover:text-text transition-colors duration-200 uppercase tracking-wider focus-visible:-outline-offset-2"
      >
        <span aria-live="polite">
          {state === 'idle' ? '[ Copy ]' : state === 'copied' ? '[ Copied ]' : '[ Copy failed, select the text instead ]'}
        </span>
      </button>
    </div>
  )
}
