# TRAPP — PWA & App Strategy

TRAPP is built **mobile-first** and ships as an installable **PWA**, structured
so a native iOS/Android wrapper can be added later without rewriting the product.

## What's implemented now

- **Web app manifest** (`src/app/manifest.ts`, served at `/manifest.webmanifest`)
  with name, short name, `start_url: /app`, `display: standalone`, theme/background
  colours and SVG icons (`any` + `maskable`).
- **App-like layout**: persistent desktop sidebar, mobile bottom navigation with a
  "Mehr" sheet, and a sticky mobile header.
- **Mobile-first design**: large touch targets (≥44px), responsive grids, safe-area
  insets (`env(safe-area-inset-*)`), `viewport-fit=cover`.
- **Theme colour** and Apple web-app metadata via the Next metadata/viewport APIs.
- **Hermetic build**: system font stack (no external font fetch), inline SVG icons
  (no icon library) — fast, offline-friendly first paint.

## Installability

On supporting browsers, TRAPP can be added to the home screen and launches
standalone into `/app`. Icons are provided as scalable SVG (`/icon.svg`,
`/icon-maskable.svg`).

> Production polish: generate rasterised PNG icons (192/512 + maskable) and an
> Apple touch icon (`apple-icon.png`) for the broadest install support across
> older Android and iOS Safari.

## Not implemented yet (deliberately)

- **Service worker / offline caching.** Not included to avoid stale-cache bugs in
  a foundation. Add via `next-pwa`/Workbox or a hand-written SW when offline and
  background sync requirements are defined.
- **Web Push.** Announcements are in-app today; the data model already includes
  `announcement_reads` for read tracking. Push (VAPID web push, later native
  push) is the planned next step — the UI shows this as an explicit placeholder.

## Path to native

The app is "app-ready": all product logic is in the web layer over a clean
Supabase data API. Options for native later:

1. **Capacitor** wrapper around the PWA → App Store / Play Store, adding native
   push and device APIs incrementally.
2. **Native shells** (SwiftUI / Kotlin) reusing the same Supabase backend and RLS.

Either path reuses the schema, RLS and server actions unchanged.

## Checklist for production PWA hardening

- [ ] Rasterised PNG icon set + `apple-icon`.
- [ ] Service worker with a conservative caching strategy.
- [ ] Web Push (VAPID) wired to announcements.
- [ ] Offline empty/error states and queueing of attendance edits.
- [ ] Lighthouse PWA + performance pass.
