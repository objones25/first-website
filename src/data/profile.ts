export interface ProfileLink {
  label: string
  href: string
}
// title is '' when the owner has not supplied one; consumers omit an empty title
export interface Course {
  code: string
  title: string
  role: 'Student' | 'TA'
  // Final grade from the transcript; absent until the term's grades are out.
  grade?: string
}
export interface Term {
  term: string
  // Term GPA from the transcript, e.g. '4.00'.
  gpa?: string
  courses: Course[]
}

export const profile = {
  name: 'Owen Jones',
  lead: "Computer science master's student at UC Santa Barbara.",
  seeking: 'Looking for forward-deployed engineering roles and summer 2027 internships',
  location: 'Santa Barbara, CA',
  email: 'objones@ucsb.edu',
  links: [
    { label: 'GitHub', href: 'https://github.com/objones25' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/owenbeckettjones/' },
  ] as ProfileLink[],
  // Set to undefined to hide every CV link.
  cvHref: '/owen-jones-cv.pdf' as string | undefined,
  terms: [
    {
      term: 'Fall 2026',
      gpa: '4.00',
      courses: [
        { code: 'CMPSC 291A', title: 'Information Retrieval', role: 'Student', grade: 'A' },
        { code: 'CMPSC 291K', title: 'Robot Learning', role: 'Student', grade: 'A+' },
        { code: 'CMPSC 279', title: 'Advanced Topics in Security', role: 'Student', grade: 'A' },
        { code: 'MATH 34B', title: 'Differential and Integral Calculus with Applications', role: 'TA' },
      ],
    },
    {
      term: 'Winter 2027',
      courses: [
        { code: 'CMPSC 211B', title: 'Numerical Simulation', role: 'Student' },
        { code: 'CMPSC 225', title: 'Information Theory', role: 'Student' },
        { code: 'CMPSC 270', title: 'Operating Systems', role: 'Student' },
        { code: 'CMPSC 595N', title: 'Research Seminar', role: 'Student' },
        { code: 'MATH 4B', title: 'Differential Equations', role: 'TA' },
      ],
    },
  ] as Term[],
}
