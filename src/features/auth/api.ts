import { apiFetch } from '@/lib/api/client'
import type {
  AcceptInvitationPayload,
  GrantedAbility,
  LoginPayload,
  LoginResult,
  RegisterClubPayload,
  User,
} from './types'

// These describe the API answers, so the callers never see the envelopes.
type SessionEnvelope = {
  data: User
  meta: { token: string; abilities: GrantedAbility[] }
}

type UserEnvelope = {
  data: User
}

function toLoginResult({ data, meta }: SessionEnvelope): LoginResult {
  return { user: data, token: meta.token, abilities: meta.abilities }
}

export async function login(payload: LoginPayload): Promise<LoginResult> {
  const envelope = await apiFetch<SessionEnvelope>('/auth/login', { method: 'POST', body: payload })
  return toLoginResult(envelope)
}

export async function registerClub(payload: RegisterClubPayload): Promise<LoginResult> {
  const envelope = await apiFetch<SessionEnvelope>('/auth/register-club', {
    method: 'POST',
    body: payload,
  })
  return toLoginResult(envelope)
}

export async function acceptInvitation(payload: AcceptInvitationPayload): Promise<LoginResult> {
  const envelope = await apiFetch<SessionEnvelope>('/auth/accept-invitation', {
    method: 'POST',
    body: payload,
  })
  return toLoginResult(envelope)
}

export async function fetchMe(options: { signal?: AbortSignal } = {}): Promise<User> {
  const { data } = await apiFetch<UserEnvelope>('/auth/me', { signal: options.signal })
  return data
}

export async function logout(): Promise<void> {
  await apiFetch('/auth/logout', { method: 'POST' })
}
