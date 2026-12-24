import { useEffect, useState } from 'react'
import type { PokemonData } from './types'
import { reducedMotion, useSeen } from './useSeen'

const TICK_MS = 110

// Share of training episodes reaching each milestone, played from the first logged step to 400M.
export function Ladder({ story }: { story: PokemonData['story'] }) {
  const last = story.steps.length - 1
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [k, setK] = useState(() => (reducedMotion() ? last : 0))
  useEffect(() => {
    if (!seen || reducedMotion()) return
    let i = 0
    const id = setInterval(() => { setK(i); if (++i > last) clearInterval(id) }, TICK_MS)
    return () => clearInterval(id)
  }, [seen, last])
  return (
    <div ref={ref}>
      <div className="readout flush"><h3>Share of episodes reaching each milestone during training</h3><b>{Math.round(story.steps[k])}M steps</b></div>
      <div className="ladder">
        {story.rows.map(([name, rates]) => (
          <div key={name} className={`lrow${name === 'Gets HM01' ? ' hm' : ''}`}>
            <span>{name}</span>
            <div><i style={{ width: `${100 * rates[k]}%` }} /></div>
            <span>{Math.round(100 * rates[k])}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
