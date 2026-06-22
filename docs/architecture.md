# TRAPP — Architecture

## Stack

- **Next.js 16** (App Router) with **React 19** and **TypeScript** (strict).
- **Tailwind CSS v4** (CSS-first `@theme` tokens, system font stack — no external font fetch).
- **Supabase** (`@supabase/supabase-js` + `@supabase/ssr`) for Postgres, Auth and RLS.
- **ESLint 9** (flat config, `eslint-config-next`).
- Mobile-first **PWA** (web manifest, app-like layout, safe-area handling).

## Directory layout

```
src/
  app/
    layout.tsx              # Root layout: metadata, PWA, viewport, fonts
    manifest.ts             # Web app manifest (served at /manifest.webmanifest)
    icon.svg                # Favicon (file-based metadata)
    page.tsx                # Public landing page
    app/
      layout.tsx            # App shell: sidebar + bottom nav + mobile header
      page.tsx              # Dashboard
      teams/                # Teams + team detail ([teamId])
      events/ absences/ attendance/ announcements/ sponsors/ reports/ settings/
  components/
    brand.tsx               # Logo / brand mark
    icons.tsx               # Inline SVG icon set (no icon dependency)
    app/                    # nav, form-kit, supabase-status banner
    ui/                     # button, card, badge, form, empty-state, banner, page-header
    screens/                # Client "screen" components per entity
  lib/
    env.ts                  # Public env access + isSupabaseConfigured()
    supabase/server.ts      # Server client (cookies, anon key) — null when unconfigured
    supabase/client.ts      # Browser client — null when unconfigured
    queries.ts              # Read layer (server-only) — returns [] when unconfigured
    actions.ts              # Server actions (create/save) — graceful states
    types.ts                # Domain types mirroring the schema
    constants.ts            # Enums, German labels, tones, navigation
    format.ts               # Deterministic Swiss-German date/time formatting
    cn.ts                   # Tiny class-name joiner
supabase/
  migrations/               # SQL: schema + RLS
  seed.sql                  # Empty by design
  config.toml               # Supabase CLI config
docs/                       # This documentation set
```

## Rendering model

- **Pages are Server Components.** They fetch via `lib/queries.ts` and pass plain
  data to client "screen" components.
- **Screens are Client Components.** They own local UI state (open/closed forms,
  attendance selection) and submit through **server actions** (`lib/actions.ts`)
  using React 19 `useActionState`.
- `/app/*` is marked `dynamic = "force-dynamic"` (per-user, per-club data; never
  statically cached). The landing page `/` is static.

## "Runs without Supabase" design

Every data path is guarded by `isSupabaseConfigured()`:

- **No env vars** → `createSupabaseServerClient()` returns `null`, queries return
  empty arrays, and the UI shows real empty states. A banner explains the state.
- **Configured but no signed-in user** → write actions return a friendly
  "Anmeldung nötig" state (auth is the documented next step) instead of leaking
  raw RLS errors.
- **Configured + authenticated** → reads are scoped by RLS; writes insert with
  `created_by = auth.uid()` defaults.

This makes the foundation runnable and demonstrable with zero configuration,
while being correct the moment Supabase + Auth are connected.

## Data flow (write)

```
Client screen (form, useActionState)
  → server action 'use server' (lib/actions.ts)
     → authed(): resolve Supabase client + user (or early-return state)
     → validate FormData
     → supabase.from(...).insert(...)   # RLS enforces club scope
     → revalidatePath(...)              # refresh server-rendered data
  → screen receives new props on re-render
```

## Multi-tenancy

`clubs` is the tenant root. Every domain row carries (directly or via a parent)
a `club_id`. Membership in `club_memberships` determines access, enforced by RLS
helper functions. See [`security-and-privacy.md`](./security-and-privacy.md).

## Future-proofing

- **Auth**: add Supabase Auth + a `/login` route and middleware for session
  refresh; the server client already reads/writes cookies via `@supabase/ssr`.
- **Generated DB types**: `supabase gen types typescript` can replace the
  hand-written `lib/types.ts`.
- **Native apps**: the PWA is structured for later wrapping (Capacitor / native
  shell) without rewriting the data layer.
