import { createContext } from 'react'
import type { LoginPayload, User } from './types'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export type AuthContextValue = {
  status: AuthStatus
  /** The signed-in user, or `null` unless the status is `authenticated`. */
  user: User | null
  /** Signs in and resolves to the user. Rejects with the `ApiError` of a failed login. */
  login: (credentials: LoginPayload) => Promise<User>
  /** Ends the session. Never rejects: the session ends even when the server cannot be reached. */
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
