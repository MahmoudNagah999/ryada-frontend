import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { isApiError } from '@/lib/api/errors'
import { clearToken, getToken, setToken as storeToken } from '@/lib/auth/token'
import { fetchMe, login as loginRequest, logout as logoutRequest } from './api'
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context'
import { authKeys } from './query-keys'
import type { LoginPayload, User } from './types'

function toStatus(
  token: string | null,
  me: Pick<UseQueryResult<User>, 'data' | 'isError'>,
): AuthStatus {
  if (token === null) return 'anonymous'
  // Data wins over an error: a failed background refetch must not sign the user out.
  if (me.data !== undefined) return 'authenticated'
  if (me.isError) return 'anonymous'
  return 'loading'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  // The token is read from the storage once. After that, login and logout keep this state and
  // the storage in step.
  const [token, setToken] = useState<string | null>(getToken)

  const me = useQuery({
    queryKey: authKeys.me,
    queryFn: async ({ signal }) => {
      try {
        return await fetchMe({ signal })
      } catch (error) {
        // The server rejected the token: forget it. Any other failure (network, 5xx) keeps it,
        // so a reload can try again.
        if (isApiError(error, 'http.unauthenticated')) {
          clearToken()
          setToken(null)
        }
        throw error
      }
    },
    // Without a token there is nothing to ask. Login seeds this query, and a minute of
    // freshness keeps that seeded user from being fetched again right away.
    enabled: token !== null,
    staleTime: 60_000,
  })

  const status = toStatus(token, me)
  const user = status === 'authenticated' ? (me.data ?? null) : null

  const login = useCallback(
    async (credentials: LoginPayload): Promise<User> => {
      const result = await loginRequest(credentials)
      // Start clean: nothing cached by a previous session may reach this user.
      queryClient.removeQueries()
      storeToken(result.token)
      queryClient.setQueryData(authKeys.me, result.user)
      setToken(result.token)
      return result.user
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // Best effort: the session ends here even when the server could not be reached.
    }
    clearToken()
    setToken(null)
    queryClient.clear()
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, logout }),
    [status, user, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
