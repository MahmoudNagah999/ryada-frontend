# RYADA Dashboard: Screens (v1.0)

Screens are designed from the user's task first. The API follows: anything missing is listed in [API changes](#api-changes) as `A#`.
All API paths are under `/api/v1`.

## UX rules (every screen)

- One primary action per screen.
- Every data screen has four states: loading, empty (with the next action), error, no permission.
- Hide what the user cannot do; never show a button that ends in `403`.
- Arabic (RTL) and English from day one.
- Attendance is used on a phone at the training ground: mobile first.
- `402 subscription.expired` and `403 club.suspended` open a full-page blocked screen (S20).

## Navigation

Players · Attendance · Training groups · Subscriptions · Settings (club, sports, staff).
Notifications are a bell in the header, not a nav item.

After login: Coach lands on `/attendance`, Owner and Staff land on `/players`.
A Referee has no v1.0 task, so they see an empty home with sign out.

## Screens

| ID | Screen | Route | Who (permission) | API | MVP |
|---|---|---|---|---|---|
| S01 | Login | `/login` | Public | `POST /auth/login`, `GET /auth/me` | ✅ |
| S22 | Forgot password | `/forgot-password` | Public | `POST /auth/forgot-password` (A8) | ✅ |
| S23 | Reset password | `/reset-password?token=&email=` | Public | `POST /auth/reset-password` (A8) | ✅ |
| S02 | Register club | `/register` | Public | `POST /auth/register-club` | |
| S03 | Accept invitation | `/invitations/accept?token=` | Public | `POST /auth/accept-invitation`, A9 | |
| S04 | Players list | `/players` | `players.view`: Owner, Staff, Coach | `GET /players` (A2), `GET /club/sports` | ✅ |
| S05 | Add / edit player | `/players/new`, `/players/:id/edit` | `players.manage`: Owner, Staff, Coach | `POST /players`, `GET/PUT /players/{player}` (A3), `GET /club/sports`, `GET /training-groups` | ✅ |
| S06 | Player profile | `/players/:id` | `players.view`; money tabs need their own permission | `GET/DELETE /players/{player}`, `.../sports` (GET, POST, DELETE), `.../subscriptions`, A7 | |
| S07 | New subscription + payment | `/players/:id/subscribe` | `player_subscriptions.manage`: Owner, Staff | `GET /membership-plans`, `POST /players/{player}/subscriptions` (A6) | |
| S08 | Attendance home (today's sessions) | `/attendance` | `attendance.view`: Owner, Staff, Coach (own groups) | `GET /training-groups` (A4) | ✅ |
| S09 | Attendance sheet | `/attendance/:groupId?date=` | `attendance.record`: Owner, Staff, Coach (own group) | `GET/POST /training-groups/{group}/attendance` (A5) | ✅ |
| S10 | Training groups | `/groups` | `training_groups.view`: Owner, Staff, Coach | `GET /training-groups` | ✅ |
| S11 | Add / edit group | `/groups/new`, `/groups/:id/edit` | `training_groups.manage`: Owner, Staff | `GET/POST/PUT /training-groups...`, `GET /club/sports`, `GET /staff` | ✅ |
| S12 | Group members | `/groups/:id` | View: `training_groups.view`; change: `training_groups.manage` | `GET /training-groups/{group}`, `.../players` (GET, POST, DELETE) | ✅ |
| S13 | Club sports | `/settings/sports` | View: `club.view`; change: Owner | `GET /sports`, `GET/POST /club/sports`, `DELETE /club/sports/{sport}` | ✅ |
| S14 | Club profile | `/settings/club` | View: `club.view`; change: `club.update` (Owner) | `GET/PUT /club`, `POST/DELETE /club/logo` | |
| S15 | Staff & invitations | `/settings/staff` | View: `staff.view` (Owner, Staff); change: `staff.manage` (Owner) | `GET /staff`, `PATCH /staff/{user}/role`, `DELETE /staff/{user}`, `/staff/invitations` (GET, POST, DELETE) | |
| S16 | Membership plans | `/subscriptions/plans` | View: `membership_plans.view`; change: `.manage` (Owner, Staff) | `GET/POST /membership-plans`, `GET/PUT /membership-plans/{plan}` | |
| S17 | Subscriptions (due / all) | `/subscriptions` | `player_subscriptions.view`: Owner, Staff, Coach | `GET /player-subscriptions`, `GET /player-subscriptions/due` | |
| S18 | Subscription details & payments | `/subscriptions/:id` | View: `player_subscriptions.view`; payments: `payments.view/manage`; refund: Owner | `GET .../{subscription}`, `.../balance`, `.../payments` (GET, POST), `POST .../renew`, `.../cancel`, `POST /payments/{payment}/void`, `.../refunds` | |
| S19 | Receipt (printable) | `/payments/:id/receipt` | `payments.view`: Owner, Staff | `GET /payments/{payment}/receipt` | |
| S20 | Account blocked | `/blocked` | Any signed-in user | `GET /auth/me`, `POST /auth/logout` | ✅ |
| S21 | Notifications panel | header bell | Any signed-in user | `GET /notifications`, `/unread-count`, `POST /{id}/read`, `/read-all` | |

## Flows

### Daily flow

```mermaid
flowchart TD
    L[S01 Login] --> R{Role}
    R -->|Owner / Staff| P[S04 Players list]
    R -->|Coach| AH[S08 Today's sessions]
    P -->|Add player| F[S05 Player form: details + sports + group]
    F -->|Save| P
    P -->|Attendance in nav| AH
    AH -->|Pick a group| S[S09 Attendance sheet]
    S -->|Save| AH
```

### First-time club setup

A new club has no sports and no groups, so empty states lead the owner through this order.

```mermaid
flowchart LR
    A[S13 Choose sports] --> B[S11 Create group] --> C[S05 Add player] --> D[S09 Take attendance]
```

## Screen notes

- **S04:** shows sports and subscription status; search plus sport, group and status filters.
- **S05:** one form, one Save. National ID fills birth date and gender; without it, both are typed. The group field appears only with `training_groups.manage`, so a Coach does not see it.
- **S08:** today's groups first; other days are one tap away.
- **S09:** Present / Absent / Excused as large buttons, "Mark all present", sticky Save, warning badge for an expired subscription (does not block attendance).
- **S07:** choose a plan, see the total, optionally record the payment in the same step.

## API changes

Verify each against the current Resources before opening a backend issue. Keep changes additive so the mobile client does not break.

| ID | Change | Screens | MVP |
|---|---|---|---|
| A1 | `GET /auth/me` returns role and permissions | all | ✅ |
| A2 | `GET /players` returns sports and subscription status; filters `sport_id`, `training_group_id`, `subscription_status` | S04 | ✅ |
| A3 | `POST/PUT /players` accept `sport_ids` and `training_group_ids` in one transaction (group ids need `training_groups.manage`) | S05 | ✅ |
| A4 | `GET /training-groups` filters by day and "my groups"; returns schedule, coach and player count | S08, S10 | ✅ |
| A5 | Attendance sheet returns each player's subscription status | S09 | ✅ |
| A6 | New subscription accepts an optional payment | S07 | |
| A7 | New `GET /players/{player}/attendance` (history) | S06 | |
| A8 | New forgot / reset password endpoints | S22, S23 | ✅ |
| A9 | New invitation preview by token (club name, email, role) | S03 | |
