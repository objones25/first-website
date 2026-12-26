import { useEffect, useRef, useState } from 'react'
import type { PokemonData } from './types'
import { reducedMotion } from './useSeen'

// The box kanto.png covers, in the game's own steps; scripts/kanto.py draws the same one.
const X0 = 14
const Y0 = 84
const WIDTH = 380
const HEIGHT = 316
const PLAY_MS = 32_000
const TICK_MS = 80
// Matches the hero's breakpoint in index.css.
const SMALL_PX_MAX = 960
// The game in the footage beside the map.
const SHOWN = 0
// Ends at its x instead of starting there, so it never runs over the town.
const RIGHT_ANCHORED = 'Vermilion City'
// [name, x, y, and x, y on a small screen where it would not fit]
const PLACES: [string, number, number, number?, number?][] = [
  ['Pallet Town', 87, 322],
  ['Viridian City', 97, 262],
  ['Pewter City', 58, 128],
  ['Mt. Moon', 150, 112],
  ['Cerulean City', 277, 118],
  [RIGHT_ANCHORED, 230, 276],
  ['S.S. Anne', 262, 301, 180, 306],
]

type Box = { small: boolean; scale: number; left: number; top: number }

// Fits Pallet Town to the S.S. Anne on screen, clear of the text on its left when there is room for both.
// The gutter and the text's 400px are --gutter and .intro in index.css; Pewter City's label is the map's leftmost.
function fit(width: number, height: number): Box {
  if (width <= SMALL_PX_MAX) {
    const scale = width / 304
    return { small: true, scale, left: -38 * scale, top: 10 }
  }
  const gutter = Math.max(24, width / 2 - 596)
  const right = width - Math.max(0, (width - 1480) / 4)
  const scale = Math.min((height - 8) / 256, (right - gutter - 412) / 294)
  return { small: false, scale, left: right - 338 * scale, top: 8 }
}

// 64 recorded games crossing Kanto. Each dot stands at the last door or map edge its game went through.
export function KantoMap({ data }: { data: PokemonData }) {
  const stage = useRef<HTMLDivElement>(null)
  const dots = useRef<(HTMLElement | null)[]>([])
  const [box, setBox] = useState<Box | null>(null)
  const [held, setHeld] = useState(0)
  const [run, setRun] = useState(0)
  const ready = box !== null

  useEffect(() => {
    const el = stage.current!
    const watch = new ResizeObserver(() => setBox(fit(el.clientWidth, el.clientHeight)))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (!ready) return
    // Games at the same door spread in a small spiral, each keeping its spot while it stays.
    const spots = new Map<string, Set<number>>()
    const at: ({ key: string; spot: number } | undefined)[] = []
    const draw = (step: number) => {
      let got = 0
      data.games.forEach(([hm01, walk], i) => {
        const dot = dots.current[i]!
        const [, x, y] = walk.findLast(stop => stop[0] <= step)!
        const key = `${x},${y}`
        const old = at[i]
        if (old?.key !== key) {
          if (old) spots.get(old.key)!.delete(old.spot)
          const used = spots.get(key) ?? new Set<number>()
          let spot = 0
          while (used.has(spot)) spot++
          spots.set(key, used.add(spot))
          at[i] = { key, spot }
          dot.style.setProperty('--x', String(x + 0.5 - X0))
          dot.style.setProperty('--y', String(y + 0.5 - Y0))
          dot.style.setProperty('--dx', String(Math.sqrt(spot) * Math.cos(spot * 2.4)))
          dot.style.setProperty('--dy', String(Math.sqrt(spot) * Math.sin(spot * 2.4)))
        }
        const has = hm01 !== null && hm01 <= step
        dot.classList.toggle('got', has)
        if (has) got++
      })
      setHeld(got)
    }
    if (reducedMotion()) return draw(data.end)
    draw(0)
    const t0 = performance.now()
    const timer = setInterval(() => {
      const step = Math.min(data.end, (data.end * (performance.now() - t0)) / PLAY_MS)
      draw(step)
      if (step === data.end) clearInterval(timer)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [data, run, ready])

  const total = data.games.filter(([hm01]) => hm01 !== null).length
  return (
    <>
      <div
        ref={stage}
        className="kanto"
        role="img"
        aria-label={`Map of Kanto. ${data.games.length} games start in Pallet Town and ${total} of them get HM01 on the S.S. Anne, south of Vermilion City.`}
        style={box ? ({ '--scale': `${box.scale}px`, '--left': `${box.left}px`, '--top': `${box.top}px` } as React.CSSProperties) : { visibility: 'hidden' }}
      >
        <div className="land" style={{ width: `calc(${WIDTH} * var(--scale))`, height: `calc(${HEIGHT} * var(--scale))` }} />
        {PLACES.map(([name, x, y, smallX = x, smallY = y]) => (
          <b
            key={name}
            style={{
              transform: name === RIGHT_ANCHORED ? 'translateX(-100%)' : undefined,
              left: `calc(var(--left) + ${(box?.small ? smallX : x) - X0} * var(--scale))`,
              top: `calc(var(--top) + ${(box?.small ? smallY : y) - Y0} * var(--scale) - 11px)`,
            }}
          >
            {name}
            {name === 'S.S. Anne' && <span><span className="acc">{held}</span> of {data.games.length} have HM01</span>}
          </b>
        ))}
        {/* Drawn once the scale is known, at the start, so they don't fly in from the corner. */}
        {ready && data.games.map(([, [[, x, y]]], i) => (
          <i
            key={i}
            ref={el => { dots.current[i] = el }}
            className={i === SHOWN ? 'shown' : undefined}
            style={{ '--x': x + 0.5 - X0, '--y': y + 0.5 - Y0, '--dx': 0, '--dy': 0 } as React.CSSProperties}
          />
        ))}
      </div>
      <button type="button" className="text-button replay" onClick={() => setRun(n => n + 1)}>Replay the map</button>
    </>
  )
}
