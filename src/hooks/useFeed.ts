import { useEffect, useState } from 'react'
import { isFeed, type Feed } from '@/lib/feed'

export type FeedState = { status: 'loading' | 'off' | 'empty' | 'failed' } | { status: 'ready'; feed: Feed }

const TIMEOUT_MS = 8000

export function useFeed(): FeedState {
  const url = import.meta.env.VITE_YOUTUBE_FEED_URL
  const [state, setState] = useState<FeedState>({ status: url ? 'loading' : 'off' })
  useEffect(() => {
    if (!url) return
    let current = true
    const load = async (): Promise<FeedState> => {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      // The worker answers 404 until the first list is published.
      if (response.status === 404) return { status: 'empty' }
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const feed: unknown = await response.json()
      if (!isFeed(feed)) throw new Error('The feed is not in the expected shape')
      return { status: 'ready', feed }
    }
    load().then(
      next => current && setState(next),
      (error: Error) => {
        console.error('youtube feed:', error)
        if (current) setState({ status: 'failed' })
      },
    )
    return () => {
      current = false
    }
  }, [url])
  return state
}
