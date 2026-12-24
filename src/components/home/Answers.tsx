import { useEffect, useState } from 'react'
import type { LlmData } from './types'
import { reducedMotion, useSeen } from './useSeen'

const CHAR_MS = 18

// Both chat models' recorded answers to one prompt, typed out side by side.
export function Answers({ answers }: { answers: LlmData['answers'] }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [pick, setPick] = useState(0)
  const [shown, setShown] = useState(0)
  const { old, new: next } = answers[pick]
  const full = Math.max(old.length, next.length)
  useEffect(() => {
    if (!seen) return
    if (reducedMotion()) { setShown(full); return }
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const c = Math.floor((now - t0) / CHAR_MS)
      setShown(c)
      if (c < full) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, pick, full])
  return (
    <div ref={ref}>
      <h3 className="gap-top">Same prompt, both chat models</h3>
      <div className="chips">
        {answers.map((a, i) => (
          <button key={a.prompt} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>{a.prompt}</button>
        ))}
      </div>
      <div className="answers" aria-live="polite">
        <div><h3 className="dim">First model</h3><p>{old.slice(0, shown)}</p></div>
        <div><h3 className="dim">Second model</h3><p>{next.slice(0, shown)}</p></div>
      </div>
    </div>
  )
}
