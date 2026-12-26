import { useLayoutEffect, useRef } from 'react'
import { profile } from '@/data/profile'
import { titleLines } from '@/lib/titleLines'

// The empty space beside the first and last letter, as a share of the type size.
const SIDE_SPACE_EM = 0.07
const LETTER_WIDTH_EM = 0.52

// Each line is as large as its column allows. The size is a share of the column's width, so it is measured once per font.
function fit(line: HTMLElement) {
  const size = parseFloat(getComputedStyle(line).fontSize)
  line.style.fontSize = `${100 / (line.getBoundingClientRect().width / size - SIDE_SPACE_EM)}cqi`
}

export function Courses() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fitAll = () => ref.current?.querySelectorAll<HTMLElement>('.course-name span').forEach(fit)
    fitAll()
    document.fonts.addEventListener('loadingdone', fitAll)
    return () => document.fonts.removeEventListener('loadingdone', fitAll)
  }, [])

  return (
    <div className="terms" ref={ref}>
      {profile.terms.map(({ term, gpa, courses }) => (
        // Outlined until the term has its grades.
        <div key={term} className={gpa ? 'term' : 'term ahead'}>
          <h3>{term}{gpa && <span className="dim"> · GPA {gpa}</span>}</h3>
          <ul>
            {courses.map(course => (
              <li key={course.code}>
                <div className="course-meta"><span className="dim">{course.code}</span><b>{course.role === 'TA' ? 'TA' : course.grade}</b></div>
                <div className="course-name">
                  {titleLines(course.title).map(line => (
                    <span key={line} style={{ fontSize: `${100 / (line.length * LETTER_WIDTH_EM)}cqi` }}>{line} </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
