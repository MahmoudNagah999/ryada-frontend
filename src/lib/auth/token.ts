// The token is kept in localStorage, which any JavaScript on the page can read (XSS risk).
// The decision and the accepted risk are written in docs/adr/001-frontend-stack.md.

const TOKEN_KEY = 'ryada.token'

/** Returns the stored token, or null when there is none or the storage is unavailable. */
export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    // Reading the storage can throw (SecurityError); treat it as having no token.
    return null
  }
}

/** Stores the token. Errors are ignored so a full or blocked storage never breaks the app. */
export function setToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Writing can throw (QuotaExceededError or SecurityError); the user keeps the token for
    // this session only.
  }
}

/** Removes the stored token. Errors are ignored when the storage is blocked. */
export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Removing can throw (SecurityError); there is nothing to clear in that case.
  }
}
