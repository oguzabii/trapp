<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# TRAPP — project guidance

TRAPP is a production-first, mobile-first PWA for Swiss sports clubs (Vereine):
communication, absences, attendance, team organisation and a sponsor board.
See `docs/` for the full picture (start with `docs/product-foundation.md`).

## Hard rules

- **No fake/demo/seed data.** No fake clubs, players, parents, sponsors or events.
  Use real empty states. Test fixtures only inside tests.
- **No secrets in the frontend.** Only `NEXT_PUBLIC_SUPABASE_*`. Never use the
  service-role key or put it in a `NEXT_PUBLIC_*` var. Isolation is via RLS.
- **Privacy:** absence reasons are categories, notes optional, no medical detail,
  no health fields by default.
- **The app must run without Supabase configured** — guard every data path with
  `isSupabaseConfigured()` and fall back to empty results.
- Out of scope for now: auth UI, J+S/NDS, payments, native apps, real
  email/SMS/WhatsApp/push, scraping.

## Conventions

- Pages are Server Components in `src/app/**`; they fetch via `src/lib/queries.ts`
  and pass plain data to client "screen" components in `src/components/screens/**`.
- Mutations go through server actions in `src/lib/actions.ts` (`useActionState`).
- UI primitives live in `src/components/ui/**`; icons are inline SVG in
  `src/components/icons.tsx` (no icon dependency). Brand colour = Tailwind token
  `brand-*` (see `src/app/globals.css`). UI copy is Swiss German.
- DB schema + RLS in `supabase/migrations/`. Keep `src/lib/types.ts` in sync, or
  generate types with `supabase gen types typescript`.

## Before finishing

Run `npm run lint` and `npm run build` and fix all errors.
