import { describe, expect, it } from 'vitest'
import { bearerToken } from '../src/auth'

describe('bearerToken', () => {
  it('reads the token from an Authorization header', () => {
    expect(bearerToken(new Headers({ Authorization: 'Bearer abc.def.ghi' }))).toBe('abc.def.ghi')
  })

  it.each([undefined, '', 'abc.def.ghi', 'Basic abc', 'Bearer ', 'Bearer a b'])(
    'returns null for %j',
    (value) => {
      const headers = new Headers()
      if (value !== undefined) headers.set('Authorization', value)
      expect(bearerToken(headers)).toBeNull()
    },
  )
})
