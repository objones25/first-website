// Where a token sits along the line of text, in pixels.
export type Span = { from: number; size: number }

// The last written token that is a word, so the drawing doesn't start on a full stop.
export const lastWord = (written: string[]) => written.findLastIndex(token => /\w/.test(token))

// The written token at a point along the text. Tokens before `prompt` are the question's.
export function wordAt(spans: Span[], prompt: number, along: number) {
  const i = spans.findIndex(({ from, size }) => along >= from && along < from + size)
  return i < prompt ? undefined : i - prompt
}
