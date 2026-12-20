export type FieldErrors = Record<string, string[]>

export type ApiErrorInit = {
  status: number
  code: string
  message: string
  errors?: FieldErrors
  retryAfter?: number
}

/** An error answered by the API, or raised before the request got an answer. */
export class ApiError extends Error {
  /** HTTP status code, or 0 when the request never got an answer. */
  readonly status: number
  readonly code: string
  readonly errors?: FieldErrors
  /** Seconds to wait before retrying. */
  readonly retryAfter?: number

  constructor(init: ApiErrorInit) {
    super(init.message)
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    this.errors = init.errors
    this.retryAfter = init.retryAfter
  }
}

/** True when the error is an ApiError, optionally with the given code. */
export function isApiError(error: unknown, code?: string): error is ApiError {
  if (!(error instanceof ApiError)) {
    return false
  }

  return code === undefined || error.code === code
}
