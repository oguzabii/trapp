# TRAPP — Preview-Modus (`/preview`)

A **temporary, public, read-only** visual preview of the TRAPP app interface, so
the product can be deployed and inspected **before** Supabase is connected.

> Preview-Modus is for visual inspection only. It is **not** the product.

## What it is

- A single public route, **`/preview`**, that renders the app shell (sidebar,
  mobile nav) and every section — Dashboard, Teams, Termine, Absenzen,
  Anwesenheit, News, Sponsoren, Berichte, Einstellungen — using the **real screen
  components** populated with **preview-only static data**.
- A persistent banner: *"Preview-Modus: Diese Ansicht zeigt TRAPP ohne
  Supabase-Verbindung. Echte Anmeldung, Daten und Vereine werden später
  aktiviert."* plus a "keine echten Vereinsdaten" label and a `Beispieldaten`
  tag on every section.
- CTAs to **Zur Landing Page** (`/`) and **App mit Supabase starten** (`/login`).
  The landing page links here via **Live Preview ansehen** and a header
  **Preview** link.

## What it is NOT

- **`/app` is unchanged.** It still requires real Supabase Auth: `src/proxy.ts`
  refreshes the session and `src/app/app/layout.tsx` redirects unauthenticated
  users to `/login`. Preview does not touch, weaken, or bypass that gate.
- **No real data.** `/preview` never queries the database. Its content comes from
  `src/lib/preview-data.ts` — clearly-labelled example records that are **never
  written anywhere**. This is not seed data and never reaches the real app.
- **No Supabase, no login required.** `/preview` is fully static and renders with
  zero environment variables — exactly what's needed to deploy and inspect now.

## Read-only by construction

The real screens are rendered with their management flags off:

- `canManage={false}` (Teams, Termine, Absenzen, News, Sponsoren, Einstellungen)
  hides every create button and form — so no form can be opened or submitted.
- `canRecord={false}` (Anwesenheit) renders the attendance list read-only.

Because the create/record entry points are hidden, **no server action is
reachable** from `/preview`. (Server actions are also no-ops without Supabase, so
this is belt-and-suspenders.)

## Files

| File | Role |
|---|---|
| `src/app/preview/page.tsx` | The public `/preview` route (static, `noindex`) |
| `src/components/preview/preview-shell.tsx` | Shell, banner, nav, sections |
| `src/lib/preview-data.ts` | Preview-only static example data (never persisted) |

Supporting change: `AbsencesScreen` and `AnnouncementsScreen` gained an optional
`canManage` prop (defaults to `true`, so the real app is unchanged) so preview can
render them read-only — matching the other screens.

## Before a real customer launch

Preview is temporary. Before launch, **remove or restrict it**:

- **Remove:** delete `src/app/preview/`, `src/components/preview/`,
  `src/lib/preview-data.ts`, and the landing-page "Preview" / "Live Preview
  ansehen" links. Nothing else depends on them.
- **Or restrict:** keep it behind an allowlist/basic-auth check in `src/proxy.ts`,
  or behind a `PREVIEW_ENABLED` env flag, so it's not publicly reachable in
  production.

It is already excluded from search engines (`robots: noindex`).
