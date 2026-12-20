import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/lib/api/client'
import { ApiError, isApiError } from '@/lib/api/errors'
import { setToken } from '@/lib/auth/token'

const API = 'http://localhost/api/v1'

const fetchMock = vi.fn<typeof fetch>()

async function failureOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise
  } catch (error) {
    return error
  }

  throw new Error('Expected the promise to reject.')
}

function jsonResponse(body: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

function firstFetchCall() {
  const call = fetchMock.mock.calls[0]
  if (!call) {
    throw new Error('fetch was not called')
  }

  const [url, init] = call
  if (!init) {
    throw new Error('fetch was called without an init object')
  }

  return { url, init, headers: new Headers(init.headers) }
}

describe('apiFetch', () => {
  beforeEach(() => {
    localStorage.clear()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  describe('request', () => {
    it('sends a GET request with JSON headers and no body', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

      await apiFetch('/players')

      const { url, init, headers } = firstFetchCall()
      expect(url).toBe(`${API}/players`)
      expect(init.method).toBe('GET')
      expect(headers.get('Accept')).toBe('application/json')
      expect(headers.get('Accept-Language')).toBe('en')
      expect(headers.has('Content-Type')).toBe(false)
      expect(headers.has('Authorization')).toBe(false)
      expect(init.body).toBeUndefined()
    })

    it('sends the stored token as a Bearer authorization header', async () => {
      setToken('abc123')
      fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

      await apiFetch('/players')

      const { headers } = firstFetchCall()
      expect(headers.get('Authorization')).toBe('Bearer abc123')
    })

    it('sends the stored locale as Accept-Language', async () => {
      localStorage.setItem('ryada.locale', 'ar')
      fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

      await apiFetch('/players')

      const { headers } = firstFetchCall()
      expect(headers.get('Accept-Language')).toBe('ar')
    })

    it('sends a JSON body for a POST request', async () => {
      const body = { name: 'Ali Hassan', active: true }
      fetchMock.mockResolvedValue(jsonResponse({ data: { id: 1 } }, 201))

      await apiFetch('/players', { method: 'POST', body })

      const { init, headers } = firstFetchCall()
      expect(init.method).toBe('POST')
      expect(headers.get('Content-Type')).toBe('application/json')
      expect(JSON.parse(init.body as string)).toEqual(body)
    })

    it('serializes the query string and skips null and undefined values', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

      await apiFetch('/players', {
        query: {
          search: 'Ali Hassan',
          page: 2,
          active: true,
          archived: false,
          gender: undefined,
          x: null,
        },
      })

      const { url } = firstFetchCall()
      expect(url).toBe(`${API}/players?search=Ali+Hassan&page=2&active=1&archived=0`)
    })

    it('adds a leading slash when the path has none', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

      await apiFetch('players')

      const { url } = firstFetchCall()
      expect(url).toBe(`${API}/players`)
    })

    it('passes the abort signal to fetch', async () => {
      const controller = new AbortController()
      fetchMock.mockResolvedValue(jsonResponse({ data: [] }))

      await apiFetch('/players', { signal: controller.signal })

      const { init } = firstFetchCall()
      expect(init.signal).toBe(controller.signal)
    })
  })

  describe('success', () => {
    it('returns the parsed envelope', async () => {
      const body = { data: { id: 1 }, meta: { token: 'abc' } }
      fetchMock.mockResolvedValue(jsonResponse(body))

      await expect(apiFetch('/players/1')).resolves.toEqual(body)
    })

    it('resolves to undefined on a 204 answer', async () => {
      fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

      await expect(apiFetch('/players/1', { method: 'DELETE' })).resolves.toBeUndefined()
    })
  })

  describe('errors', () => {
    it('maps a 401 answer to an ApiError with its code and message', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ code: 'http.unauthenticated', message: 'You are not authenticated.' }, 401),
      )

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect(isApiError(error, 'http.unauthenticated')).toBe(true)
      expect(error).toMatchObject({ status: 401, message: 'You are not authenticated.' })
    })

    it('keeps the field errors of a 422 answer', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(
          {
            code: 'validation.failed',
            message: 'The given data was invalid.',
            errors: { email: ['The email field is required.'] },
          },
          422,
        ),
      )

      const error = await failureOf(apiFetch('/players', { method: 'POST', body: {} }))

      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({
        status: 422,
        code: 'validation.failed',
        errors: { email: ['The email field is required.'] },
      })
    })

    it('reads retryAfter from the Retry-After header on a 429 answer', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ code: 'http.too_many_requests', message: 'Too many requests.' }, 429, {
          'Retry-After': '42',
        }),
      )

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).retryAfter).toBe(42)
    })

    it('leaves retryAfter undefined when Retry-After is not a number', async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ code: 'http.too_many_requests', message: 'Too many requests.' }, 429, {
          'Retry-After': 'tomorrow',
        }),
      )

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).status).toBe(429)
      expect((error as ApiError).retryAfter).toBeUndefined()
    })

    it('maps a network failure to a status 0 ApiError', async () => {
      fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ status: 0, code: 'network.error' })
    })

    it('maps a 502 HTML answer to an invalid response ApiError', async () => {
      fetchMock.mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 }))

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ status: 502, code: 'server.invalid_response' })
    })

    it('maps a 500 answer without a code to an invalid response ApiError', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ message: 'Server Error' }, 500))

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ status: 500, code: 'server.invalid_response' })
    })

    it('maps a 200 answer that is not JSON to an invalid response ApiError', async () => {
      fetchMock.mockResolvedValue(new Response('not json', { status: 200 }))

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ status: 200, code: 'server.invalid_response' })
    })

    it('rethrows an AbortError unchanged', async () => {
      const abortError = new DOMException('The operation was aborted.', 'AbortError')
      fetchMock.mockRejectedValue(abortError)

      const error = await failureOf(apiFetch('/players'))

      expect(error).toBe(abortError)
      expect(isApiError(error)).toBe(false)
    })
  })
})
