import type { LlmData } from './types'
import { reducedMotion, useSeen } from './useSeen'

function Rows({ rows, length }: { rows: LlmData['packing']['packed']; length: number }) {
  return (
    <div className="rows">
      {rows.map((row, i) => (
        <div className="row" key={i}>
          {row.flatMap(([doc, text, pad]) => [
            <span key={`${doc}t`} className="seg" style={{ width: `${(100 * text) / length}%`, transitionDelay: `${i * 40}ms`, opacity: 0.55 + (0.45 * ((doc * 7) % 5)) / 4 }} />,
            pad > 0 && <span key={`${doc}p`} className="pad" style={{ width: `${(100 * pad) / length}%`, transitionDelay: `${i * 40 + 250}ms` }} />,
          ])}
        </div>
      ))}
    </div>
  )
}

// The first rows of a real batch from each run, filling in once they scroll into view.
export function Packing({ packing }: { packing: LlmData['packing'] }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref}>
      <div className={`pack${seen || reducedMotion() ? ' on' : ''}`}>
        <div><h3>First run <span>one document a row, padding after it</span></h3><Rows rows={packing.unpacked} length={packing.length} /></div>
        <div><h3>Second run <span>packed end to end</span></h3><Rows rows={packing.packed} length={packing.length} /></div>
      </div>
      <p className="note">The first {packing.unpacked.length} rows of a real batch from each run. Each row is {packing.length.toLocaleString()} positions; hatching is padding.</p>
    </div>
  )
}
