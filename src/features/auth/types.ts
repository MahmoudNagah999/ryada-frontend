import type { Locale } from '@/lib/locale'

export type TokenAbility = 'read' | 'write'

/** Abilities as the API reports them: '*' means the token has full access. */
export type GrantedAbility = TokenAbility | '*'

export type Club = {
  id: number
  name: string
  slug: string
  logo_url: string | null
  contact_email: string | null
  contact_phone: string | null
  city: string | null
  address: string | null
}

export type User = {
  id: number
  name: string
  email: string
  locale: Locale
  club: Club
}

export type LoginResult = {
  user: User
  token: string
  abilities: GrantedAbility[]
}

// Payloads keep the API field names (snake_case) because they are sent as they are.
export type LoginPayload = {
  email: string
  password: string
}

export type RegisterClubPayload = {
  club_name: string
  name: string
  email: string
  password: string
  locale?: Locale
}

export type AcceptInvitationPayload = {
  token: string
  name: string
  password: string
  password_confirmation: string
}
