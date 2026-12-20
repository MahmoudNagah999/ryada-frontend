import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFetch } from '@/lib/api/client'
import { ApiError } from '@/lib/api/errors'
import { acceptInvitation, fetchMe, login, logout, registerClub } from './api'
import type { User } from './types'

vi.mock('@/lib/api/client', () => ({ apiFetch: vi.fn() }))

const apiFetchMock = vi.mocked(apiFetch)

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

describe('auth api', () => {
  beforeEach(() => {
    apiFetchMock.mockReset()
  })

  describe('login', () => {
    it('sends the credentials and unwraps the session envelope', async () => {
      apiFetchMock.mockResolvedValue({
        data: user,
        meta: { token: '1|abc', abilities: ['read', 'write'] },
      })

      const result = await login({ email: 'amine@example.com', password: 'secret' })

      expect(apiFetchMock).toHaveBeenCalledWith('/auth/login', {
        method: 'POST',
        body: { email: 'amine@example.com', password: 'secret' },
      })
      expect(result).toEqual({ user, token: '1|abc', abilities: ['read', 'write'] })
    })

    it('lets an ApiError reach the caller untouched', async () => {
      const error = new ApiError({
        status: 401,
        code: 'auth.invalid_credentials',
        message: 'The provided credentials are incorrect.',
      })
      apiFetchMock.mockRejectedValue(error)

      await expect(login({ email: 'amine@example.com', password: 'wrong' })).rejects.toBe(error)
    })
  })

  describe('registerClub', () => {
    it('sends the payload as is and keeps a full-access ability', async () => {
      apiFetchMock.mockResolvedValue({
        data: user,
        meta: { token: '2|def', abilities: ['*'] },
      })

      const payload = {
        club_name: 'Ryada Club',
        name: 'Amine',
        email: 'amine@example.com',
        password: 'secret',
        locale: 'ar' as const,
      }

      const result = await registerClub(payload)

      expect(apiFetchMock).toHaveBeenCalledWith('/auth/register-club', {
        method: 'POST',
        body: payload,
      })
      expect(result).toEqual({ user, token: '2|def', abilities: ['*'] })
    })
  })

  describe('acceptInvitation', () => {
    it('sends the payload and unwraps the session envelope', async () => {
      apiFetchMock.mockResolvedValue({
        data: user,
        meta: { token: '3|ghi', abilities: ['read'] },
      })

      const payload = {
        token: 'invite-token',
        name: 'Amine',
        password: 'secret',
        password_confirmation: 'secret',
      }

      const result = await acceptInvitation(payload)

      expect(apiFetchMock).toHaveBeenCalledWith('/auth/accept-invitation', {
        method: 'POST',
        body: payload,
      })
      expect(result).toEqual({ user, token: '3|ghi', abilities: ['read'] })
    })
  })

  describe('fetchMe', () => {
    it('returns the user without the envelope', async () => {
      apiFetchMock.mockResolvedValue({ data: user })

      const result = await fetchMe()

      expect(apiFetchMock).toHaveBeenCalledWith('/auth/me', { signal: undefined })
      expect(result).toEqual(user)
    })

    it('passes the abort signal on', async () => {
      apiFetchMock.mockResolvedValue({ data: user })
      const controller = new AbortController()

      await fetchMe({ signal: controller.signal })

      expect(apiFetchMock).toHaveBeenCalledWith('/auth/me', { signal: controller.signal })
    })
  })

  describe('logout', () => {
    it('posts to the logout endpoint and returns nothing', async () => {
      apiFetchMock.mockResolvedValue(undefined)

      await expect(logout()).resolves.toBeUndefined()
      expect(apiFetchMock).toHaveBeenCalledWith('/auth/logout', { method: 'POST' })
    })
  })
})
