import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/errors'
import { getToken, setToken } from '@/lib/auth/token'
import { createTestQueryClient } from '@/test/renderWithProviders'
import { fetchMe, login, logout } from './api'
import { AuthProvider } from './AuthProvider'
import type { LoginResult, User } from './types'
import { useAuth } from './useAuth'

vi.mock('./api', () => ({ fetchMe: vi.fn(), login: vi.fn(), logout: vi.fn() }))

const fetchMeMock = vi.mocked(fetchMe)
const loginMock = vi.mocked(login)
const logoutMock = vi.mocked(logout)

const user: User = {
  id: 1,
  name: 'Amine',
  email: 'amine@example.com',
  locale: 'ar',
  club: {
    id: 7,
    name: 'Ryada Club',
    slug: 'ryada-club',
    logo_url: null,
    contact_email: null,
    contact_phone: null,
    city: null,
    address: null,
  },
}

const loginResult: LoginResult = { user, token: '1|new-token', abilities: ['*'] }
const credentials = { email: 'owner@example.com', password: 'secret-password' }

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: 'Something happened.' })
}

function setup() {
  const queryClient = createTestQueryClient()

  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    )
  }

  return { queryClient, ...renderHook(() => useAuth(), { wrapper }) }
}

beforeEach(() => {
  localStorage.clear()
  fetchMeMock.mockReset()
  loginMock.mockReset()
  logoutMock.mockReset()
})

describe('AuthProvider', () => {
  describe('session restore', () => {
    it('is anonymous without a token, and asks nothing from the API', () => {
      const { result } = setup()

      expect(result.current.status).toBe('anonymous')
      expect(result.current.user).toBeNull()
      expect(fetchMeMock).not.toHaveBeenCalled()
    })

    it('loads the user when a token exists: loading, then authenticated', async () => {
      setToken('1|stored-token')
      fetchMeMock.mockResolvedValue(user)

      const { result } = setup()

      expect(result.current.status).toBe('loading')
      expect(result.current.user).toBeNull()

      await waitFor(() => expect(result.current.status).toBe('authenticated'))

      expect(result.current.user).toEqual(user)
      expect(fetchMeMock).toHaveBeenCalledTimes(1)
    })

    it('forgets a token the server rejects (401) and becomes anonymous', async () => {
      setToken('1|stored-token')
      fetchMeMock.mockRejectedValue(apiError(401, 'http.unauthenticated'))

      const { result } = setup()

      await waitFor(() => expect(result.current.status).toBe('anonymous'))

      expect(getToken()).toBeNull()
      expect(result.current.user).toBeNull()
    })

    it('keeps the token when the failure is not a 401 (network), so a reload can retry', async () => {
      setToken('1|stored-token')
      fetchMeMock.mockRejectedValue(apiError(0, 'network.error'))

      const { result } = setup()

      await waitFor(() => expect(result.current.status).toBe('anonymous'))

      expect(getToken()).toBe('1|stored-token')
    })

    it('stays authenticated when a later background refetch fails', async () => {
      setToken('1|stored-token')
      fetchMeMock.mockResolvedValue(user)
      const { result, queryClient } = setup()

      await waitFor(() => expect(result.current.status).toBe('authenticated'))

      fetchMeMock.mockRejectedValue(apiError(500, 'server.error'))
      await act(async () => {
        await queryClient.refetchQueries({ queryKey: ['auth', 'me'] })
      })
      // Wait until the query is in its error state and React has rendered it.
      await waitFor(() => expect(queryClient.getQueryState(['auth', 'me'])?.status).toBe('error'))
      await act(async () => {})

      expect(result.current.status).toBe('authenticated')
      expect(result.current.user).toEqual(user)
      expect(getToken()).toBe('1|stored-token')
    })
  })

  describe('login', () => {
    it('stores the token, seeds the user in the cache and does not ask the API for it again', async () => {
      loginMock.mockResolvedValue(loginResult)
      const { result, queryClient } = setup()

      let returned: User | undefined
      await act(async () => {
        returned = await result.current.login(credentials)
      })

      expect(loginMock).toHaveBeenCalledWith(credentials)
      expect(returned).toEqual(user)
      expect(getToken()).toBe('1|new-token')
      expect(queryClient.getQueryData(['auth', 'me'])).toEqual(user)
      expect(result.current.status).toBe('authenticated')
      expect(result.current.user).toEqual(user)
      expect(fetchMeMock).not.toHaveBeenCalled()
    })

    it('drops whatever a previous session left in the cache', async () => {
      loginMock.mockResolvedValue(loginResult)
      const { result, queryClient } = setup()
      queryClient.setQueryData(['players', 'list'], [{ id: 99 }])

      await act(async () => {
        await result.current.login(credentials)
      })

      expect(queryClient.getQueryData(['players', 'list'])).toBeUndefined()
      expect(result.current.user).toEqual(user)
    })

    it('rejects with the ApiError and stays anonymous when the login fails', async () => {
      const error = apiError(401, 'auth.invalid_credentials')
      loginMock.mockRejectedValue(error)
      const { result } = setup()

      await act(async () => {
        await expect(result.current.login(credentials)).rejects.toBe(error)
      })

      expect(result.current.status).toBe('anonymous')
      expect(getToken()).toBeNull()
    })
  })

  describe('logout', () => {
    async function setupSignedIn() {
      setToken('1|stored-token')
      fetchMeMock.mockResolvedValue(user)
      const view = setup()

      await waitFor(() => expect(view.result.current.status).toBe('authenticated'))
      view.queryClient.setQueryData(['players', 'list'], [{ id: 1 }])

      return view
    }

    it('calls the API, clears the token and the whole cache, and becomes anonymous', async () => {
      const { result, queryClient } = await setupSignedIn()
      logoutMock.mockResolvedValue(undefined)

      await act(async () => {
        await result.current.logout()
      })

      expect(logoutMock).toHaveBeenCalledTimes(1)
      expect(getToken()).toBeNull()
      expect(queryClient.getQueryData(['auth', 'me'])).toBeUndefined()
      expect(queryClient.getQueryData(['players', 'list'])).toBeUndefined()
      expect(result.current.status).toBe('anonymous')
      expect(result.current.user).toBeNull()
    })

    it('still ends the session when the API call fails', async () => {
      const { result } = await setupSignedIn()
      logoutMock.mockRejectedValue(apiError(0, 'network.error'))

      await act(async () => {
        await result.current.logout()
      })

      expect(getToken()).toBeNull()
      expect(result.current.status).toBe('anonymous')
    })
  })
})

describe('useAuth', () => {
  it('throws a clear error outside the AuthProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used inside <AuthProvider>')

    consoleError.mockRestore()
  })
})
