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
          <h1>About</h1>
          <p>
            I'm a first-year CS master's student at UC Santa Barbara, with an applied math degree from UCLA. Most of
            what I build is reinforcement learning: the largest project here is a PPO agent for Pokemon Red, where
            nine training runs went into working out what each reward term taught the agent. I'm building an SO-101
            arm next, to start on imitation learning with real hardware.
          </p>
          <p>{profile.seeking}. {profile.location}.</p>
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
        <div className="terms">
          {profile.terms.map(({ term, gpa, courses }) => (
            <table key={term}>
              <caption>{term}{gpa && <span className="dim"> · GPA {gpa}</span>}</caption>
              <thead><tr><th>Code</th><th>Course</th><th className="num">Grade</th></tr></thead>
              <tbody>
                {courses.map(course => (
                  <tr key={course.code}>
                    <td className="nowrap">{course.code}</td>
                    <td>{course.title}</td>
                    <td className="num">{course.role === 'TA' ? 'TA' : (course.grade ?? '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      </div></section>

      <section aria-labelledby="tools"><div className="wrap">
        <h2 id="tools">How I use Claude Code</h2>
        <p className="dim prose gap-top">
          My own plugin holds many small skills, one per job, each made from a session that went well and fixed when
          it falls short, with no benchmarks. Rules that must hold every time live in hooks, not in instructions.
          These are the plugins I have switched on:
        </p>
        <div className="earlier gap-top">
          {plugins.map(plugin => <a key={plugin.href} href={plugin.href}><b>{plugin.name}</b><span>{plugin.what}</span></a>)}
        </div>
      </div></section>
    </>
  )
}
