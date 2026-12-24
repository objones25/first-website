import { useEffect, useRef, useState } from 'react'
import type { PokemonData } from './types'

const END_STEP = 40_000
const RACE_MS = 32_000
const TRAIL_DOORS = 12
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// 64 copies of the final policy walking Kanto at once: each line joins the doors one game walked
// through, faint for the whole route and darker for its latest doors. A game turns red once it has HM01.
export function Race({ data }: { data: PokemonData }) {
  const map = useRef<HTMLCanvasElement>(null)
  const strip = useRef<HTMLCanvasElement>(null)
  const [step, setStep] = useState(0)
  const [held, setHeld] = useState(0)
  const [run, setRun] = useState(0)

  useEffect(() => {
    const cv = map.current!, sc = strip.current!
    const xs = data.tiles.map(t => t[0]), ys = data.tiles.map(t => t[1])
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const hm = data.seeds.map(s => s[0]).filter((h): h is number => h !== null).sort((a, b) => a - b)
    const t0 = performance.now()
    let raf = 0
    const draw = (now: number) => {
      const css = getComputedStyle(cv), ink = css.color, acc = css.getPropertyValue('--acc').trim()
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr)
      const g = cv.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const s = Math.min((r.width - 24) / (x1 - x0), (r.height - 24) / (y1 - y0))
      const ox = (r.width - (x1 - x0) * s) / 2, oy = (r.height - (y1 - y0) * s) / 2
      const P = (x: number, y: number): [number, number] => [ox + (x - x0) * s, oy + (y - y0) * s]
      const at = still() ? END_STEP : Math.min(END_STEP, (END_STEP * (now - t0)) / RACE_MS)
      g.fillStyle = ink; g.globalAlpha = 0.13
      for (const [x, y] of data.tiles) { const [a, b] = P(x, y); g.fillRect(a - 0.8, b - 0.8, 1.6, 1.6) }
      g.globalAlpha = 0.55; g.font = '13px Geist Variable, sans-serif'
      for (const [n, x, y] of data.towns) { const [a, b] = P(x, y); g.fillText(n, a + 8, b - 6) }
      let got = 0
      const heads: [[number, number], boolean][] = []
      g.lineWidth = 1; g.strokeStyle = ink
      for (const [h, doors] of data.seeds) {
        const pts = doors.filter(d => d[0] <= at).map(d => P(d[1], d[2]))
        if (!pts.length) continue
        const line = (from: number, alpha: number) => {
          g.globalAlpha = alpha; g.beginPath()
          pts.slice(from).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)))
          g.stroke()
        }
        line(0, 0.05)
        line(Math.max(0, pts.length - TRAIL_DOORS), 0.4)
        const has = h !== null && h <= at
        heads.push([pts[pts.length - 1], has])
        if (has) got++
      }
      g.globalAlpha = 1
      for (const [[x, y], has] of heads) { g.fillStyle = has ? acc : ink; g.beginPath(); g.arc(x, y, has ? 3.2 : 2.4, 0, 7); g.fill() }
      setStep(Math.round(at)); setHeld(got)

      const w = sc.getBoundingClientRect().width
      sc.width = w * dpr; sc.height = 56 * dpr
      const q = sc.getContext('2d')!
      q.setTransform(dpr, 0, 0, dpr, 0, 0)
      q.fillStyle = ink; q.globalAlpha = 0.25; q.fillRect(0, 40, w, 1); q.globalAlpha = 1
      q.fillStyle = acc
      for (const h of hm) if (h <= at) q.fillRect((h / END_STEP) * w - 0.75, 14, 1.5, 24)
      q.fillStyle = ink; q.globalAlpha = 0.6; q.font = '13px Geist Variable, sans-serif'
      q.fillText('step 0', 0, 55)
      const e = END_STEP.toLocaleString(); q.fillText(e, w - q.measureText(e).width, 55)
      if (at < END_STEP) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    const ro = new ResizeObserver(() => requestAnimationFrame(t => { if (still()) draw(t) }))
    ro.observe(cv)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [data, run])

  return (
    <div>
      <div className="race"><canvas ref={map} aria-label="64 copies of a Pokemon Red agent moving across the map of Kanto" role="img" /></div>
      <div className="readout">
        <span>64 copies of my Pokemon Red agent, same policy, different luck</span>
        <span><b>Step {step.toLocaleString()}</b> · <b className="acc">{held}</b> of 64 have HM01</span>
      </div>
      <canvas ref={strip} className="strip" aria-hidden="true" />
      <p className="note">
        Each tick is the step one copy got HM01.{' '}
        <button type="button" className="small-button" onClick={() => setRun(n => n + 1)}>Replay</button>
      </p>
    </div>
  )
}
