const LINE_CHARS_MAX = 32

export function titleLines(title: string): string[] {
  const spaces = [...title.matchAll(/ /g)].map(match => match.index)
  if (title.length <= LINE_CHARS_MAX || !spaces.length) return [title]
  const middle = title.length / 2
  const cut = spaces.reduce((best, at) => (Math.abs(at - middle) < Math.abs(best - middle) ? at : best))
  return [title.slice(0, cut), title.slice(cut + 1)]
}
