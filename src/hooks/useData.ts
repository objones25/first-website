import { useEffect, useState } from 'react'

export type Loaded<T> = { data: T; error?: undefined } | { data?: undefined; error?: string }

const TIMEOUT_MS = 20_000

// Loads one of the site's own files from public/data. The build id keeps a browser from pairing this
// build's code with the copy of the data it cached from the last one, which may have another shape.
export function useData<T>(name: string): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({})
  useEffect(() => {
    let current = true
    fetch(`/data/${name}.json?v=${__BUILD_ID__}`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<T>
      })
      .then(
        data => current && setState({ data }),
        (error: Error) => current && setState({ error: error.message }),
      )
    return () => {
      current = false
    }
  }, [name])
  return state
}
