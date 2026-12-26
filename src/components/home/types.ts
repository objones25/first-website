// The shapes scripts/extract-data.py and scripts/attention.py write to public/data.
export interface PokemonData {
  // The last step the map plays to.
  end: number
  // Step HM01 was first held (null if never), then [step, x, y] for each door or map edge gone through outdoors.
  games: [number | null, [number, number, number][]][]
  story: { steps: number[]; rows: [string, number[]][] }
}

// One model's answer to one question, and what it looked at to write it.
export interface Answer {
  tokens: string[]
  // First and last + 1 token of the question itself; the other tokens before `prompt` are chat markers.
  question: [number, number]
  prompt: number
  // For each written token, then each layer, then each head: [the token it looked at most, how strongly]
  steps: [number, number][][][]
}

export interface LlmData { first: Answer; second: Answer }

// Ranks of the one relevant passage; null when it is not in the top 1,000.
export interface Rewrite { query: string; rewrite: string; before: number | null; after: number | null }

export interface MarginaliaData {
  areas: Record<string, string>
  topics: Record<string, string>
  // [area, topic, name] per insight
  ideas: [number, number, string][]
  links: [number, number][]
}
