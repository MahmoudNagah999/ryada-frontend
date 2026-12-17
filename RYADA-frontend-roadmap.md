# RYADA Frontend - Project Context & Roadmap (v1.0)

> Paste this file at the start of a new chat so Claude can continue from here.
> Backend context lives in `RYADA-roadmap.md` (paste it only when the work touches the API contract).
> Repo: `github.com/MahmoudNagah999/ryada-frontend` (separate repo from the backend). Backend: `github.com/MahmoudNagah999/RYADA`.

## Who / how to work with me
- I'm Mahmoud, a senior backend developer (Laravel/PHP). **I'm learning React now**, and this project is how I practice it.
- Reply in **Egyptian Arabic** mixed with technical English terms. Concise, direct, practical.
- Work **step by step**: one step, wait until I confirm it works, then the next.
- **Explain every concept before the code** (what it is, why we use it, and a Laravel analogy when it helps). I want to understand, not just copy.
- Give **complete, copy-pasteable code blocks**.
- Environment: **Windows**, Node 26 (`.nvmrc`), `npm`. My terminal is sometimes **PowerShell** and sometimes **Git Bash (UCRT64)**: give commands that work in both (`git`, `npm`, `gh`, `cp`, `rm`); create files from the editor (never `>` or PowerShell here-strings). `gh` CLI is installed and logged in.
- PR flow: `git add .` + commit + push, write the PR description to `pr-body.md` (`notepad pr-body.md`), then `gh pr create --title "..." --body-file pr-body.md --label ...`, then `rm pr-body.md`. Always give me the PR description. `main` is protected (see FM1 conventions): the three CI checks must be green, so merge with `gh pr merge --auto --merge --delete-branch` (never `--admin`).
- **Naming:** issue number in the branch and PR title. Branch: `<type>/<issue>-<slug>` (e.g. `chore/7-init-vite`, created with `gh issue develop 7 --name chore/7-init-vite --checkout`). Commit / PR title: `chore(setup): init Vite + React + TypeScript (#7)`. Keep `Closes #N` in the PR body.
- Before `git add .`, run `git status --short` and check for unrelated files. If many files show as modified, run `git diff --stat`: it may be only line endings (see Technical notes).
- Claude cannot run the shadcn CLI or GitHub Actions from its sandbox (network). For those it gives the commands and adapts to the output I paste.

## Learning rules (what makes this plan different from the backend one)
- **Small issues:** one issue = one idea, about 1 to 2 sessions. If an issue grows, split it.
- Every issue has: **Goal**, **What I'll learn**, **Tasks**, **Done when**.
- Issues of a milestone are **detailed just before starting that milestone** (this file only has the outline for the later ones).
- **Wireframe just in time:** the first issue of each feature milestone is a wireframe of its screens. No big design phase up front.
- Order inside every screen: wireframe, then static UI with fake data, then real API, then error states, then a test.

## Goal
Build the club dashboard for RYADA as a **React web app** that consumes `/api/v1` (Laravel + Sanctum). It is a learning project first and a showcase second: small, clean, and finished is better than big and half done. The mobile app (Flutter) comes after v1.0 and is out of scope here.

## UX first (decided 2026-12-13)
- The UI is designed from the user's task, not from the existing API. Good UI and UX come first; the backend can change to fit.
- `docs/screens.md` is the reference for screens (IDs S01-S24), routes, permissions, UX rules and flows. Every issue points to a screen ID. If this roadmap disagrees with it, `screens.md` wins.
- **MVP screens:** S01, S04, S05, S08, S09, S10, S11, S12, S13, S20, S22, S23.
- **Execution order:** FM0, FM1, FM2, FM3, FM5, FM7, then FM4, FM6, FM8, FM9 (the MVP flow ends at attendance).
- **Sport-first navigation:** the sidebar lists the sports, each with Players, Attendance, Training groups, Subscriptions; then All players and Settings. Routes start with `/sports/:sportId`. Coach lands on attendance, Owner and Staff on players.
- Attendance is mobile first.

## Decisions (ADR-001 stack, ADR-002 structure)
| Area | Choice | Why |
|---|---|---|
| Build tool | Vite + React + TypeScript | SPA behind login: no SEO, no SSR needed |
| Server state | TanStack Query | caching, loading and error states, mutations |
| Routing | React Router | protected routes, layouts |
| Forms | React Hook Form + Zod | performance, schema validation |
| Styling | Tailwind CSS + shadcn/ui | components we own, accessible |
| i18n | i18next (ar + en) + RTL | same languages as the API |
| Tests | Vitest + Testing Library | fast, Vite native |
| Quality | ESLint + Prettier + `tsc --noEmit` | CI gate |
| Structure | feature-based folders (`src/features/<feature>`) | mirrors backend domains |
- Next.js is **not** used (see ADR-001). It may come in v2.0 for a public results page.
- Token storage: `localStorage` to start, with the XSS risk written in the ADR.
- Versions in use: React 19, Vite 8, TypeScript ~6.0, Tailwind CSS 4, Vitest 5, ESLint 10, Node 26.

## Backend contract the frontend depends on
- Base: `/api/v1`. Success = `{ "data": ..., "meta": ... }`. Errors = `{ "code", "message" }` (422 adds `errors`). **Branch on `code`, never on `message`.**
- Send `Accept-Language` (ar/en) and `Authorization: Bearer <token>` on every request. Dates are ISO 8601 UTC; the client formats them.
- Public: `POST auth/login`, `POST auth/register-club`. Authenticated: `GET auth/me` (works even for suspended / expired clubs), `POST auth/logout`.
- Error codes to handle: `auth.invalid_credentials` (401), `http.unauthenticated` (401), `http.forbidden` (403), `http.too_many_requests` (429 + `Retry-After`), `validation.failed` (422), `club.suspended` (403), `subscription.expired` (402), `plan.players_limit_reached` / `plan.coaches_limit_reached` (403), plus domain codes (`player.sport_has_enrollments`, `training_group.sport_has_groups`, ...).
- Roles: owner, coach, staff, referee. Permissions: `club.*`, `staff.*`, `players.*`, `membership_plans.*`, `training_groups.*`, `attendance.view|record`, `player_subscriptions.*`, `payments.*`. The UI hides what the user cannot do; the API is what really enforces it.
- **Attendance statuses are three:** present, absent, excused (the first wireframe only had two: fix it in #3).
- Payments are immutable: a mistake is **voided with a reason**. Subscription `expired` is computed from the end date; only `cancelled` is stored. Receipts are JSON (no PDF in v1.0).
- Staff invitation: the email contains a link, so the web app needs an **accept-invitation page**.
- **Bulk import of players moved to v2.0:** no import screen in v1.0.

## Backend changes needed (issues in the `RYADA` repo)
| ID | Change | Needed by | MVP | Backend issue |
|---|---|---|---|---|
| A1 | `GET /auth/me` (and login) returns role and permissions | permissions hook (#44), menu by permission (FM3) | yes | #108 |
| A2 | `GET /players` returns sports and subscription status; filters by sport, group, status | players list and filters (FM5) | yes | not opened |
| A3 | `POST/PUT /players` accept `sport_ids` and `training_group_ids` in one transaction | player form (FM5), group field in the player form (FM7) | yes | not opened |
| A4 | `GET /training-groups` filters by day and "my groups"; returns schedule, coach, player count | attendance home, training groups (FM7) | yes | not opened |
| A5 | Attendance sheet returns each player's subscription status | attendance sheet (FM7) | yes | not opened |
| A6 | New subscription accepts an optional payment | subscribe a player (FM6) | no | not opened |
| A7 | `GET /players/{player}/attendance` | player profile (FM5) | no | not opened |
| A8 | Forgot / reset password | forgot / reset password (#45) | yes | #109 (an older #104 has the same title: close one of them) |
| A9 | Invitation preview by token | accept invitation (#47) | no | #110 |
| A10 | Subscription lists filter by `sport_id` | subscriptions list (FM6) | no | not opened |
| CORS | Only configured origins may read API responses; `Retry-After` exposed | env config (#13) | yes | done (#106, PR #107) |

A1, A8 and A9 have issues (they were created with the FM2 issues). Open the others just before the frontend issue that needs them, after checking them against the current API Resources. Keep changes additive (the mobile client uses the same API). `screens.md` also has these IDs.

## Design artifacts so far
- Canvas (wireframes): Players list, Login, Player form, Attendance, plus one colored Players list sample: https://claude.ai/artifact/7wbCd1XcaP8Ka5rNaFUnqy
- Palette (approved in #4; token details in FM1 conventions): primary `#0B5D4B`, sidebar `#0F2A24`, highlight `#F59E0B` (called accent in the first draft; `accent` is now the hover tint), page `#F5F7F6`, text `#12211C`, muted `#5B6B66`, border `#E1E8E5`.

## GitHub setup
- Labels: `type:feature` `type:chore` `type:test` `type:docs` `type:design` `area:setup` `area:api-client` `area:auth` `area:ui` `area:i18n` `priority:high`
- Milestones: `FM0 Design` `FM1 Setup` `FM2 API Client & Auth` `FM3 App Shell & UI Kit` `FM4 Club & Staff` `FM5 Sports & Players` `FM6 Memberships & Payments` `FM7 Training & Attendance` `FM8 Dashboard & Notifications` `FM9 Quality & Release`
- Branch ruleset `Protect main` (id 29682998) is active since #15: PR required (0 approvals), checks `Lint & Typecheck`, `Vitest` and `Build` required, branch up to date, no force push, no deletion, no bypass.
- Issue numbers: FM0 and FM1 are #1 to #16 and FM2 is #33 to #47 (real GitHub numbers). The outlines of FM3 to FM9 below have no numbers on purpose: GitHub assigns them when each milestone is detailed (numbers are shared with pull requests, so the old planned numbers #17 to #82 do not match).

---

## FM0 Design - DONE (#1 to #6)
- [x] `docs/screens.md` (S01-S24, routes, permissions, UX rules, flows), ADR-001 (stack), wireframes in `docs/design/wireframes/`, `docs/design/style-guide.md`, colored mockups, sport-first clickable prototype.

## FM1 Setup - DONE (#7 to #16)
- [x] **#7** Vite + React + TypeScript. **#8** `strict`, `@/*` alias, `npm run typecheck`.
- [x] **#9** ESLint (typescript-eslint, react-hooks, react-refresh) and Prettier; scripts `lint`, `format`, `format:check`, `check`.
- [x] **#10** feature-based folders, ADR-002, ESLint import boundaries.
- [x] **#11** Tailwind CSS 4 with the design tokens, IBM Plex fonts.
- [x] **#12** shadcn/ui (Button, Input, Label).
- [x] **#13** `VITE_API_URL` + fail-fast `env.ts`; backend CORS (RYADA issue #106, PR #107, merged).
- [x] **#14** Vitest + Testing Library; `npm test` is part of `check`.
- [x] **#15** GitHub Actions + ruleset `Protect main` (proven: a PR with a red check cannot be merged).
- [x] **#16** README (merged, PR #32).

### What FM1 left behind (conventions to follow in every issue)
- **Folders (ADR-002):** `src/{app,routes,features,components,hooks,lib,i18n,test}`. A feature folder is created with its first issue and exposes an `index.ts`. Code outside a feature imports only `@/features/<feature>`; `components`, `hooks`, `lib`, `i18n` never import from `features`, `routes` or `app`. ESLint enforces it with `no-restricted-imports` (alias imports only: relative paths are caught in review).
- **Lint / format:** flat ESLint config on `**/*.{ts,tsx}`; `eslint-config-prettier` last. `react-refresh/only-export-components` is off for `src/components/ui/**` (generated files export helpers such as `buttonVariants`). Prettier: no semicolons, single quotes, trailing commas, width 100, LF; `.prettierignore` skips `dist`, `docs`, `*.md`, `package-lock.json`. `.gitattributes` forces LF. A file saved with CRLF fails `format:check`: run `npm run format`.
- **Tailwind v4 / tokens** (`src/app/index.css`, no `tailwind.config`): colors live in `:root` with the shadcn variable names (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `--radius` 0.5rem) and `@theme inline` maps them to utilities. `@theme` holds the extras: `sidebar`, `highlight` and the status pairs `success`, `danger`, `warning`, `neutral` (each with `-foreground`). **`accent` is the hover / selected tint (#E6EFEC) that shadcn expects; the brand orange is `highlight` (#F59E0B).** `secondary` (#E6EFEC) and `muted` (#EEF2F0) are additions to the original palette (documented in the style guide). Dark mode stays off: `@custom-variant dark` is kept on purpose so `dark:` never follows the OS. Fonts are self-hosted with `@fontsource` (IBM Plex Sans + Arabic, weights 400/500/700) and imported in `main.tsx`.
- **shadcn/ui:** style `radix-nova`, `rtl: true`, lucide icons. `cn` comes from the `cn` package (`src/lib/utils.ts` re-exports it; the components import it from `cn` directly). Add components with `npx shadcn@latest add <name>` (answer No to overwrite), then `npm run format` and `npm run check`. Components use logical classes (`ms-`, `pe-`) so they flip in RTL.
- **Environment:** `.env.example` is committed, real values go in `.env.local` (all other `.env*` are ignored). `VITE_*` values are public. `src/lib/env.ts` validates `VITE_API_URL` when imported (`parseEnv` is the testable part) and `main.tsx` imports it, so a wrong config fails at startup. API URL: Herd `http://ryada.test/api/v1`, Docker `http://localhost:8080/api/v1`. Vite dev origin: `http://localhost:5173`.
- **Backend CORS:** `config/cors.php` allows only `CORS_ALLOWED_ORIGINS` (empty by default; local `.env` has `http://localhost:5173,http://127.0.0.1:5173`), applies to `api/*`, exposes `Retry-After` and `Content-Language`, no cookies. With one allowed origin the library sends that origin on every response (safe: the browser compares). **Open:** the backend `.env.example` still has `INVITATION_ACCEPT_URL=http://localhost:3000/accept-invitation`; point it at the Vite origin and the S03 route when #28 starts.
- **Tests:** Vitest with jsdom, Testing Library (`react`, `user-event`, `jest-dom`), explicit imports (no globals), cleanup in `src/test/setup.ts`, `css: false` (jsdom does not compute CSS: assert class names, not colors), `test.env` sets `VITE_API_URL`. Tests live next to the code as `*.test.ts(x)` and find elements by role and name, like a user. Existing: `button.test.tsx`, `env.test.ts` (6 tests).
- **CI:** `.github/workflows/ci.yml` on every PR and on pushes to `main`; three parallel jobs `Lint & Typecheck`, `Vitest`, `Build`; Node from `.nvmrc` (26). The ruleset requires those three names: renaming a job means updating the ruleset. The ruleset was created with `gh api repos/MahmoudNagah999/ryada-frontend/rulesets --input ruleset.json`.

---

## FM2 API Client & Auth (issues #33 to #47, milestone `FM2 API Client & Auth`)
Every issue has Goal, What I'll learn, Tasks and Done when in GitHub. All page texts are plain English constants until the i18n issue in FM3 (which adds Arabic).

**Core (do in this order)**
- [ ] **#33** feat(auth): token storage helper (`src/lib/auth/token.ts`).
- [ ] **#34** feat(api-client): typed fetch wrapper with `ApiError` (`code`, `status`, `errors`, `retryAfter`; headers incl. `Accept-Language`).
- [ ] **#35** feat(auth): `features/auth` types and API functions (first feature folder).
- [ ] **#36** feat(query): TanStack Query provider and defaults.
- [ ] **#37** feat(routing): React Router, public and private groups, layouts.
- [ ] **#38** feat(auth): `AuthProvider` and `useAuth` (session restore, login, logout).
- [ ] **#39** feat(auth): login page (S01; 401 / 422 / 429).
- [ ] **#40** feat(auth): protected routes and global 401 handling.
- [ ] **#41** feat(auth): logout and session lifecycle.

**Screens and extras**
- [ ] **#42** design: wireframes for S02, S03, S20, S22, S23 (before #43, #45, #46, #47).
- [ ] **#43** feat(auth): account blocked screen (S20; `club.suspended` 403, `subscription.expired` 402).
- [ ] **#44** feat(auth): permissions hook (**needs backend #108, A1**).
- [ ] **#45** feat(auth): forgot and reset password (S22, S23; MVP; **needs backend #109, A8**).
- [ ] **#46** feat(auth): register club page (S02).
- [ ] **#47** feat(auth): accept staff invitation page (S03; optional backend #110, A9; backend `INVITATION_ACCEPT_URL` must point to the web route).

Suggested order after #41: #42, #43, then the backend A1 and A8, then #44 and #45, then #46 and #47.

## FM3 App Shell & UI Kit (outline)
- **feat: i18n setup** (i18next, `en` and `ar` files).
- **feat: RTL and language switcher** - sets `dir` and `lang`, persists the choice, wires `Accept-Language`.
- **feat: layout** - Sidebar + Topbar, responsive, the sport-first sidebar.
- **feat: menu by permission** and landing page by role.
- **feat: FormField component** (label, input, error message).
- **feat: ErrorBanner and API error mapping.**
- **feat: toasts.**
- **feat: ConfirmDialog.**
- **feat: DataTable and Pagination.**
- **feat: StatusBadge, EmptyState, loading skeleton.**
- **feat: error boundary and 404 page.**

## FM4 Club & Staff (outline)
- **design: wireframes** for club profile and staff.
- **feat: club profile view.** **feat: edit profile form** (PUT replaces, null clears). **feat: logo upload and remove** (jpg / png / webp, max 2 MB).
- **feat: staff list** (pagination). **feat: invite staff form.** **feat: pending invitations and revoke.** **feat: change role and remove staff** (Owner only).

## FM5 Sports & Players (outline)
- **design: wireframes** for player profile and club sports.
- **feat: club sports page** (attach / detach, handles `player.sport_has_enrollments`).
- **feat: players list** (S04: table + pagination, sports and subscription status, A2). **feat: filters (sport, group, status), search, sorting** (kept in the URL).
- **feat: player create form** (S05: details + sports, one Save, A3). **feat: national ID field** (derived birth date, age, gender as preview; typed by hand without an ID). **feat: player edit.** **feat: player profile** (S06, attendance history needs A7).
- **feat: manage player sports enrollment.** **feat: plan limit handling** (`plan.players_limit_reached`).

## FM6 Memberships & Payments (outline)
- **design: wireframes** for plans, subscriptions, payments.
- **feat: membership plans list and form.** **feat: subscribe a player** (S07: discount and optional payment in one step, A6). **feat: subscriptions list** (status badges).
- **feat: renew and cancel.** **feat: record a payment and show balance.** **feat: void a payment** (reason required). **feat: receipt view** (printable). **feat: expiring and unpaid list.**

## FM7 Training & Attendance (outline)
- **design: wireframes** for training groups.
- **feat: attendance home** (S08: today's sessions first, A4).
- **feat: training groups list and form** (S10, S11). **feat: group members** (S12).
- **feat: group field in the player form** (only with `training_groups.manage`, A3).
- **feat: attendance sheet** (S09, mobile first, subscription warning badge, A5). **feat: attendance state with `useReducer`** (present / absent / excused, mark all present, sticky Save). **feat: save and edit existing attendance** (upsert, no future dates, Coach only for own groups).

## FM8 Dashboard & Notifications (outline)
- **design: dashboard wireframe** (not MVP; add its row to `screens.md` first). **feat: dashboard cards** (needs a new backend endpoint).
- **feat: notifications bell and panel** (S21). **feat: mark as read and mark all** (no separate page).

## FM9 Quality & Release (outline)
- **test: critical flows** (login, create player, attendance). **chore: code splitting and lazy routes.** **chore: accessibility pass.**
- **chore: production build and deploy** (static hosting or nginx). **docs: README with screenshots and design decisions.** **docs: v1.0.0 release.**

---

## Current status (2026-12-17)
- **FM0 and FM1 are done** (#1 to #16): design, tooling, tokens, shadcn, env + CORS, tests, CI with branch protection, README. `npm run check` (lint, format, typecheck, 6 tests) is green and the three CI checks are required on `main`.
- **FM2 is planned and its issues exist** (#33 to #47, see above). The app is still a placeholder page. **Next: start #33 (token storage helper).**
- Backend issues opened for FM2: #108 (A1), #109 (A8), #110 (A9). An older backend issue #104 has the A8 title too: close the duplicate (keep the one with the detailed tasks, #109, because the frontend issues link to it).
- Backend work still pending for the MVP after FM2: A2 to A5 (see the table). Each one is opened just before the frontend issue that needs it.

## Technical notes (learned so far)
- **Shells:** `>` and here-strings are not portable between PowerShell and Git Bash (PowerShell 5.1 writes UTF-16): create files from the editor. `cp`, `rm`, `git`, `npm`, `gh` work in both. A pager showing `(END)`: press `q` or use `git --no-pager`.
- **Line endings:** `core.autocrlf=true` on this machine. The backend working tree can show ~55 files as modified with an empty `git diff` (only LF vs CRLF, often after Pint). Check `git diff --stat`, never `git add .` blindly there: add files by name. A backend issue to normalize line endings (`.gitattributes`) is still to be opened.
- **Vitest is slow when Windows Defender scans `node_modules`** (24 to 50 s for 6 tests, against 1.4 s elsewhere): exclude the project folder.
- **GitHub timeouts:** `Test-NetConnection api.github.com -Port 443`; before repeating `gh issue create` run `gh issue list` (the first call may have succeeded). Fallback: create the issue on the website and `git checkout -b <type>/<issue>-<slug>`.
- **Vite config** imports `defineConfig` from `vitest/config` (the `test` key). `env.ts` throws on import, so any test that imports it needs `test.env`.
- **Required checks and a new workflow:** a ruleset that requires a check that never ran blocks every PR. Merge the workflow first, then create or change the ruleset. A security or process rule is proven with a throwaway PR (done for the red check: PR #31, closed).
- **Do not guess generated files:** the shadcn Nova preset changed `utils.ts` and the `cn` import compared to what older docs show. Read the file (or ask me to paste it) before writing tests or docs about it.
- **The FM2 issues were created by a one-off script** (`create-fm2-issues.ps1`, kept outside the repo). It skips titles that already exist, so it is safe to run again. Its output is the source of the real numbers above.

## First message to send in the new chat
"Continue RYADA frontend: start #33 (token storage helper). Here is the issue description: ..."