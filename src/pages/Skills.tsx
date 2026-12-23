import { PageTransition } from '@/components/layout/PageTransition'
import { ClipReveal, Reveal } from '@/components/motion/Reveal'
import { plugins, TOOLKIT_REPO } from '@/data/skills'
import { pageMeta } from '@/data/pageMeta'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export default function Skills() {
  useDocumentMeta(pageMeta.skills.title, pageMeta.skills.description)

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-24">
        <ClipReveal as="h1" className="heading-lg mb-8">
          Claude Code skills
        </ClipReveal>

        <Reveal delay={0.08} className="max-w-2xl">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>
              I used to write my own skills. They were huge, with docs, scripts, tests and examples, and they were a
              pain to maintain. As the models got better, I needed them less.
            </p>
            <p>
              Now I use the built-in skills and the plugins below. I still{' '}
              <a
                href={TOOLKIT_REPO}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border-strong underline-offset-4 hover:decoration-text transition-colors duration-200"
              >
                experiment with my own
              </a>
              .
            </p>
          </div>

          <ul className="mt-10 divide-y divide-border border-y border-border">
            {plugins.map(plugin => (
              <li key={plugin.name}>
                <a
                  href={plugin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-11 flex-col py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="min-w-0 font-medium group-hover:underline underline-offset-4">{plugin.name} ↗</span>
                  <span className="min-w-0 text-text-muted">{plugin.what}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </PageTransition>
  )
}
