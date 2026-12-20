import { describe, expect, it } from 'vitest'
import { createQueryClient, shouldRetry } from '@/app/query-client'
import { ApiError } from '@/lib/api/errors'

function apiError(status: number, code = 'some.code'): ApiError {
  return new ApiError({ status, code, message: 'Something happened.' })
}

describe('shouldRetry', () => {
  it('retries a network failure at failureCount 0 and 1', () => {
    const error = apiError(0, 'network.error')

    expect(shouldRetry(0, error)).toBe(true)
    expect(shouldRetry(1, error)).toBe(true)
  })

  it.each([500, 502, 503])('retries a %i answer at failureCount 0', (status) => {
    expect(shouldRetry(0, apiError(status))).toBe(true)
  })

  it.each([400, 401, 403, 404, 422, 429])('never retries a %i answer', (status) => {
    expect(shouldRetry(0, apiError(status))).toBe(false)
  })

  it('stops after two retries', () => {
    expect(shouldRetry(2, apiError(500))).toBe(false)
  })

  it('does not retry an error that is not an ApiError', () => {
    expect(shouldRetry(0, new TypeError('bug'))).toBe(false)
    expect(shouldRetry(0, new DOMException('cancelled', 'AbortError'))).toBe(false)
  })
})

describe('createQueryClient', () => {
  it('sets 30 seconds of stale time and the custom retry', () => {
    const queries = createQueryClient().getDefaultOptions().queries

    expect(queries?.staleTime).toBe(30_000)
    expect(queries?.retry).toBe(shouldRetry)
  })
})
