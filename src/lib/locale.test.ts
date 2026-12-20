import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getLocale } from '@/lib/locale'

function mockBrowserLanguage(language: string): void {
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue(language)
}

describe('getLocale', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('prefers the stored Arabic locale over an English browser', () => {
    localStorage.setItem('ryada.locale', 'ar')
    mockBrowserLanguage('en-US')

    expect(getLocale()).toBe('ar')
  })

  it('prefers the stored English locale over an Arabic browser', () => {
    localStorage.setItem('ryada.locale', 'en')
    mockBrowserLanguage('ar-EG')

    expect(getLocale()).toBe('en')
  })

  it('ignores a stored value that is not a supported locale', () => {
    localStorage.setItem('ryada.locale', 'fr')
    mockBrowserLanguage('ar-EG')

    expect(getLocale()).toBe('ar')
  })

  it('uses Arabic when the browser language is Arabic', () => {
    mockBrowserLanguage('ar-EG')

    expect(getLocale()).toBe('ar')
  })

  it('uses English when the browser language is not Arabic', () => {
    mockBrowserLanguage('fr-FR')

    expect(getLocale()).toBe('en')
  })

  it('falls back to the browser language when reading the storage throws', () => {
    mockBrowserLanguage('ar-EG')
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage is blocked')
    })

    expect(getLocale()).toBe('ar')
  })
})
