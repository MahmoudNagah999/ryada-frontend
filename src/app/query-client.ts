import { QueryClient } from '@tanstack/react-query'
import { isApiError } from '@/lib/api/errors'

/**
 * Query key convention: [feature, resource, params?], from general to specific.
 *
 * - ['auth', 'me']: the signed-in user.
 * - ['players', 'list', { page: 2 }]: one page of the players list.
 * - ['players', 'detail', 15]: one player.
 *
 * A shared prefix can be invalidated together with invalidateQueries({ queryKey: ['players'] }).
 */

const MAX_RETRIES = 2

/**
 * Retries only transient failures: a network failure (status 0) or a 5xx answer.
 * Any 4xx means the API said no, and an error that is not an ApiError (a bug or a
 * cancelled request) never gets better by repeating it. Gives up after MAX_RETRIES retries.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) {
    return false
  }

  if (!isApiError(error)) {
    return false
  }

  return error.status === 0 || error.status >= 500
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data stays fresh for 30 seconds.
        staleTime: 30_000,
        retry: shouldRetry,
      },
    },
  })
}
