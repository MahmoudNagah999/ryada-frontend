# ADR-001: Frontend stack

- Status: Accepted
- Date: 2026-12-13

## Context

RYADA's club dashboard is a web app that consumes the existing Laravel API (`/api/v1`, Sanctum tokens).

- Every screen with data is behind login, so SEO and server rendering add no value.
- It must work in Arabic (RTL) and English, and attendance must be comfortable on a phone.
- One developer builds it, while learning React. Fewer moving parts is a goal.

## Decision

| Area | Choice | Why |
|---|---|---|
| Build tool | Vite + React + TypeScript | A single-page app (SPA) is enough; types catch mistakes early |
| Server state | TanStack Query | Caching, loading and error states, refresh after mutations |
| Routing | React Router | Protected routes and shared layouts |
| Forms | React Hook Form + Zod | Little boilerplate; one schema gives validation and types |
| Styling | Tailwind CSS + shadcn/ui | Accessible components whose code lives in our repo |
| i18n | i18next (`react-i18next`), ar + en, RTL | Same languages as the API |
| Tests | Vitest + Testing Library | Fits Vite; tests behave like a user |
| Quality | ESLint + Prettier + `tsc --noEmit` | Checked in CI |
| Structure | `src/features/<feature>` | Mirrors the backend domains |

No global state library for now. Local state and React Context cover the signed-in user and UI choices.

### Why TanStack Query and not global state

API data belongs to the server; the browser only holds a copy that can go stale. A global store would make us write loading flags, error handling, caching and refetching by hand. TanStack Query does that, so our own state stays small.

### Token storage

The Sanctum token is stored in `localStorage`, so the user stays signed in after a refresh.

**Risk (XSS):** any JavaScript that runs on our page (injected, or from a compromised package) can read the token and send it elsewhere.

**Mitigations:**

- No `dangerouslySetInnerHTML`.
- Few dependencies, with a committed lock file.
- Logout calls `POST /auth/logout` to revoke the token.
- A `401` response clears the stored token.

These lower the risk but do not remove it. We accept it for v1.0.

## Alternatives

| Alternative | Why not |
|---|---|
| Next.js | Adds a second server to learn and deploy, for SSR and SEO we do not need. It may fit a public results page in v2.0 |
| Redux (or another store) for API data | Manual caching and refetching, more code |
| Plain `fetch` in `useEffect` | Every screen repeats loading and error logic |
| A ready-made component library (for example MUI) | Quicker at first, harder to restyle |
| `httpOnly` cookie (Sanctum SPA auth) | Safer against token theft, but needs CSRF, CORS and domain setup |

## Consequences

- The app deploys as static files; Laravel stays the only server.
- The backend must allow the frontend origin in its CORS settings.
- We own the shadcn/ui component code, including its updates.
- Token storage must be revisited before handling higher risk, or if a third-party script is ever added.