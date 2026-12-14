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
- Environment: **Windows + PowerShell**, Node LTS, `npm`. Adapt any bash commands. `gh` CLI is installed and logged in.
- PR flow: `git add .` + commit + push, write the PR description to `pr-body.md`, then `gh pr create --title "..." --body-file pr-body.md --label ...`, then `Remove-Item pr-body.md`. Always give me the PR description.
- **Naming:** issue number in the branch and PR title. Branch: `<type>/<issue>-<slug>` (e.g. `chore/7-init-vite`, created with `gh issue develop 7 --name chore/7-init-vite --checkout`). Commit / PR title: `chore(setup): init Vite + React + TypeScript (#7)`. Keep `Closes #N` in the PR body.
- Before `git add .`, run `git status --short` and check for unrelated files.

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

## Decisions (proposed, confirmed in issue #2 as ADR-001)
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
| ID | Change | Needed by | MVP |
|---|---|---|---|
| A1 | `GET /auth/me` returns role and permissions | #21, #25 | yes |
| A2 | `GET /players` returns sports and subscription status; filters by sport, group, status | #50, #51 | yes |
| A3 | `POST/PUT /players` accept `sport_ids` and `training_group_ids` in one transaction | #52, #54, N3 | yes |
| A4 | `GET /training-groups` filters by day and "my groups"; returns schedule, coach, player count | N2, #68 | yes |
| A5 | Attendance sheet returns each player's subscription status | #70 | yes |
| A6 | New subscription accepts an optional payment | #60 | no |
| A7 | `GET /players/{player}/attendance` | #55 | no |
| A8 | Forgot / reset password | N1 | yes |
| A10 | Subscription lists filter by `sport_id` | #61 | no |
| A9 | Invitation preview by token | #28 | no |

Check each against the current API Resources before opening its issue. Keep changes additive (the mobile client uses the same API). `screens.md` also has these IDs.

## Design artifacts so far
- Canvas (wireframes): Players list, Login, Player form, Attendance, plus one colored Players list sample: https://claude.ai/artifact/7wbCd1XcaP8Ka5rNaFUnqy
- Proposed palette (not final until I approve it in #4): primary `#0B5D4B`, sidebar `#0F2A24`, accent `#F59E0B`, page `#F5F7F6`, text `#12211C`, muted `#5B6B66`, border `#E1E8E5`.

## GitHub setup
- Labels: `type:feature` `type:chore` `type:test` `type:docs` `type:design` `area:setup` `area:api-client` `area:auth` `area:ui` `area:i18n` `priority:high`
- Milestones: `FM0 Design` `FM1 Setup` `FM2 API Client & Auth` `FM3 App Shell & UI Kit` `FM4 Club & Staff` `FM5 Sports & Players` `FM6 Memberships & Payments` `FM7 Training & Attendance` `FM8 Dashboard & Notifications` `FM9 Quality & Release`
- Branch ruleset `Protect main` (PR required, checks pass, up-to-date branch, no force push) is added in #15.
- Issue numbers below are the planned order; GitHub assigns the real ones.

---

## FM0 Design (detailed)

**#1 docs: screens inventory and user flows** (`type:docs`)
- Goal: one list of every v1.0 screen and how the user moves between them.
- I'll learn: thinking in screens and flows before components.
- Tasks: [ ] `docs/screens.md` with each screen, its route, who can see it (role / permission) and the API endpoints it uses. [ ] Mark the MVP screens. [ ] A Mermaid flow diagram (login, players, add player, attendance).
- Done when: every later issue can point to a row in this file.

**#2 docs: ADR-001 frontend stack** (`type:docs`)
- Goal: write down the stack decisions above with the reasons.
- I'll learn: why SPA vs Next.js, why TanStack Query instead of putting API data in global state.
- Tasks: [ ] `docs/adr/001-frontend-stack.md` (context, decision, alternatives, consequences). [ ] Include the token storage risk.
- Done when: the ADR is merged and the table above matches it.

**#3 design: save the wireframes in the repo** (`type:design`)
- Goal: keep the wireframes with the code.
- Tasks: [ ] Export Login, Players list, Player form and Attendance to `docs/design/wireframes/` (PNG). [ ] Update to match `screens.md`: **Excused** status, sports and group in the Player form, new nav, mobile Attendance. [ ] Link the canvas in `docs/design/README.md`.
- Done when: the images are in the repo and Attendance shows three statuses.

**#4 design: design tokens and style guide** (`type:design`, `area:ui`)
- Goal: one agreed palette, typography and spacing.
- I'll learn: what a design token is and how it becomes a Tailwind theme value.
- Tasks: [ ] Approve or change the palette. [ ] Pick fonts (one Latin, one Arabic-friendly). [ ] Spacing, radius, status colors (active / expired / none). [ ] Check text contrast. [ ] `docs/design/style-guide.md`.
- Done when: the token list is final and ready to copy into Tailwind (#11).

**#5 design: colored mockups for Login and Players list** (`type:design`)
- Tasks: [ ] Login in color. [ ] Review the Players list sample with the final tokens.
- Done when: both are approved.

**#6 design: clickable prototype of the MVP flow** (`type:design`)
- Goal: a colored, clickable flow: Login, Players list, Add player (with sport and group), Attendance.
- Done when: I can click through it and the flow feels right.

## FM1 Setup (detailed)

**#7 chore: init Vite + React + TypeScript** (`type:chore`, `area:setup`)
- Goal: a running empty app.
- I'll learn: what Vite does, the files it generates (`index.html`, `main.tsx`, `App.tsx`), `npm run dev`.
- Tasks: [ ] Create the project inside the repo root. [ ] Remove demo code. [ ] Show a simple "RYADA" page.
- Done when: `npm run dev` and `npm run build` both work.

**#8 chore: strict TypeScript and path alias** (`type:chore`, `area:setup`)
- I'll learn: `tsconfig` options (`strict`), the `@/` import alias.
- Tasks: [ ] `strict` on. [ ] `@/*` alias in `tsconfig` and `vite.config.ts`. [ ] `npm run typecheck` script.
- Done when: an import like `@/app/App` resolves in the editor and in the build.

**#9 chore: ESLint and Prettier** (`type:chore`, `area:setup`)
- I'll learn: the rules of hooks, why a linter matters in React.
- Tasks: [ ] ESLint with `react-hooks` rules. [ ] Prettier config. [ ] Scripts `lint`, `format`, `check` (lint + typecheck + test later).
- Done when: `npm run check` is green.

**#10 chore: folder structure and ADR-002** (`type:chore`, `area:setup`)
- I'll learn: feature-based structure vs layer-based.
- Tasks: [ ] `src/{app,components,features,lib,hooks,routes,i18n}`. [ ] One short ADR. [ ] Rule: a feature never imports another feature's internals.
- Done when: the structure and rule are documented.

**#11 chore: Tailwind CSS with our tokens** (`type:chore`, `area:ui`)
- I'll learn: utility classes, how the theme holds our design tokens.
- Tasks: [ ] Install Tailwind. [ ] Add the tokens from #4. [ ] Style the placeholder page with them.
- Done when: the page uses the project colors.

**#12 chore: shadcn/ui init with first components** (`type:chore`, `area:ui`)
- I'll learn: components you own (copied into the repo) vs a UI library, and `cn()`.
- Tasks: [ ] Init shadcn. [ ] Add Button, Input, Label. [ ] Small demo page, removed after.
- Done when: a Button with our primary color renders.

**#13 chore: environment config and CORS** (`type:chore`, `area:setup`)
- I'll learn: `import.meta.env`, why `VITE_` variables are public, what CORS is.
- Tasks: [ ] `.env.example` with `VITE_API_URL`. [ ] A typed `env.ts` that fails fast if it is missing. [ ] **Backend PR:** allow the Vite origin in `config/cors.php`.
- Done when: a test `fetch` to `GET /api/v1/auth/me` from the browser reaches the API (401 is fine).

**#14 chore: Vitest and Testing Library** (`type:chore`, `area:setup`)
- I'll learn: how to test a component the way a user uses it.
- Tasks: [ ] Install and configure (jsdom). [ ] One real test for a small component. [ ] `npm test` script.
- Done when: the test runs and passes.

**#15 ci: GitHub Actions and branch protection** (`type:chore`, `area:setup`)
- Tasks: [ ] Workflow: install, lint, typecheck, test, build. [ ] Ruleset `Protect main` like the backend.
- Done when: a PR cannot merge with a red check.

**#16 docs: README skeleton** (`type:docs`)
- Tasks: [ ] What it is, stack, how to run, scripts, folder structure, links to the ADRs and the backend repo.
- Done when: a stranger can run the app from the README.

---

## FM2 API Client & Auth (outline)
- **#17 feat: API client** - fetch wrapper: base URL, JSON, `Authorization` and `Accept-Language` headers, and a typed `ApiError { code, message, errors? }`.
- **#18 feat: auth types and token storage** - types for `me` and login, a small token storage helper.
- **#19 feat: TanStack Query setup** - provider, defaults, devtools; first `useQuery`.
- **#20 feat: routing** - React Router, public and private route groups, layouts.
- **#21 feat: AuthContext** - current user state, login and logout functions, `me` on startup.
- **#22 feat: Login page** - React Hook Form + Zod, handles 401 / 422 / 429 (Retry-After), loading state.
- **#23 feat: ProtectedRoute and global 401 handling** - redirect to login, clear the token.
- **#24 feat: logout and session restore** - refresh keeps the user signed in.
- **#25 feat: permissions hook** - `can('players.manage')` (depends on the `me` answer, see the open question).
- **#26 feat: subscription status screen** - `403 club.suspended` and `402 subscription.expired`.
- **#27 feat: register-club page.**
- **#28 feat: accept-invitation page** (S03; club preview needs A9).
- **N1 feat: forgot / reset password** (MVP; S22, S23, needs A8).

## FM3 App Shell & UI Kit (outline)
- **#29 feat: i18n setup** (i18next, `en` and `ar` files).
- **#30 feat: RTL and language switcher** - sets `dir` and `lang`, persists the choice, wires `Accept-Language`.
- **#31 feat: layout** - Sidebar + Topbar, responsive, the sport-first sidebar.
- **#32 feat: menu by permission** and landing page by role.
- **#33 feat: FormField component** (label, input, error message).
- **#34 feat: ErrorBanner and API error mapping.**
- **#35 feat: toasts.**
- **#36 feat: ConfirmDialog.**
- **#37 feat: DataTable and Pagination.**
- **#38 feat: StatusBadge, EmptyState, loading skeleton.**
- **#39 feat: error boundary and 404 page.**

## FM4 Club & Staff (outline)
- **#40 design: wireframes** for club profile and staff.
- **#41 feat: club profile view.** **#42 feat: edit profile form** (PUT replaces, null clears). **#43 feat: logo upload and remove** (jpg / png / webp, max 2 MB).
- **#44 feat: staff list** (pagination). **#45 feat: invite staff form.** **#46 feat: pending invitations and revoke.** **#47 feat: change role and remove staff** (Owner only).

## FM5 Sports & Players (outline)
- **#48 design: wireframes** for player profile and club sports.
- **#49 feat: club sports page** (attach / detach, handles `player.sport_has_enrollments`).
- **#50 feat: players list** (S04: table + pagination, sports and subscription status, A2). **#51 feat: filters (sport, group, status), search, sorting** (kept in the URL).
- **#52 feat: player create form** (S05: details + sports, one Save, A3). **#53 feat: national ID field** (derived birth date, age, gender as preview; typed by hand without an ID). **#54 feat: player edit.** **#55 feat: player profile** (S06, attendance history needs A7).
- **#56 feat: manage player sports enrollment.** **#57 feat: plan limit handling** (`plan.players_limit_reached`).

## FM6 Memberships & Payments (outline)
- **#58 design: wireframes** for plans, subscriptions, payments.
- **#59 feat: membership plans list and form.** **#60 feat: subscribe a player** (S07: discount and optional payment in one step, A6). **#61 feat: subscriptions list** (status badges).
- **#62 feat: renew and cancel.** **#63 feat: record a payment and show balance.** **#64 feat: void a payment** (reason required). **#65 feat: receipt view** (printable). **#66 feat: expiring and unpaid list.**

## FM7 Training & Attendance (outline)
- **#67 design: wireframes** for training groups.
- **N2 feat: attendance home** (S08: today's sessions first, A4).
- **#68 feat: training groups list and form** (S10, S11). **#69 feat: group members** (S12).
- **N3 feat: group field in the player form** (only with `training_groups.manage`, A3).
- **#70 feat: attendance sheet** (S09, mobile first, subscription warning badge, A5). **#71 feat: attendance state with `useReducer`** (present / absent / excused, mark all present, sticky Save). **#72 feat: save and edit existing attendance** (upsert, no future dates, Coach only for own groups).

## FM8 Dashboard & Notifications (outline)
- **#73 design: dashboard wireframe** (not MVP; add its row to `screens.md` first). **#74 feat: dashboard cards** (needs a new backend endpoint).
- **#75 feat: notifications bell and panel** (S21). **#76 feat: mark as read and mark all** (no separate page).

## FM9 Quality & Release (outline)
- **#77 test: critical flows** (login, create player, attendance). **#78 chore: code splitting and lazy routes.** **#79 chore: accessibility pass.**
- **#80 chore: production build and deploy** (static hosting or nginx). **#81 docs: README with screenshots and design decisions.** **#82 docs: v1.0.0 release.**

---

## Current status (2026-12-14)
- **FM0 done** (#1-#6): `docs/screens.md`, ADR-001, wireframes, style guide, mockups, sport-first prototype. Forgot password is in the MVP.
- **#7 done:** Vite app converted to TypeScript ~6.0, demo removed.
- **#8 done:** `strict`, `@/*` alias (`tsconfig.json` + `vite.config.ts`), `npm run typecheck`, `src/app/App.tsx`.
- **Next: #9.**
- ESLint still targets `.js` / `.jsx` only; fix it in the linting issue.
- Commands are for **PowerShell**. Give copy-paste blocks and test them before sending.
- Issue numbers after #16 are planned order only (shared with PRs). N1-N3 have no number yet.

## First message to send in the new chat
"Continue RYADA frontend: start #9. Here is the issue description: ..."