import { describe, expect, it } from 'vitest'
import * as auth from './index'

describe('auth feature public API', () => {
  it('exports the API functions, the provider and the hook, and nothing else', () => {
    expect(Object.keys(auth).sort()).toEqual([
      'AuthProvider',
      'acceptInvitation',
      'fetchMe',
      'login',
      'logout',
      'registerClub',
      'useAuth',
    ])
  })
})
