import { describe, expect, it } from 'vitest'
import { parseEnv } from '@/lib/env'

describe('parseEnv', () => {
  it('returns the API URL without a trailing slash', () => {
    expect(parseEnv({ VITE_API_URL: ' http://ryada.test/api/v1/ ' })).toEqual({
      apiUrl: 'http://ryada.test/api/v1',
    })
  })

  it('throws a clear error when the variable is missing or empty', () => {
    expect(() => parseEnv({})).toThrow('VITE_API_URL is missing')
    expect(() => parseEnv({ VITE_API_URL: '   ' })).toThrow('VITE_API_URL is missing')
  })

  it('rejects a value that is not an http(s) URL', () => {
    expect(() => parseEnv({ VITE_API_URL: 'ryada.test/api' })).toThrow('not a valid URL')
    expect(() => parseEnv({ VITE_API_URL: 'ftp://ryada.test' })).toThrow('http:// or https://')
  })
})
