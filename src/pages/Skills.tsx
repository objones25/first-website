import { useState, type ReactNode } from 'react'
import Markdown, { type Components } from 'react-markdown'
import { MARKETPLACE, SKILLS_REPO, type FileNode, type Hook, type Plugin, type Rule, type Skill, type SkillsData } from '@/data/skills'
import skillsJson from '@/data/skills.json'
import { PageTransition } from '@/components/layout/PageTransition'
import { ClipReveal, Reveal } from '@/components/motion/Reveal'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { pageMeta } from '@/data/pageMeta'

const { commit, commitDate, plugins }: SkillsData = skillsJson
const skillCount = plugins.reduce((n, plugin) => n + plugin.skills.length, 0)

const repoLink = (path: string) => `${SKILLS_REPO}/tree/main/${path}`
const fileLink = (path: string) => `${SKILLS_REPO}/blob/main/${path}`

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
              {skillCount} skills in {plugins.length} plugins · updated {commitDate} ({commit})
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

        <div className="space-y-14 md:space-y-20">
          {plugins.map(plugin => (
            <PluginSection key={plugin.name} plugin={plugin} />
          ))}
        </div>
      </div>
    </PageTransition>
  )
}

// Each plugin installs on its own, so each has its own install command, run in
// Claude Code.
function PluginSection({ plugin }: { plugin: Plugin }) {
  const headingId = `plugin-${plugin.name}`
  return (
    <section id={plugin.name} aria-labelledby={headingId}>
      <h2 id={headingId} className="section-label mb-4">
        // {plugin.name}
      </h2>
      <div className="max-w-2xl">
        {plugin.description && <p className="text-text-muted leading-relaxed mb-4">{plugin.description}</p>}
        <CodeBlock
          text={`/plugin install ${plugin.name} --marketplace ${MARKETPLACE}`}
          copyLabel={`Copy the install command for ${plugin.name}`}
        />
      </div>
      {plugin.skills.length > 0 && (
        <PartList label="Skills">
          {plugin.skills.map(skill => (
            <SkillRow key={skill.name} skill={skill} />
          ))}
        </PartList>
      )}
      {plugin.hooks.length > 0 && (
        <PartList label="Hooks" note="Claude Code runs these itself at set points, whatever Claude decides.">
          {plugin.hooks.map(hook => (
            <HookRow key={hook.path} hook={hook} />
          ))}
        </PartList>
      )}
      {plugin.rules.length > 0 && (
        <PartList label="Rules" note={`Instructions for ~/.claude/rules. Plugins cannot load rules, so they are copied there by hand${plugin.skills.some(s => s.name === 'install-rules') ? ' with install-rules' : ''}.`}>
          {plugin.rules.map(rule => (
            <RuleRow key={rule.path} rule={rule} />
          ))}
        </PartList>
      )}
    </section>
  )
}

function PartList({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <div className="mt-8">
      <h3 className="mono uppercase tracking-wider text-text-muted">{label}</h3>
      {note && <p className="mt-1 max-w-2xl text-text-muted">{note}</p>}
      <ul className="mt-3 divide-y divide-border border-y border-border">{children}</ul>
    </div>
  )
}

const ROW = 'py-5 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8'

function PartLink({ href, name }: { href: string; name: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center break-words font-medium hover:underline underline-offset-4 md:min-h-0"
    >
      {name} ↗
    </a>
  )
}

function HookRow({ hook }: { hook: Hook }) {
  return (
    <li className={ROW}>
      <h4 className="min-w-0">
        <PartLink href={fileLink(hook.path)} name={hook.name} />
      </h4>
      <div className="min-w-0">
        {hook.summary && <p className="text-text-muted leading-relaxed">{hook.summary}</p>}
      </div>
    </li>
  )
}

// Rule files are written as markdown: short headings, bullet lists, inline code.
const RULE_MARKDOWN: Components = {
  h2: ({ children }) => <h5 className="mt-4 font-medium text-text">{children}</h5>,
  h3: ({ children }) => <h6 className="mt-3 font-medium text-text">{children}</h6>,
  p: ({ children }) => <p className="mt-2 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mt-2 list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="mt-2 list-decimal space-y-1 pl-5">{children}</ol>,
  code: ({ children }) => <code className="mono break-words text-text">{children}</code>,
}

function RuleRow({ rule }: { rule: Rule }) {
  return (
    <li className={ROW}>
      <h4 className="min-w-0">
        <PartLink href={fileLink(rule.path)} name={rule.name} />
      </h4>
      <div className="min-w-0">
        {rule.title && <p className="text-text-muted leading-relaxed">{rule.title}</p>}
        <details className="mt-1">
          <FoldSummary label="Text" of={rule.name} />
          <div className="mb-2 border-l border-border pl-4 text-text-muted">
            <Markdown components={RULE_MARKDOWN}>{rule.text}</Markdown>
          </div>
        </details>
      </div>
    </li>
  )
}

function SkillRow({ skill }: { skill: Skill }) {
  return (
    <li className={ROW}>
      <h4 className="min-w-0">
        <PartLink href={repoLink(skill.path)} name={skill.name} />
        {skill.userOnly && (
          <span className="mono mt-1 block text-text-muted" title="Claude does not start this skill on its own">
            Run by hand
          </span>
        )}
      </h4>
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

function CodeBlock({ text, copyLabel }: { text: string; copyLabel: string }) {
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
