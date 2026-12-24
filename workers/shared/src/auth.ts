const BEARER = /^Bearer ([^\s]+)$/

export function bearerToken(headers: Headers): string | null {
  return BEARER.exec(headers.get('Authorization') ?? '')?.[1] ?? null
}
