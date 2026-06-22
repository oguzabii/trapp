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

### Note on writing data

This foundation has **no login UI yet**. With Supabase connected but no signed-in
user, reads return empty (RLS) and create actions return a clear
"Anmeldung nötig" message. Adding **Supabase Auth** is the documented next step
(the data layer is already auth-ready) — see
[`docs/security-and-privacy.md`](./docs/security-and-privacy.md).

## Current scope

**Included**

- Full app shell, all routes, real create/list flows wired to server actions.
- Per-team roster management (so attendance & absences are meaningful).
- Reports computed only from real attendance rows.
- Complete Supabase schema migration + RLS policies.
- PWA basics (manifest, app-like mobile/desktop layout).

**Intentionally excluded (for now)**

- Authentication / login UI (architecture is auth-ready).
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

## Project structure

```
src/app          # routes (landing + /app/*)
src/components    # brand, icons, ui/, app/, screens/
src/lib           # env, supabase clients, queries, actions, types, constants
supabase          # migrations, seed (empty), config
docs              # documentation set
```

## Next recommended step

Add **Supabase Auth** (email magic link or password), a `/login` route and Next
middleware for session refresh. Everything else — schema, RLS, server actions,
empty states — is already in place to light up real, club-scoped data.
