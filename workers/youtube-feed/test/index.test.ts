import { describe, expect, it } from 'vitest'
import worker, { type Env } from '../src/index'
import { FakeRateLimiter, SITE_ORIGIN } from '../../shared/test/helpers'

const TOKEN = 'publish-secret'
const FEED = {
  day: '2026-12-24',
  videos: [
    {
      video_id: 'dQw4w9WgXcQ',
      title: 'Raft, explained',
      channel: 'Some Channel',
      duration_s: 1200,
      group: 'sitting',
      reason: 'Why logs need a leader.',
      thumbnail_url: null,
    },
  ],
}

function setup({ token = TOKEN, allow = true }: { token?: string; allow?: boolean } = {}) {
  const store = new Map<string, string>()
  const kv = {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => void store.set(key, value),
  }
  const limiter = new FakeRateLimiter(allow)
  const env = { FEED: kv, PUBLISH_TOKEN: token, RATE_LIMITER: limiter } as unknown as Env
  const send = (method: string, headers: Record<string, string>, body?: string) =>
    worker.fetch(
      new Request('https://feed.test/', { method, headers: { 'CF-Connecting-IP': '203.0.113.7', ...headers }, body }),
      env,
    )
  const get = (origin: string = SITE_ORIGIN) => send('GET', { Origin: origin })
  const put = (body: string, authorization = `Bearer ${TOKEN}`) => send('PUT', { Authorization: authorization }, body)
  return { store, limiter, send, get, put }
}

describe('youtube-feed', () => {
  it('serves the published feed to the site', async () => {
    const { get, put } = setup()
    expect((await put(JSON.stringify(FEED))).status).toBe(204)
    const res = await get()
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('application/json')
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(SITE_ORIGIN)
    expect(await res.json()).toEqual(FEED)
  })

  it('replaces the last feed', async () => {
    const { get, put } = setup()
    await put(JSON.stringify(FEED))
    await put(JSON.stringify({ ...FEED, day: '2026-12-25' }))
    expect(await (await get()).json()).toEqual({ ...FEED, day: '2026-12-25' })
  })

  it('answers 404 before anything is published', async () => {
    expect((await setup().get()).status).toBe(404)
  })

  it.each([
    ['a wrong token', 'Bearer nope'],
    ['no token', ''],
    ['another scheme', `Basic ${TOKEN}`],
  ])('refuses to publish with %s', async (_name, authorization) => {
    const { store, put } = setup()
    expect((await put(JSON.stringify(FEED), authorization)).status).toBe(401)
    expect(store.size).toBe(0)
  })

  it('refuses every publish when the secret is not set', async () => {
    const { store, put } = setup({ token: '' })
    await expect(put(JSON.stringify(FEED), 'Bearer x')).rejects.toThrow('PUBLISH_TOKEN')
    expect(store.size).toBe(0)
  })

  it.each([
    ['text that is not JSON', '{'],
    ['null', 'null'],
    ['a feed without a day', JSON.stringify({ videos: [] })],
    ['a feed without videos', JSON.stringify({ day: '2026-12-24' })],
    ['a day with a time', JSON.stringify({ ...FEED, day: '2026-12-24T07:00:00Z' })],
    ['a video in an unknown group', JSON.stringify({ ...FEED, videos: [{ ...FEED.videos[0], group: 'long' }] })],
    ['a video without a thumbnail_url', JSON.stringify({ ...FEED, videos: [{ ...FEED.videos[0], thumbnail_url: undefined }] })],
  ])('refuses %s and keeps the last feed', async (_name, body) => {
    const { get, put } = setup()
    await put(JSON.stringify(FEED))
    expect((await put(body)).status).toBe(400)
    expect(await (await get()).json()).toEqual(FEED)
  })

  it('refuses a body over the size cap', async () => {
    const { store, put } = setup()
    expect((await put(JSON.stringify({ ...FEED, pad: 'x'.repeat(64 * 1024) }))).status).toBe(413)
    expect(store.size).toBe(0)
  })

  it('refuses a read from another origin', async () => {
    expect((await setup().get('https://evil.test')).status).toBe(403)
  })

  it.each(['GET', 'PUT'])('limits %s by caller IP', async (method) => {
    const { limiter, send, store } = setup({ allow: false })
    const body = method === 'PUT' ? JSON.stringify(FEED) : undefined
    const res = await send(method, { Origin: SITE_ORIGIN, Authorization: `Bearer ${TOKEN}` }, body)
    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('60')
    expect(limiter.keys).toEqual(['203.0.113.7'])
    expect(store.size).toBe(0)
  })

  it('does not offer PUT to browsers', async () => {
    const res = await setup().send('OPTIONS', { Origin: SITE_ORIGIN })
    expect(res.status).toBe(204)
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, OPTIONS')
  })

  it('refuses other methods', async () => {
    expect((await setup().send('DELETE', { Origin: SITE_ORIGIN })).status).toBe(405)
  })
})
