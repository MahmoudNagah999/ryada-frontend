import { describe, expect, it } from 'vitest'
import * as auth from './index'

describe('auth feature public API', () => {
  it('exports exactly the five functions', () => {
    expect(Object.keys(auth).sort()).toEqual([
      'acceptInvitation',
      'fetchMe',
      'login',
      'logout',
      'registerClub',
    ])
  })
})
