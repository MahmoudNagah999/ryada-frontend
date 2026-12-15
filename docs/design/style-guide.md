# Style guide

Design tokens for the RYADA dashboard. Components use token names, never raw hex values.

## Colors

| Token | Hex | Use |
|---|---|---|
| `primary` | `#0B5D4B` | Main buttons, links, focus ring |
| `primary-foreground` | `#FFFFFF` | Text on primary |
| `sidebar` | `#0F2A24` | Navigation background |
| `sidebar-foreground` | `#FFFFFF` | Text on sidebar |
| `highlight` | `#F59E0B` | Highlights and badges, sparingly |
| `highlight-foreground` | `#12211C` | Text on highlight (never white) |
| `background` | `#F5F7F6` | Page |
| `card` | `#FFFFFF` | Cards, tables, dialogs |
| `foreground` | `#12211C` | Main text |
| `muted-foreground` | `#5B6B66` | Secondary text |
| `border` | `#E1E8E5` | Dividers and card edges only |
| `input` | `#7A8A85` | Input and outline button edges |
| `destructive` | `#B91C1C` | Delete and void actions |
| `destructive-foreground` | `#FFFFFF` | Text on destructive |

## Status colors

| Token pair (background / text) | Hex | Subscription | Attendance |
|---|---|---|---|
| `success` / `success-foreground` | `#DCFCE7` / `#166534` | Active | Present |
| `danger` / `danger-foreground` | `#FEE2E2` / `#991B1B` | Expired | Absent |
| `warning` / `warning-foreground` | `#FEF3C7` / `#92400E` | | Excused |
| `neutral` / `neutral-foreground` | `#F1F5F9` / `#475569` | No subscription, cancelled | Not recorded |

A status always shows its text, never color alone.

## Typography

| Token | Value |
|---|---|
| `font-sans` | `"IBM Plex Sans", "IBM Plex Sans Arabic", system-ui, sans-serif` |

One family designed for both scripts. Weights: 400, 500, 700.

Sizes use the Tailwind defaults: `text-sm` (tables, labels), `text-base` (body, inputs), `text-lg` (section titles), `text-2xl` (page titles).

## Spacing, radius, size

- Spacing: Tailwind's 4px scale. Inside a card `p-4` (`p-6` from `md`), between sections `gap-6`, between fields `gap-4`.
- Radius: `--radius: 0.5rem` (8px) for buttons, inputs and cards; badges are fully round.
- Touch target: at least 44px high on phones.
- RTL: use logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `text-start`), not left / right.

## Contrast (WCAG 2.1)

Text needs 4.5:1; input edges need 3:1.

| Pair | Ratio |
|---|---|
| `foreground` on `background` / `card` | 15.49 / 16.67 |
| `muted-foreground` on `background` / `card` | 5.22 / 5.62 |
| White on `primary` | 7.83 |
| White on `sidebar` | 15.25 |
| `highlight-foreground` on `highlight` | 7.76 |
| White on `highlight` | 2.15 (fails, do not use) |
| `input` on `card` / `background` | 3.62 / 3.36 |
| `success` pair | 6.49 |
| `danger` pair | 6.80 |
| `warning` pair | 6.37 |
| `neutral` pair | 6.92 |
| White on `destructive` | 6.47 |

## shadcn tokens

shadcn components expect these names, so they are part of the theme. They are not in the original palette.

| Token | Hex | Use |
|---|---|---|
| `secondary` | `#E6EFEC` | Secondary buttons |
| `muted` | `#EEF2F0` | Quiet backgrounds |
| `accent` | `#E6EFEC` | Hover and selected background (not the brand orange, see `highlight`) |