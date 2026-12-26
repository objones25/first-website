import { useEffect, useRef, useState } from 'react'
import { lastWord, wordAt, type Span } from '@/lib/attention'
import type { Answer } from './types'
import { reducedMotion, useSeen } from './useSeen'

const DRAW_MS = 1800
// Narrower than this the words stack down the left, with the arcs beside them.
const STACKED_PX_MAX = 860
const FONT = "'Geist Variable', sans-serif"

type Layout = { across: boolean; width: number; height: number; size: number; axis: number; reach: number; spans: Span[]; mids: number[] }

// Places the words, and scales the arcs to the room there is. `axis` is the line the arcs hang from.
function place(ctx: CanvasRenderingContext2D, width: number, { tokens, prompt, steps }: Answer, marker: (i: number) => boolean): Layout {
  const line = (sizes: number[]) => {
    let from = 0
    return sizes.map(size => ({ from: (from += size) - size, size }))
  }
  if (width <= STACKED_PX_MAX) {
    const axis = 104
    const spans = line(tokens.map((_, i) => (marker(i) ? 9 : 27)))
    const height = spans.at(-1)!.from + 31
    return { across: false, width, height, size: 17, axis, reach: (width - axis - 12) / (height / 2), spans, mids: spans.map(s => s.from + s.size / 2) }
  }
  // Text width grows with its size, so measure once at 100px and fit. Markers are half size.
  ctx.font = `500 100px ${FONT}`
  const per_px = tokens.map((token, i) => (ctx.measureText(token.replace('\n', ' ')).width / 100) * (marker(i) ? 0.5 : 1))
  const size = Math.min(30, (width - 8) / per_px.reduce((a, b) => a + b))
  const spans = line(per_px.map(w => w * size))
  // A token carries the space before it, so its middle sits a little right of the span's.
  const mids = spans.map((s, i) => s.from + s.size / 2 + (tokens[i].startsWith(' ') ? size * 0.12 : 0))
  const half = (mids[prompt + steps.length - 1] - mids[0]) / 2
  const reach = Math.min(0.62, 330 / half)
  const axis = size * 1.5
  return { across: true, width, height: axis + half * reach + 14, size, axis, reach, spans, mids }
}

// A model's answer. Each arc is one attention head, from the word it looked at most to the word being written;
// the first layer draws the flattest arcs and the last the tallest. They draw once, together, then stay.
export function Attention({ answer }: { answer: Answer }) {
  const { tokens, question, prompt, steps } = answer
  const [canvas, seen] = useSeen<HTMLCanvasElement>()
  const written = tokens.slice(prompt, prompt + steps.length)
  const start = lastWord(written)
  const [picked, setPicked] = useState(start)
  const layout = useRef<Layout>(null)
  const drawn = useRef(0)
  const paint = useRef(() => {})

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    const marker = (i: number) => i < question[0] || (i >= question[1] && i < prompt)

    const arcs = (word: number, color: string, strength: number) => {
      const { across, axis, reach, mids } = layout.current!
      ctx.strokeStyle = color
      steps[word].forEach((heads, layer) => heads.forEach(([from, weight], head) => {
        const shown = Math.min(1, Math.max(0, drawn.current * 1.6 - (layer / steps[word].length) * 0.6))
        if (!shown) return
        const x = mids[from] + (head - (heads.length - 1) / 2) * 0.22
        const half = Math.abs(mids[prompt + word] - x) / 2
        const middle = (mids[prompt + word] + x) / 2
        const tall = (half * reach + 5) * (0.42 + (0.58 * (layer + head / heads.length)) / steps[word].length)
        ctx.globalAlpha = strength * (0.1 + 0.9 * weight)
        ctx.lineWidth = 0.4 + weight * 0.7
        ctx.beginPath()
        if (across) ctx.ellipse(middle, axis, half, tall, 0, 0, Math.PI * shown)
        else ctx.ellipse(axis, middle, tall, half, 0, Math.PI / 2, Math.PI / 2 - Math.PI * shown, true)
        ctx.stroke()
      }))
      ctx.globalAlpha = 1
    }

    paint.current = () => {
      if (!layout.current) return
      const { across, width, height, size, spans, mids } = layout.current
      // The page's colours, read off the fallback text inside the canvas because light-dark() means nothing to it.
      const [dim, red] = [...el.children].map(child => getComputedStyle(child).color)
      const ink = getComputedStyle(el).color
      ctx.clearRect(0, 0, width, height)
      steps.forEach((_, word) => word !== picked && arcs(word, ink, 0.3))
      arcs(picked, red, 1)
      tokens.forEach((token, i) => {
        ctx.fillStyle = marker(i) ? dim : i === prompt + picked ? red : ink
        ctx.font = `500 ${marker(i) ? size / 2 : size}px ${FONT}`
        if (across) ctx.fillText(token.replace('\n', ' '), spans[i].from, size)
        else if (!marker(i)) ctx.fillText(token.trim(), 0, mids[i] + size * 0.35)
      })
    }
    paint.current()

    const fit = () => {
      const width = el.parentElement!.clientWidth
      if (!width) return
      layout.current = place(ctx, width, answer, marker)
      const { height } = layout.current
      el.width = width * devicePixelRatio
      el.height = height * devicePixelRatio
      el.style.width = `${width}px`
      el.style.height = `${height}px`
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
      paint.current()
    }
    let width = layout.current?.width
    const watch = new ResizeObserver(() => {
      const next = el.parentElement!.clientWidth
      if (next === width) return
      width = next
      fit()
    })
    watch.observe(el.parentElement!)
    let current = true
    if (!layout.current) document.fonts.load(`500 30px ${FONT}`).then(() => current && fit())
    const theme = matchMedia('(prefers-color-scheme: dark)')
    const repaint = () => paint.current()
    theme.addEventListener('change', repaint)
    return () => {
      current = false
      watch.disconnect()
      theme.removeEventListener('change', repaint)
    }
  }, [answer, canvas, picked, prompt, question, steps, tokens])

  useEffect(() => {
    if (reducedMotion()) {
      drawn.current = 1
      paint.current()
      return
    }
    if (!seen) return
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / DRAW_MS))
      drawn.current = 1 - (1 - t) ** 3
      paint.current()
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen])

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!layout.current) return
    const { across, spans } = layout.current
    const box = e.currentTarget.getBoundingClientRect()
    const word = wordAt(spans.slice(0, prompt + steps.length), prompt, across ? e.clientX - box.left : e.clientY - box.top)
    setPicked(word ?? start)
  }
  const press = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!by) return
    e.preventDefault()
    setPicked(Math.min(steps.length - 1, Math.max(0, picked + by)))
  }
  const asked = tokens.slice(...question).join('').trim()
  const said = tokens.slice(prompt).join('').trim()
  // The canvas takes its width from this box, which has no padding of its own.
  return (
    <div>
      <canvas
        ref={canvas}
        className="attention"
        role="slider"
        tabIndex={0}
        aria-label={`Asked "${asked}", the model wrote "${said}" Word whose arcs are red`}
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={picked + 1}
        aria-valuetext={written[picked].trim()}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={e => e.pointerType === 'mouse' && setPicked(start)}
        onKeyDown={press}
      >
        <span className="dim">{asked}</span> <span className="acc">{said}</span>
      </canvas>
    </div>
  )
}
