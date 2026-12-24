import { useEffect, useRef, useState } from 'react'
import { makeBrain, type BrainName } from '@/brain/brain.js'
import { makeMoves } from '@/brain/moves.js'
import type { MarginaliaData } from './types'

const AREA_NAMES_MAX = 14
const AREA_BUTTONS_MAX = 12

type Page = { kind: 'area' | 'topic' | 'idea'; id: string } | null

const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
// The brain's labels are links like #area-3; read one back into a page.
const parse = (href: string | null): Page => {
  const m = href?.match(/#(area|topic|idea)-(\d+)$/)
  return m ? { kind: m[1] as 'area' | 'topic' | 'idea', id: m[2] } : null
}

// Marginalia's insights as the brain-map skill's turning brain: each circle one insight placed by
// area and topic, each fibre a link the app found. The buttons beside it turn it to an area.
export function MarginaliaBrain({ data }: { data: MarginaliaData }) {
  const stage = useRef<HTMLDivElement>(null)
  const go = useRef<(p: Page) => void>(() => {})
  const [areas, setAreas] = useState<[number, string][]>([])

  useEffect(() => {
    const root = stage.current!
    const [canvas, labels, controls] = [root.querySelector('canvas')!, root.querySelector<HTMLElement>('.labels')!, root.querySelector<HTMLElement>('.moves')!]
    const nodes = data.ideas.map(([area, topic], i) => ({ id: String(i), area, topic }))
    const links = data.links.map(([a, b]) => ({ src: String(a), dst: String(b) }))
    const name: BrainName = l =>
      l.idea !== undefined ? { text: esc(data.ideas[+l.idea][2] || data.topics[data.ideas[+l.idea][1]] || ''), href: `#idea-${l.idea}` }
        : l.topic !== undefined ? { text: esc(data.topics[l.topic] || ''), href: `#topic-${l.topic}` }
          : { text: esc(data.areas[l.area!] || ''), href: `#area-${l.area}` }
    const size = new Map<number, number>()
    for (const [a] of data.ideas) size.set(a, (size.get(a) ?? 0) + 1)
    const big = [...size.keys()].sort((a, b) => size.get(b)! - size.get(a)!)
    setAreas(big.slice(0, AREA_BUTTONS_MAX).map(a => [a, data.areas[a]]))

    let page: Page = null
    const moves = makeMoves(controls, name, () => page === null, () => go.current(null))
    const brain = makeBrain(canvas, labels, nodes, links, { pick: id => go.current(id ? { kind: 'idea', id } : null), hover: () => {}, name, moved: moves.moved, controls: moves.box })
    const draw = () => {
      brain.labels(page?.kind === 'idea' ? [{ idea: page.id, ...name({ idea: page.id }) }] : big.slice(0, AREA_NAMES_MAX).map(area => ({ area, ...name({ area }) })))
      if (!page) brain.look(null)
      else if (page.kind === 'idea') brain.focus(page.id)
      else if (page.kind === 'area') brain.look({ area: +page.id, close: true })
      else brain.look({ topic: +page.id, area: data.ideas.find(q => q[1] === +page!.id)![0], close: true })
    }
    go.current = p => { page = p; moves.shown() }
    moves.start(brain, draw)
    // Labels are links so they can be focused; follow them here instead of changing the address.
    const follow = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a')
      if (!a) return
      e.preventDefault()
      go.current(parse(a.getAttribute('href')))
    }
    root.addEventListener('click', follow)
    return () => root.removeEventListener('click', follow)
  }, [data])

  return (
    <>
      <div className="areas">
        {areas.map(([id, label]) => (
          <button key={id} type="button" onClick={() => { go.current({ kind: 'area', id: String(id) }); stage.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }}>{label}</button>
        ))}
      </div>
      <div ref={stage} className="stage" tabIndex={0} role="group" aria-label="Brain of insights. Arrow keys turn it, plus and minus zoom, 0 shows all of it.">
        <canvas aria-hidden="true" />
        <div className="labels" aria-hidden="true" />
        <div className="moves" role="group" aria-label="Move around" />
      </div>
    </>
  )
}
