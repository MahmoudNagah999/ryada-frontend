# RYADA Frontend

[![CI](https://github.com/MahmoudNagah999/ryada-frontend/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MahmoudNagah999/ryada-frontend/actions/workflows/ci.yml)

The club dashboard of **RYADA**, a multi-tenant SaaS for managing sports clubs and academies. A React single-page app, in Arabic (RTL) and English, that talks to the RYADA REST API.

> **Status:** under active development (v1.0). Tooling, styling, tests and CI are in place; screens are built milestone by milestone. See [screens](docs/screens.md) for the planned screens and the [issues](https://github.com/MahmoudNagah999/ryada-frontend/issues) for progress. Today the app shows a placeholder page.

## What it talks to

The [RYADA backend](https://github.com/MahmoudNagah999/RYADA) (Laravel). The dashboard calls `/api/v1` with a bearer token (Sanctum) and sends the chosen language in `Accept-Language`.

```mermaid
flowchart LR
    User["Club staff<br/>(browser)"] --> SPA["RYADA dashboard<br/>React SPA"]
    SPA -->|"/api/v1 + bearer token<br/>Accept-Language"| API["RYADA API<br/>(Laravel)"]
```

The API enforces permissions. The dashboard only hides what a user cannot do.

## Tech stack

| Area | Tools |
|---|---|
| App | React 19, TypeScript (strict), Vite 8 |
| Styling | Tailwind CSS 4, shadcn/ui (Radix), IBM Plex Sans and IBM Plex Sans Arabic |
| Tests | Vitest, Testing Library (jsdom) |
| Quality | ESLint, Prettier, `tsc`, GitHub Actions |
| Chosen, added with the features that need them | TanStack Query, React Router, React Hook Form with Zod, i18next |

The reasons behind these choices are in [ADR-001](docs/adr/001-frontend-stack.md).

## Getting started

You need Node.js (the version in [`.nvmrc`](.nvmrc); with nvm run `nvm use`) and npm.

```bash
git clone https://github.com/MahmoudNagah999/ryada-frontend.git
cd ryada-frontend
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell the same commands work (`cp` is an alias of `Copy-Item`). Then open <http://localhost:5173>.

### API URL

`.env.local` holds one variable, `VITE_API_URL`: the base URL of the API, including `/api/v1`, without a trailing slash.

| How the backend runs | `VITE_API_URL` |
|---|---|
| Laravel Herd (site `ryada`) | `http://ryada.test/api/v1` |
| Docker Compose | `http://localhost:8080/api/v1` |

The app checks it at startup and shows a clear error when it is missing or invalid. Restart `npm run dev` after changing it.

> `VITE_*` variables are copied into the JavaScript that the browser downloads. They are public: never put a secret in them.

### Running the backend

See the backend README: [Running with Docker](https://github.com/MahmoudNagah999/RYADA#running-with-docker) starts the whole API with one command on Windows. The backend must allow this app's origin through `CORS_ALLOWED_ORIGINS`; the defaults in its `.env.example` and `.env.docker.example` allow `http://localhost:5173` and `http://127.0.0.1:5173`.

### Troubleshooting

| Problem | Fix |
|---|---|
| Blank page and `VITE_API_URL is missing` in the browser console | Create `.env.local` from `.env.example` and restart the dev server. |
| `blocked by CORS policy` in the console | The app must run on an allowed origin. If port 5173 was busy and Vite chose another port, free 5173, or add the new origin to `CORS_ALLOWED_ORIGINS` in the backend. |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type check, then production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run format` / `npm run format:check` | Prettier: write / check only |
| `npm run typecheck` | TypeScript without emitting files |
| `npm test` / `npm run test:watch` | Vitest: one run / watch mode |
| `npm run check` | Lint, format check, type check and tests (what CI runs) |

## Project structure

```text
src/
  app/          # App and providers
  routes/       # Route definitions and guards
  features/     # One folder per topic (players, attendance, ...), created with its first issue
  components/   # Shared UI (components/ui = shadcn/ui)
  hooks/        # Shared hooks
  lib/          # General helpers (env, cn)
  i18n/         # Translations
  test/         # Test setup
docs/
  adr/          # Architecture decision records
  design/       # Style guide, wireframes, mockups
  screens.md    # Screens, routes, permissions, flows
```

Code outside a feature imports it only through `@/features/<feature>`, and shared folders never import from features. ESLint enforces this. Details in [ADR-002](docs/adr/002-frontend-structure.md).

## Quality checks

`npm run check` must pass before a pull request. The same checks run on GitHub Actions as three jobs (`Lint & Typecheck`, `Vitest`, `Build`). The `main` branch is protected: a pull request can be merged only when all three pass and the branch is up to date.

## Documentation

- [ADR-001: Frontend stack](docs/adr/001-frontend-stack.md)
- [ADR-002: Frontend structure](docs/adr/002-frontend-structure.md)
- [Screens and flows](docs/screens.md)
- [Design: style guide, wireframes, mockups](docs/design/README.md)
- [Backend repository](https://github.com/MahmoudNagah999/RYADA)