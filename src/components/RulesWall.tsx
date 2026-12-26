import { useEffect, useRef, useState } from 'react'
import { oldRules } from '@/data/oldRules'
import { packWall, type WallWord } from '@/lib/wall'
import { reducedMotion, useSeen } from './home/useSeen'

const READ_MS = 2500
const CLEAR_MS = 3200
const LINE_PX = 13
const STACKED_PX_MAX = 600
const FAMILY = "'Geist Variable', sans-serif"
const RULE_FONT = `700 13px ${FAMILY}`
const ARCHIVE = 'https://github.com/objones25/claude-code-toolkit/tree/archive'

type Layout = { width: number; height: number; size: number; lead: number; lines: string[]; words: WallWord[] }

function place(ctx: CanvasRenderingContext2D, width: number): Layout {
  const stacked = width < STACKED_PX_MAX
  const lines = stacked ? ['Fix', 'it'] : ['Fix it']
  ctx.font = `900 100px ${FAMILY}`
  ctx.letterSpacing = '-3.5px'
  const size = ((width * 0.95) / Math.max(...lines.map(line => ctx.measureText(line).width))) * 100
  ctx.letterSpacing = '0px'
  const lead = size * (stacked ? 0.9 : 0.84)
  const height = Math.round((lead * lines.length + size * 0.1) / LINE_PX) * LINE_PX
  ctx.font = RULE_FONT
  const words = packWall(oldRules, word => ctx.measureText(word).width, { width, height, line: LINE_PX, space: ctx.measureText(' ').width })
  return { width, height, size, lead, lines, words }
}

function letters(ctx: CanvasRenderingContext2D, { width, size, lead, lines }: Layout) {
  ctx.font = `900 ${size}px ${FAMILY}`
  ctx.letterSpacing = `${-size * 0.035}px`
  lines.forEach((line, i) => ctx.fillText(line, width * 0.02, size * 0.8 + i * lead))
  ctx.letterSpacing = '0px'
}

// A request that can only be read as the gap in a wall of old rules, until the rules clear and it stands alone.
export function RulesWall() {
  const [canvas, seen] = useSeen<HTMLCanvasElement>(0.6)
  const [cleared, setCleared] = useState(false)
  const touched = useRef(false)
  const gone = useRef(0)
  const paint = useRef(() => {})

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    // The letters are cut out of the rules on a canvas of their own, so that they can then fade in underneath.
    const wall = document.createElement('canvas')
    const cut = wall.getContext('2d')!
    let layout: Layout | undefined

    paint.current = () => {
      if (!layout) return
      const { width, height, words } = layout
      const ink = getComputedStyle(el).color
      cut.clearRect(0, 0, width, height)
      cut.fillStyle = ink
      cut.font = RULE_FONT
      for (const { word, x, y, turn } of words) {
        cut.globalAlpha = 1 - Math.min(1, Math.max(0, (gone.current - turn * 0.75) / 0.12))
        if (cut.globalAlpha) cut.fillText(word, x, y - 3)
      }
      cut.globalAlpha = 1
      cut.globalCompositeOperation = 'destination-out'
      letters(cut, layout)
      cut.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(wall, 0, 0, width, height)
      ctx.globalAlpha = Math.max(0, (gone.current - 0.55) / 0.45)
      ctx.fillStyle = ink
      if (ctx.globalAlpha) letters(ctx, layout)
      ctx.globalAlpha = 1
    }

    const fit = () => {
      const width = el.parentElement!.clientWidth
      if (!width || width === layout?.width) return
      layout = place(ctx, width)
      for (const c of [el, wall]) {
        c.width = width * devicePixelRatio
        c.height = layout.height * devicePixelRatio
        c.getContext('2d')!.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
      }
      el.style.height = `${layout.height}px`
      paint.current()
    }
    const watch = new ResizeObserver(fit)
    let current = true
    document.fonts.load(RULE_FONT).then(() => current && watch.observe(el.parentElement!))
    const theme = matchMedia('(prefers-color-scheme: dark)')
    const repaint = () => paint.current()
    theme.addEventListener('change', repaint)
    return () => {
      current = false
      watch.disconnect()
      theme.removeEventListener('change', repaint)
    }
  }, [canvas])

  useEffect(() => {
    if (!seen || reducedMotion()) return
    const timer = setTimeout(() => touched.current || setCleared(true), READ_MS)
    return () => clearTimeout(timer)
  }, [seen])

  useEffect(() => {
    const from = gone.current
    const to = cleared ? 1 : 0
    if (from === to) return
    if (reducedMotion()) {
      gone.current = to
      paint.current()
      return
    }
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / CLEAR_MS))
      gone.current = from + (to - from) * t
      paint.current()
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [cleared])

  // The canvas takes its width from this box, which has no padding of its own.
  return (
    <div>
      <canvas
        ref={canvas}
        className="wall"
        role="img"
        aria-label="The words “Fix it”, first readable only as the gap in a wall of rules from my old skills, then standing alone once the rules are gone."
      />
      <div className="wall-foot dim">
        <p>
          The rules are from three skills I used to run: <a href={`${ARCHIVE}/archive/pytest-expert`}>testing</a>,{' '}
          <a href={`${ARCHIVE}/plugins/objones-core/skills/negative-space-programming`}>negative space programming</a> and{' '}
          <a href={`${ARCHIVE}/plugins/objones-core/skills/design-patterns-expert`}>design patterns</a>.
        </p>
        <button type="button" onClick={() => { touched.current = true; setCleared(!cleared) }}>
          {cleared ? 'Put the rules back' : 'Clear the rules'}
        </button>
      </div>
    </div>
  )
}
