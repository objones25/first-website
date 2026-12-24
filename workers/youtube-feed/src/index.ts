import { bearerToken } from '../../shared/src/auth'
import type { RateLimiter } from '../../shared/src/gate'
import { PayloadTooLargeError, jsonError, readBodyCapped } from '../../shared/src/http'
import { corsHeaders, isAllowedOrigin } from '../../shared/src/origin'

// Not exported: the Workers runtime refuses to start a module that exports a number.
const MAX_FEED_BYTES = 64 * 1024
const FEED_KEY = 'latest'

export interface Env {
  FEED: KVNamespace
  PUBLISH_TOKEN: string
  RATE_LIMITER: RateLimiter
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Compares hashes, so the time taken says nothing about the token itself. */
async function mayPublish(request: Request, env: Env): Promise<boolean> {
  if (!env.PUBLISH_TOKEN) throw new Error('PUBLISH_TOKEN is not set (wrangler secret put PUBLISH_TOKEN)')
  const token = bearerToken(request.headers)
  return token !== null && (await sha256Hex(token)) === (await sha256Hex(env.PUBLISH_TOKEN))
}

function isFeed(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false
  const { day, videos } = value as Record<string, unknown>
  return typeof day === 'string' && Array.isArray(videos)
}

async function publish(request: Request, env: Env): Promise<Response> {
  if (!(await mayPublish(request, env))) return jsonError('Not authorized', 401)

  let feed: unknown
  try {
    feed = JSON.parse(new TextDecoder().decode(await readBodyCapped(request, MAX_FEED_BYTES)))
  } catch (err) {
    if (err instanceof PayloadTooLargeError) return jsonError(err.message, 413)
    if (err instanceof SyntaxError) return jsonError('Body is not JSON', 400)
    throw err
  }
  if (!isFeed(feed)) return jsonError('Body is not a feed', 400)

  await env.FEED.put(FEED_KEY, JSON.stringify(feed))
  return new Response(null, { status: 204 })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? ''
    // PUT is left out: the agent's server publishes, never a browser.
    const headers = corsHeaders(origin, { methods: ['GET'], headers: ['Content-Type'] })

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'GET' && request.method !== 'PUT') {
      return jsonError('Method not allowed', 405, { ...headers, Allow: 'GET, PUT, OPTIONS' })
    }
    if (request.method === 'GET' && !isAllowedOrigin(origin)) {
      return jsonError('Origin not allowed', 403, headers)
    }

    const caller = request.headers.get('CF-Connecting-IP') ?? 'unknown'
    const { success } = await env.RATE_LIMITER.limit({ key: caller })
    if (!success) {
      return jsonError('Too many requests, try again in a minute', 429, { ...headers, 'Retry-After': '60' })
    }

    if (request.method === 'PUT') return publish(request, env)

    const feed = await env.FEED.get(FEED_KEY)
    if (feed === null) return jsonError('Nothing published yet', 404, headers)
    return new Response(feed, { headers: { ...headers, 'Content-Type': 'application/json' } })
  },
}
