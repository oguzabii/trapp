# TRAPP — Die Team-App für Sportvereine

**Schluss mit WhatsApp-Chaos im Verein.** Termine, Absenzen, Anwesenheit und
Sponsoren einfach organisiert — eine mobile-first PWA für Schweizer Sportvereine.

TRAPP is a **production-first foundation** (not a demo): no fake clubs, players,
parents, sponsors or seeded data. When there's no data, you see real empty states.

---

## Features

- **Landing page** explaining problem, solution, audiences and the sponsor-funded free model.
- **App** (`/app`) with dashboard + nine sections: Teams (incl. roster), Termine,
  Absenzen, Anwesenheit, Mitteilungen, Sponsoren, Berichte, Einstellungen.
- **Mobile-first PWA**: installable manifest, bottom navigation, desktop sidebar,
  large touch targets, safe-area handling.
- **Supabase-ready**: full schema migration + Row Level Security plan; the app
  runs with or without Supabase configured.
- **Auth**: real Supabase email magic-link login, session-refresh middleware and
  server-side route protection for `/app`.
- **Privacy-friendly**: absence reasons are categories, notes optional, no medical detail.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 ·
Supabase (`@supabase/supabase-js` + `@supabase/ssr`) · ESLint 9.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000  (→ /app for the app shell)
```

The app works immediately **without any configuration** — it shows real empty
states and a banner indicating Supabase is not connected.

### Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (type-check + compile) |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |

## Environment variables

Copy `.env.example` → `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=        # https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # public anon key (safe in the browser)
```

> **Never** put the Supabase **service-role** key in the frontend or in any
> `NEXT_PUBLIC_*` variable. Data isolation is enforced by RLS, not by hiding keys.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com) and copy the URL +
   anon key into `.env.local`.
2. Install the [Supabase CLI](https://supabase.com/docs/guides/cli) and link:
   ```bash
   supabase link --project-ref <your-ref>
   ```
3. Apply the migrations (schema + RLS):
   ```bash
   supabase db push
   ```
   Locally you can instead run `supabase start` then `supabase db reset`.
4. (Optional) Generate typed DB types:
   ```bash
   supabase gen types typescript --linked > src/lib/supabase/database.types.ts
   ```

Migrations live in [`supabase/migrations`](./supabase/migrations).
`supabase/seed.sql` is intentionally empty — TRAPP creates no demo data.

### Authentication

TRAPP uses **Supabase email magic-link** auth. `/app` requires a signed-in user;
unauthenticated visitors are redirected to `/login`. When Supabase is **not**
configured, `/login` shows a clean "not configured" state and `/app` redirects to
it. New users are created on first magic-link sign-in, and their `profiles` row is
created by the `handle_new_user` database trigger (no fabricated profile data).
See [`docs/auth-foundation.md`](./docs/auth-foundation.md).

In the Supabase dashboard, enable the Email provider and add `<origin>/auth/callback`
to the allowed redirect URLs (Site URL = your app origin).

## Current scope

**Included**

- Real Supabase auth: email magic link, session middleware, protected `/app`.
- Full app shell, all routes, real create/list flows wired to server actions.
- Per-team roster management (so attendance & absences are meaningful).
- Reports computed only from real attendance rows.
- Complete Supabase schema migration + RLS policies.
- PWA basics (manifest, app-like mobile/desktop layout).

**Intentionally excluded (for now)**

- J+S / NDS integration & exports.
- Payment / billing.
- Native iOS/Android apps (PWA is app-ready for later wrapping).
- Real email / SMS / WhatsApp / push sending (in-app only; push prepared).
- Scraping / external ingestion.

## Documentation

- [`docs/product-foundation.md`](./docs/product-foundation.md) — positioning, scope, principles
- [`docs/architecture.md`](./docs/architecture.md) — stack, structure, rendering model
- [`docs/data-model.md`](./docs/data-model.md) — tables, roles, enums, decisions
- [`docs/sponsor-model.md`](./docs/sponsor-model.md) — sponsor board & funding model
- [`docs/pwa-app-strategy.md`](./docs/pwa-app-strategy.md) — PWA now, native later
- [`docs/security-and-privacy.md`](./docs/security-and-privacy.md) — RLS plan & privacy
- [`docs/auth-foundation.md`](./docs/auth-foundation.md) — magic-link auth, callback, middleware

## Project structure

```
src/app          # routes (landing + /app/*)
src/components    # brand, icons, ui/, app/, screens/
src/lib           # env, supabase clients, queries, actions, types, constants
supabase          # migrations, seed (empty), config
docs              # documentation set
```

## Next recommended step

With auth in place, the next step is **first-run onboarding**: after sign-in,
guide a new user to create their club (the trigger already makes them
`club_admin`), then their first team, roster and event — turning the empty states
into real, club-scoped data. Following that: role-aware UI gating and generated
DB types (`supabase gen types typescript`).
