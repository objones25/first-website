// Checks the text of the built CV before it is copied into public/, where it is
// served to anyone. Pure, so it is tested without LaTeX (scripts/cvCheck.test.ts).

export const ALLOWED_EMAIL = 'objones@ucsb.edu'

const PHONE = /(?:\+1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g
// Student and ID numbers are long digit runs; nothing true on the CV is.
const LONG_DIGITS = /\d{7,}/g
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g

export function checkCv(text: string, pages: number): string[] {
  const problems: string[] = []
  if (pages !== 1) problems.push(`the CV is ${pages} pages; it must be exactly 1`)

  for (const match of text.matchAll(PHONE)) problems.push(`phone number: ${match[0]}`)
  for (const match of text.matchAll(LONG_DIGITS)) problems.push(`long digit run (an ID?): ${match[0]}`)

  // pdftotext can break a long address after "@" or a dot; join those breaks
  // only, so an address at the end of a line is not glued to the next line.
  const joined = text.replace(/([@.])\s*\n\s*/g, '$1')
  for (const match of joined.matchAll(EMAIL)) {
    if (match[0].toLowerCase() !== ALLOWED_EMAIL) problems.push(`email other than ${ALLOWED_EMAIL}: ${match[0]}`)
  }
  return problems
}
