import { useState } from 'react'
import type { ProjectPaper } from '@/types'

// The PDF in the browser's own viewer on a wide screen. A phone gets page 1 as
// a picture that opens the PDF. Only one is rendered, because a frame hidden
// with CSS still downloads the whole PDF.
export function PaperBlock({ paper }: { paper: ProjectPaper }) {
  const [wide] = useState(() => window.matchMedia('(min-width: 48rem)').matches)

  if (wide) {
    // Opens at page width with the thumbnail panel closed. Viewers that do not
    // know these settings ignore them.
    return <iframe src={`${paper.src}#navpanes=0&view=FitH`} title={paper.title} className="h-[85vh] w-full border border-border" />
  }

  return (
    <a href={paper.src} target="_blank" rel="noopener noreferrer" className="block">
      <img src={paper.cover} alt={`First page of "${paper.title}"`} className="w-full border border-border" />
      <span className="mono flex min-h-11 items-center text-text-muted">
        Open the PDF ({paper.pages} pages) ↗
      </span>
    </a>
  )
}
