import { describe, expect, it } from 'vitest'
import { ApiError, isApiError } from '@/lib/api/errors'

describe('ApiError', () => {
  it('is an Error with a name, status, code and message', () => {
    const error = new ApiError({ status: 401, code: 'http.unauthenticated', message: 'Nope.' })

    expect(error).toBeInstanceOf(Error)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.name).toBe('ApiError')
    expect(error.status).toBe(401)
    expect(error.code).toBe('http.unauthenticated')
    expect(error.message).toBe('Nope.')
    expect(error.errors).toBeUndefined()
    expect(error.retryAfter).toBeUndefined()
  })

  it('keeps the field errors and the retry delay when given', () => {
    const error = new ApiError({
      status: 422,
      code: 'validation.failed',
      message: 'Invalid.',
      errors: { email: ['The email field is required.'] },
      retryAfter: 42,
    })

    expect(error.errors).toEqual({ email: ['The email field is required.'] })
    expect(error.retryAfter).toBe(42)
  })
})

describe('isApiError', () => {
  const error = new ApiError({ status: 500, code: 'server.error', message: 'Boom.' })

  it('is true for an ApiError', () => {
    expect(isApiError(error)).toBe(true)
  })

  it('matches the code when one is given', () => {
    expect(isApiError(error, 'server.error')).toBe(true)
  })

  it('is false when the code does not match', () => {
    expect(isApiError(error, 'http.unauthenticated')).toBe(false)
  })

  it('is false for a plain Error, a plain object with a code and null', () => {
    expect(isApiError(new Error('Boom.'))).toBe(false)
    expect(isApiError({ code: 'server.error' }, 'server.error')).toBe(false)
    expect(isApiError(null)).toBe(false)
  })
})
