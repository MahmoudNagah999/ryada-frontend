// Public API of the auth feature: code outside the feature imports only from here.
export { AuthProvider } from './AuthProvider'
export { acceptInvitation, fetchMe, login, logout, registerClub } from './api'
export type { AuthContextValue, AuthStatus } from './auth-context'
export type {
  AcceptInvitationPayload,
  Club,
  GrantedAbility,
  LoginPayload,
  LoginResult,
  RegisterClubPayload,
  TokenAbility,
  User,
} from './types'
export { useAuth } from './useAuth'
