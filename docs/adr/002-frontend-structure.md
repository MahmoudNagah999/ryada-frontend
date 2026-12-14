# ADR-002: Frontend structure

- Status: Accepted
- Date: 2026-12-14

## Context

The app will grow to many screens (see `docs/screens.md`). Code for one topic should be easy to find and change without breaking other topics. The backend already groups code by domain.

## Decision

Feature-based structure:

| Folder | Content |
|---|---|
| `src/app` | `App` and providers |
| `src/routes` | Route definitions and guards |
| `src/features/<feature>` | Everything about one topic: components, hooks, API calls, types |
| `src/components` | Shared UI |
| `src/hooks` | Shared hooks |
| `src/lib` | General helpers (API client, formatting) |
| `src/i18n` | Translation setup and files |

A feature folder is created with its first issue, not in advance.

Navigation is sport-first, but the code is not split by sport: `sportId` comes from the route.

## Rules

1. Each feature has an `index.ts`: its public API.
2. Code outside a feature imports only from `@/features/<feature>`, never from a deeper path. A feature never imports another feature's internals.
3. Inside a feature, use relative imports.
4. `components`, `hooks`, `lib` and `i18n` never import from `features`, `routes` or `app`.

## Alternatives

**Layer-based** (`components/`, `hooks/`, `api/` for the whole app): simple at first, but one change touches many folders and each folder keeps growing.

## Consequences

- One topic lives in one folder.
- Each feature needs an `index.ts` to keep up to date.
- Some code needs a decision: keep it in a feature, or move it to a shared folder. Move it only when a second feature needs it.