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
    login/                  # /login (magic-link sign-in)
    auth/callback/          # /auth/callback (PKCE code exchange)
    app/
      layout.tsx            # App shell + auth gate (redirect to /login)
      onboarding/           # First-run wizard (signed in, no club → here)
      page.tsx              # Dashboard (progressive setup checklist)
      teams/                # Teams + team detail ([teamId])
      events/ absences/ attendance/ announcements/ sponsors/ reports/ settings/
  components/
    brand.tsx               # Logo / brand mark
    icons.tsx               # Inline SVG icon set (no icon dependency)
    app/                    # nav, form-kit
    ui/                     # button, card, badge, form, empty-state, banner, page-header
    screens/                # Client "screen" components per entity
    onboarding/             # OnboardingShell + step components
  lib/
    env.ts                  # Public env access + isSupabaseConfigured()
    supabase/server.ts      # Server client (cookies, anon key) — null when unconfigured
    supabase/client.ts      # Browser client — null when unconfigured
    supabase/middleware.ts  # updateSession() — session refresh used by proxy.ts
    auth.ts                 # getCurrentUser() (authoritative) + display name
    auth-actions.ts         # requestMagicLink() + signOut() server actions
    membership.ts           # getClubContext() / requireClubContext() (club gate)
    roles.ts                # Role-aware UI helpers (mirror RLS)
    queries.ts              # Read layer (server-only) — returns [] when unconfigured
    actions.ts              # Server actions (create/save) — return new row id
    types.ts                # Domain types mirroring the schema
    constants.ts            # Enums, German labels, tones, navigation
    format.ts               # Deterministic Swiss-German date/time formatting
    cn.ts                   # Tiny class-name joiner
  proxy.ts                  # Session refresh on non-asset routes (Next.js "proxy")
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
- **Auth**: `src/proxy.ts` refreshes the Supabase session on every request; the
  `/app` layout enforces access with `getCurrentUser()` and redirects
  unauthenticated users to `/login`. See [`auth-foundation.md`](./auth-foundation.md).
- **Club gate**: each main `/app` page calls `requireClubContext()` — a signed-in
  user without a club is sent to `/app/onboarding`. See
  [`first-run-onboarding.md`](./first-run-onboarding.md).

## "Runs without Supabase" design

Every data path is guarded by `isSupabaseConfigured()`:

- **No env vars** → `createSupabaseServerClient()` returns `null`; `/login` shows a
  clean "not configured" state and `/app` redirects there. Queries still return
  empty arrays defensively.
- **Configured + signed in, no club** → `requireClubContext()` routes to
  `/app/onboarding`.
- **Configured + signed in, with club** → reads are scoped by RLS; writes insert
  with `created_by = auth.uid()` defaults.

The data layer stays defensive (never throws when unconfigured), while being
correct the moment Supabase + Auth are connected.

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

- **Auth** _(v0.2)_: Supabase email magic-link login, `/login` + `/auth/callback`
  routes, session-refresh proxy, and a server-side auth gate on `/app`. See
  [`auth-foundation.md`](./auth-foundation.md).
- **Onboarding & roles** _(v0.3)_: first-run wizard, club gate, progressive
  dashboard, role-aware UI helpers. See [`first-run-onboarding.md`](./first-run-onboarding.md).
- **Generated DB types**: `supabase gen types typescript` (needs a linked/local
  project) can replace the hand-written `lib/types.ts`.
- **Native apps**: the PWA is structured for later wrapping (Capacitor / native
  shell) without rewriting the data layer.
