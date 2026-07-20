# LifeHealth Link Studio

A lightweight URL shortener and QR code generator for LifeHealth, built with Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn-style UI primitives, and SQLite via Prisma.

## Features

- **Create short links** with an optional custom slug and label, get a QR code instantly.
- **Stats table** — short URL, destination, total clicks, created date, with copy-to-clipboard, open, delete.
- **Analytics drawer** per link — device type (Mobile / Desktop / Tablet) and OS distribution (iOS / Android / Windows / macOS / Linux), plus a recent activity feed.
- **Redirect engine** at `app/[slug]/route.ts` — parses the user agent, logs a `ClickEvent`, increments the click counter, and 302-redirects, all in one round trip.
- **Downloadable QR codes** generated server-side (`/api/qr`) in LifeHealth emerald.
- Light/dark mode toggle, emerald/slate "clinical" visual identity, and an animated vital-sign line as the page's signature element.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + hand-rolled shadcn-style primitives (`components/ui/*`)
- Prisma ORM + SQLite (single-file DB, zero external services)
- `qrcode` for QR generation, `ua-parser-js` for device/OS detection, `nanoid` for slugs

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Generate the Prisma client + create the SQLite database
npx prisma migrate dev --name init

# 3. Run the dev server
npm run dev
```

Open http://localhost:3000 — create a link, watch the QR dialog pop up, then visit the short link a few times (try different browsers/devices) and open the analytics drawer to see the breakdown fill in.

> Note: this environment's build sandbox could not reach `binaries.prisma.sh` to download the Prisma query engine binary, so a full `next build` wasn't run end-to-end here. `npx tsc --noEmit` passes cleanly and `next build`'s compile step succeeds — the only failure was the engine download, which resolves normally with regular internet access. Running `npm install` and `npx prisma migrate dev` locally will fetch the correct engine for your platform.

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Create/update the SQLite schema |
| `npm run db:studio` | Open Prisma Studio to browse the DB |

## Project structure

```
app/
  [slug]/route.ts          # redirect engine: lookup, UA parse, log click, 302
  api/
    links/route.ts         # GET list / POST create
    links/[id]/route.ts     # DELETE
    links/[id]/analytics/route.ts  # device + OS breakdown, recent events
    qr/route.ts             # server-side PNG QR code generation
  layout.tsx, page.tsx, globals.css
components/
  dashboard.tsx             # top-level client component wiring everything together
  url-form.tsx               # create-link form
  links-table.tsx             # stats table
  analytics-drawer.tsx         # per-link analytics Sheet
  qr-preview-dialog.tsx         # QR preview + download Dialog
  vital-line.tsx, stat-card.tsx, empty-state.tsx, logo.tsx, theme-*.tsx
  ui/                            # shadcn-style primitives (button, card, table, sheet, dialog, tabs, progress, ...)
lib/
  prisma.ts   # PrismaClient singleton
  ua.ts       # user-agent → device type / OS
  slug.ts     # slug generation + validation
  utils.ts    # cn(), date helpers
  types.ts    # shared DTOs
prisma/schema.prisma
```

## Notes on customizing the brand

- Colors live as HSL CSS variables in `app/globals.css` (`--primary`, `--background`, etc.) — both light and dark palettes are emerald/slate based.
- The logo and wordmark are in `components/logo.tsx`.
- The heartbeat/EKG accent line is `components/vital-line.tsx`, used as a divider under the hero.
