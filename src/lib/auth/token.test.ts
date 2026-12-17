import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearToken, getToken, setToken } from '@/lib/auth/token'

describe('token storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns null when no token is stored', () => {
    expect(getToken()).toBeNull()
  })

  it('stores a token and reads it back', () => {
    setToken('abc123')

    expect(getToken()).toBe('abc123')
    expect(localStorage.getItem('ryada.token')).toBe('abc123')
  })

  it('replaces the previous token', () => {
    setToken('old-token')
    setToken('new-token')

    expect(getToken()).toBe('new-token')
  })

  it('clears the token', () => {
    setToken('abc123')
    clearToken()

    expect(getToken()).toBeNull()
    expect(localStorage.getItem('ryada.token')).toBeNull()
  })

  it('returns null when reading the storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage is blocked')
    })

    expect(getToken()).toBeNull()
  })

  it('does not throw when the storage is full or blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError')
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('storage is blocked')
    })

    expect(() => setToken('abc123')).not.toThrow()
    expect(() => clearToken()).not.toThrow()
  })
})
