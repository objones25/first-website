// The shapes scripts/extract-data.py writes to public/data.
export interface PokemonData {
  // The last step the map plays to.
  end: number
  // Step HM01 was first held (null if never), then [step, x, y] for each door or map edge gone through outdoors.
  games: [number | null, [number, number, number][]][]
  story: { steps: number[]; rows: [string, number[]][] }
}

// A row of the batch: [document, positions of text, positions of padding] for each document in it.
type BatchRow = [number, number, number][]

export interface LlmData {
  packing: { length: number; unpacked: BatchRow[]; packed: BatchRow[] }
  answers: { prompt: string; old: string; new: string }[]
}

export type QueryVersion = 'original' | 'untrained' | 'normal' | 'count_once'

export interface RetrievalCase {
  query: string
  // Rank of the relevant passage; null when it is not in the top 1,000.
  ranks: Record<QueryVersion, number | null>
  rewrites: Record<QueryVersion, string>
}

export interface MarginaliaData {
  areas: Record<string, string>
  topics: Record<string, string>
  // [area, topic, name] per insight
  ideas: [number, number, string][]
  links: [number, number][]
}
