import { Courses } from '@/components/Courses'
import { RulesWall } from '@/components/RulesWall'
import { pageMeta } from '@/data/pageMeta'
import { profile } from '@/data/profile'
import { plugins } from '@/data/skills'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export default function About() {
  useDocumentMeta(pageMeta.about)
  return (
    <>
      <div className="wrap page about">
        <img
          src="/profile/owen.jpg"
          alt="Owen Jones, smiling, in glasses and a dark polo shirt, with a sunlit mountain behind him."
          width={640}
          height={800}
        />
        <div className="text">
          <h1>I'm always building something</h1>
          <p>
            A lot of it is for me, like <a href="/#marginalia">Marginalia</a>, an app I made to get the ideas out of
            years of notes without rereading them all. An agent does the reading, and I keep tinkering with how it
            works. I added a diagnostics page to see what it spends its time on and where it could be more efficient. A
            small, cheap model makes its simpler decisions because they don't need an expensive one.
          </p>
          <p>
            I've also worked on making the ideas easier to understand. Some of them only made sense to me as a picture,
            which is why the app draws graphs and diagrams, and I can ask it to explain anything I'm stuck on. All of it
            is laid out as a brain that was hard to find my way around until I added a way to zoom in on a topic and go
            back.
          </p>
          <p>
            I'd like to work with clients the same way, by seeing how they use what I build and continuing to improve
            it.
          </p>
          <p>
            I'm a computer science master's student at UC Santa Barbara with a math degree from UCLA. I'm looking for
            forward-deployed engineering roles and summer 2027 internships.
          </p>
          <p className="links">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {profile.cvHref && <a href={profile.cvHref}>CV (PDF)</a>}
            {profile.links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
          </p>
          <p className="dim">Outside work I train for Hyrox and DEKA, run, swim, surf and cook.</p>
        </div>
      </div>

      <section aria-labelledby="courses"><div className="wrap">
        <h2 id="courses" className="gap-bottom">Coursework and teaching</h2>
        <Courses />
      </div></section>

      <section aria-labelledby="tools"><div className="wrap">
        <h2 id="tools">How I use Claude Code</h2>
        <RulesWall />
        <div className="prose">
          <p>
            Claude used to make a lot of mistakes, so I wrote rules to stop them before they happened. I had skills for
            how to test, how to structure code and what code should never do, with scripts and hooks to check that
            Claude followed them. The code came out right, but I had to micromanage everything.
          </p>
          <p>
            Now I treat Claude more like an employee. I can have five sessions open and go back and forth between them.
            When one gets something wrong I correct it, turn that into a rule or a skill if it will come up again, and
            have it redo the task.
          </p>
          <p className="dim">
            The models keep changing, so I keep changing how I work with them. Some of what I've learned from:{' '}
            <a href="https://www.youtube.com/watch?v=vlfCjWuv4es">Lydia Hallie on rethinking Claude Code best practices</a>,{' '}
            <a href="https://www.youtube.com/watch?v=3wCkFtIz88g">Nick Saraev on how Andrej Karpathy uses AI</a>, and
            RoboNuggets on <a href="https://www.youtube.com/watch?v=VQyYzLJ6xos">writing skills</a> and{' '}
            <a href="https://www.youtube.com/watch?v=wVt6a_r-t-k">refining them</a>.
          </p>
          <p className="dim">These are the plugins I have switched on:</p>
        </div>
        <div className="earlier gap-top">
          {plugins.map(plugin => <a key={plugin.name} href={plugin.href}><b>{plugin.name}</b><span>{plugin.what}</span></a>)}
        </div>
      </div></section>
    </>
  )
}
