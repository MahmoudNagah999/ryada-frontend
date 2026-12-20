import { ApiError } from '@/lib/api/errors'
import type { FieldErrors } from '@/lib/api/errors'
import { getToken } from '@/lib/auth/token'
import { env } from '@/lib/env'
import { getLocale } from '@/lib/locale'

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type QueryValue = string | number | boolean | null | undefined

export type ApiRequestOptions = {
  method?: ApiMethod
  body?: unknown
  query?: Record<string, QueryValue>
  signal?: AbortSignal
}

const INVALID_RESPONSE_MESSAGE = 'The server answered with an unexpected response.'

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const suffix = path.startsWith('/') ? path : `/${path}`
  const params = new URLSearchParams()

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined) {
        continue
      }

      if (typeof value === 'boolean') {
        // Laravel's boolean rule rejects the strings "true"/"false".
        params.append(key, value ? '1' : '0')
      } else {
        params.append(key, String(value))
      }
    }
  }

  const search = params.toString()
  return search === '' ? `${env.apiUrl}${suffix}` : `${env.apiUrl}${suffix}?${search}`
}

function buildHeaders(hasBody: boolean): Headers {
  const headers = new Headers()
  headers.set('Accept', 'application/json')
  headers.set('Accept-Language', getLocale())

  if (hasBody) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  return headers
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function invalidResponse(status: number): ApiError {
  return new ApiError({
    status,
    code: 'server.invalid_response',
    message: INVALID_RESPONSE_MESSAGE,
  })
}

function parseRetryAfter(header: string | null): number | undefined {
  if (header === null) {
    return undefined
  }

  const seconds = Number.parseInt(header, 10)
  return Number.isNaN(seconds) ? undefined : seconds
}

function errorFromResponse(response: Response, text: string): ApiError {
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return invalidResponse(response.status)
  }

  if (!isRecord(body) || typeof body.code !== 'string') {
    return invalidResponse(response.status)
  }

  const code = body.code
  const errors = isRecord(body.errors) ? (body.errors as FieldErrors) : undefined
  const message = typeof body.message === 'string' ? body.message : response.statusText
  const retryAfter =
    response.status === 429 ? parseRetryAfter(response.headers.get('Retry-After')) : undefined

  return new ApiError({
    status: response.status,
    code,
    message,
    errors,
    retryAfter,
  })
}

/** The only place in the app that calls fetch. Returns the whole parsed JSON envelope. */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, query, signal } = options
  const hasBody = body !== undefined

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: buildHeaders(hasBody),
      body: hasBody ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    // A cancelled request is not an API failure; TanStack Query cancels requests this way.
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }

    throw new ApiError({ status: 0, code: 'network.error', message: 'Network error.' })
  }

  let text = ''
  if (response.status !== 204) {
    text = await response.text()
  }

  if (!response.ok) {
    throw errorFromResponse(response, text)
  }

  if (text === '') {
    return undefined as T
  }

  try {
    return JSON.parse(text) as T
  } catch {
    throw invalidResponse(response.status)
  }
}
