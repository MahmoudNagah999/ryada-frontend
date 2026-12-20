const LOCALE_KEY = 'ryada.locale'

export type Locale = 'ar' | 'en'

/** Returns the stored locale, or the browser language, or English when nothing matches. */
export function getLocale(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_KEY)
    if (stored === 'ar' || stored === 'en') {
      return stored
    }
  } catch {
    // Reading the storage can throw (SecurityError); fall back to the browser language.
  }

  return navigator.language.toLowerCase().startsWith('ar') ? 'ar' : 'en'
}
