import { edits } from '@/lib/edits'
import type { Rewrite } from './types'
import { useSeen } from './useSeen'

const CARET = '\u2038'
const rank = (n: number | null) => n ?? 'not in the top 1,000'

// A pen line across one word, a little crooked, and on into the next word when that is cut too.
function Strike({ tilt, joined, delay_ms }: { tilt: number; joined: boolean; delay_ms: number }) {
  return (
    <svg className={joined ? 'joined' : undefined} viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" style={{ transitionDelay: `${delay_ms}ms` }}>
      <path d={`M0 ${5 + tilt}Q50 ${5 - tilt} 100 ${5 - tilt / 2}`} />
    </svg>
  )
}

function Row({ row }: { row: Rewrite }) {
  const [ref, seen] = useSeen<HTMLTableRowElement>()
  let strikes = 0
  let inserts = 0
  return (
    <tr ref={ref} className={seen ? 'on' : undefined}>
      <th scope="row">
        {edits(row.query, row.rewrite).map((edit, k) => {
          if ('keep' in edit) return <span key={k}>{edit.keep} </span>
          const put = edit.put.length > 0 && <ins style={{ transitionDelay: `${700 + inserts++ * 450}ms` }}>{edit.put.join(' ')}</ins>
          if (!edit.cut.length) return <span key={k}><span className="word caret"><span aria-hidden="true">{CARET}</span>{put}</span> </span>
          return edit.cut.map((word, i) => {
            const last = i === edit.cut.length - 1
            const n = strikes++
            return (
              <span key={`${k}-${i}`}>
                <span className="word"><del>{word}</del><Strike tilt={((n * 7 + word.length) % 5) - 2} joined={!last} delay_ms={300 + n * 200} />{last && put}</span>{' '}
              </span>
            )
          })
        })}
      </th>
      <td data-label="Rank as typed">{rank(row.before)}</td>
      <td data-label="Rank rewritten">{rank(row.after)}</td>
    </tr>
  )
}

// Real questions with the trained model's rewrite marked on them like a copy editor's corrections.
export function Rewrites({ rows }: { rows: Rewrite[] }) {
  return (
    <table className="edits">
      <thead><tr><th scope="col"><span className="sr-only">Question, with the model's changes</span></th><th scope="col">Rank as typed</th><th scope="col">Rank rewritten</th></tr></thead>
      <tbody>{rows.map(row => <Row key={row.query} row={row} />)}</tbody>
    </table>
  )
}
