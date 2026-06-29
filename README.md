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
- **Auth**: real Supabase email magic-link login, session-refresh proxy and
  server-side route protection for `/app`.
- **First-run onboarding**: guided Verein → Team → Kader → Training flow, then a
  progressive, real-data dashboard. Role-aware UI mirrors the RLS policies.
- **Privacy-friendly**: absence reasons are categories, notes optional, no medical detail.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 ·
Supabase (`@supabase/supabase-js` + `@supabase/ssr`) · ESLint 9.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000  (→ /app for the app shell)
```

Without any configuration the landing page works and `/login` shows a clean
"Supabase not configured" state; `/app` requires sign-in, so configure Supabase
(below) to use the app.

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
   > Type generation needs a **linked or local** Supabase project (the CLI reads a
   > live database). Without one, the hand-written [`src/lib/types.ts`](./src/lib/types.ts)
   > is the source of truth and is kept in sync with the migrations by hand.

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

After sign-in, a user without a club is guided through **first-run onboarding**
(Verein → Team → Kader → Training); the dashboard then works from real data. Role
helpers gate management actions in the UI, mirroring the RLS policies. See
[`docs/first-run-onboarding.md`](./docs/first-run-onboarding.md).

## Current scope

**Included**

- Real Supabase auth: email magic link, session-refresh proxy, protected `/app`.
- First-run onboarding (Verein → Team → Kader → Training) + progressive dashboard.
- Role-aware UI helpers mirroring the RLS policies.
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
- [`docs/auth-foundation.md`](./docs/auth-foundation.md) — magic-link auth, callback, proxy
- [`docs/first-run-onboarding.md`](./docs/first-run-onboarding.md) — onboarding flow & role helpers
- [`docs/supabase-setup.md`](./docs/supabase-setup.md) — live project setup, migrations & e2e checklist
- [`docs/preview-mode.md`](./docs/preview-mode.md) — temporary public `/preview` (no Supabase)
- [`docs/deployment-preview.md`](./docs/deployment-preview.md) — deploy the preview to Vercel (no env)

## Project structure

```
src/app          # routes (landing, /login, /auth/callback, /app/*, /app/onboarding)
src/proxy.ts      # Supabase session refresh (Next.js "proxy", formerly middleware)
src/components    # brand, icons, ui/, app/, screens/, onboarding/
src/lib           # env, supabase, auth, membership, roles, queries, actions, types
supabase          # migrations, seed (empty), config
docs              # documentation set
```

## Next recommended step

With onboarding in place, the next step is **guardians for minors**: a UI over the
existing `guardians` / `player_guardians` tables so parents can be linked to
players (and later sign in to see their child's absences). Following that:
multi-club switching for users who belong to several clubs, and generating typed
DB types once a Supabase project is linked.
