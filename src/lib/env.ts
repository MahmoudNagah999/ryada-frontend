type RawEnv = Record<string, unknown>

export type Env = {
  /** Base URL of the RYADA API, without a trailing slash (e.g. http://ryada.test/api/v1). */
  apiUrl: string
}

/** Reads the raw variables and returns a validated config, or throws a clear error. */
export function parseEnv(raw: RawEnv): Env {
  const value = raw.VITE_API_URL

  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('VITE_API_URL is missing. Copy .env.example to .env.local and set it.')
  }

  const apiUrl = value.trim().replace(/\/+$/, '')

  let url: URL
  try {
    url = new URL(apiUrl)
  } catch {
    throw new Error(`VITE_API_URL is not a valid URL: "${value}".`)
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`VITE_API_URL must start with http:// or https://, got "${value}".`)
  }

  return { apiUrl }
}

/** Validated once, when the app starts. */
export const env = parseEnv(import.meta.env)
