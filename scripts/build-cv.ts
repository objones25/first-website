// Builds cv/cv.tex into public/owen-jones-cv.pdf.
//
//   npm run cv
//
// Needs MacTeX (latexmk, pdflatex) and poppler (pdfinfo, pdftotext). Run by
// hand and commit the PDF: CI has no LaTeX. The PDF is copied into public/ only
// when it is one page and checkCv finds nothing private in its text, so a failed
// build leaves the last good PDF in place. Exits 1 on any failure.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkCv } from './cvCheck.ts'

const ROOT = join(import.meta.dirname, '..')
const SOURCE = join(ROOT, 'cv', 'cv.tex')
const OUTPUT = join(ROOT, 'public', 'owen-jones-cv.pdf')
const TOOL_TIMEOUT_MS = 120_000

class BuildError extends Error {}

function run(tool: string, args: string[]): string {
  try {
    return execFileSync(tool, args, { encoding: 'utf8', timeout: TOOL_TIMEOUT_MS, cwd: join(ROOT, 'cv') })
  } catch (error) {
    const e = error as NodeJS.ErrnoException & { stdout?: string }
    if (e.code === 'ENOENT') throw new BuildError(`${tool} not found: install MacTeX (latexmk) or poppler (pdfinfo, pdftotext)`)
    const log = (e.stdout ?? '').trim().split('\n').slice(-15).join('\n')
    throw new BuildError(`${tool} failed:\n${log || e.message}`)
  }
}

function build(dir: string): void {
  run('latexmk', ['-pdf', '-interaction=nonstopmode', '-halt-on-error', `-outdir=${dir}`, SOURCE])
  const pdf = join(dir, 'cv.pdf')
  const pages = Number(/^Pages:\s+(\d+)/m.exec(run('pdfinfo', [pdf]))?.[1] ?? 0)
  const problems = checkCv(run('pdftotext', ['-layout', pdf, '-']), pages)
  if (problems.length > 0) throw new BuildError(`Not copied to public/:\n${problems.map(p => `  - ${p}`).join('\n')}`)
  copyFileSync(pdf, OUTPUT)
  console.log(`Wrote ${OUTPUT} (1 page)`)
}

const dir = mkdtempSync(join(tmpdir(), 'cv-'))
try {
  build(dir)
} catch (error) {
  if (!(error instanceof BuildError)) throw error
  console.error(error.message)
  process.exitCode = 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
