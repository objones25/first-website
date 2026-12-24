import { useState } from 'react'
import type { QueryVersion, RetrievalCase } from './types'
import { useSeen } from './useSeen'

const VERSIONS: [QueryVersion, string][] = [
  ['original', 'Original query'],
  ['untrained', 'Untrained Qwen 3B'],
  ['normal', 'After PPO, standard BM25'],
  ['count_once', 'After PPO, count-once BM25'],
]
const RANK_MAX = 1000
const REWARDED_RANK_MAX = 10

// Rank 1 at the left edge, 1,000 at the right, on a log scale; past the edge when not in the top 1,000.
const left = (rank: number | null) => (rank ? (Math.log10(rank) / Math.log10(RANK_MAX)) * 100 : 104)

export function Ranks({ cases }: { cases: RetrievalCase[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [pick, setPick] = useState(0)
  const c = cases[pick]
  return (
    <div ref={ref}>
      <div className="chips flush">
        {cases.map((q, i) => (
          <button key={q.query} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>{q.query}</button>
        ))}
      </div>
      <div className="lanes">
        {VERSIONS.map(([key, label], k) => {
          const rank = c.ranks[key]
          return (
            <div className="lane" key={key}>
              <h3>{label}</h3>
              <div className="rw">{key === 'original' ? `"${c.rewrites[key]}"` : c.rewrites[key]}</div>
              <div className="track">
                <i
                  className={rank !== null && rank <= REWARDED_RANK_MAX ? 'top' : ''}
                  style={{ left: `${seen ? left(rank) : 104}%`, transitionDelay: `${k * 0.25}s` }}
                />
                <span className="sr-only">{rank ? `rank ${rank}` : 'not in the top 1,000'}</span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="axis" aria-hidden="true"><span>rank 1</span><span>10</span><span>100</span><span>1,000</span></div>
      <p className="note">Where the one relevant passage ranks for each version of the query. Only the top 10 earns reward. Off the right edge means it is not in the top 1,000.</p>
    </div>
  )
}
