export type Edit = { keep: string } | { cut: string[]; put: string[] }

const same = (a: string, b: string) => bare(a) === bare(b)
const bare = (word: string) => word.toLowerCase().replace(/\W/g, '')

// The word edits that turn one line into another: the longest run of words they share is kept,
// ignoring case and punctuation, and everything between is what was cut and put in its place.
export function edits(from: string, to: string): Edit[] {
  const a = from.split(' ')
  const b = to.split(' ')
  const shared = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      shared[i][j] = same(a[i], b[j]) ? shared[i + 1][j + 1] + 1 : Math.max(shared[i + 1][j], shared[i][j + 1])
    }
  }
  const out: Edit[] = []
  let cut: string[] = []
  let put: string[] = []
  const flush = () => {
    if (cut.length || put.length) out.push({ cut, put })
    cut = []
    put = []
  }
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && same(a[i], b[j])) {
      flush()
      out.push({ keep: a[i++] })
      j++
    } else if (j >= b.length || (i < a.length && shared[i + 1][j] >= shared[i][j + 1])) cut.push(a[i++])
    else put.push(b[j++])
  }
  flush()
  return out
}
