# TRAPP — Live Supabase Setup & End-to-End Verification

How to connect TRAPP to a **real** Supabase project and verify the full flow:
login → onboarding → club → team → roster → first training → dashboard.

> **No secrets in this file.** Real keys go only in `.env.local` (gitignored).
> The **service-role key is never used** by the app and must never be added to a
> `NEXT_PUBLIC_*` variable.

The Supabase CLI is installed as a dev dependency — run it with `npx supabase …`.

---

## 1. Create the Supabase project (cloud)

1. Go to <https://supabase.com/dashboard> → **New project**.
2. Pick an org, name (e.g. `trapp`), a strong **database password** (save it in
   your password manager — you'll need it for `db push`), and a region close to
   Switzerland (e.g. `eu-central-1` / Frankfurt).
3. Wait for provisioning (~2 min).

## 2. Get the URL + anon key → `.env.local`

In the dashboard: **Project Settings → API**.

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Project API keys → `anon` `public`** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Create `.env.local` in the repo root (copy from `.env.example`):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Use the **anon** key, never the `service_role` key. `.env.local` is gitignored.

## 3. Configure Auth Site URL + Redirect URLs

Dashboard: **Authentication → URL Configuration**.

- **Site URL:** `http://localhost:3000`
- **Redirect URLs** (add all you'll use):
  - `http://localhost:3000/auth/callback`  ← `npm run dev`
  - `http://localhost:3100/auth/callback`  ← smoke-test port (`npm run start`)
  - `https://YOUR-DOMAIN/auth/callback`     ← future Vercel production

Also under **Authentication → Providers → Email**: keep **Email** enabled (magic
link). For local inbox testing you can use any real address you control.

## 4. Link the CLI & push migrations

```bash
npx supabase login                      # opens browser, paste the access token
npx supabase link --project-ref <your-ref>   # prompts for the DB password
npx supabase db push                    # applies all migrations (no seed data)
```

`<your-ref>` is the subdomain of your Project URL (`https://<ref>.supabase.co`).
`db push` runs every file in `supabase/migrations/` in order. **Do not** run any
seed — `supabase/seed.sql` is intentionally empty.

## 5. Verify the schema

Dashboard → **SQL Editor**, run each query (expected results noted):

```sql
-- (a) 16 application tables
select count(*) from information_schema.tables
where table_schema = 'public' and table_type = 'BASE TABLE';            -- 16

-- (b) RLS enabled on every public table → expect 0 rows (none without RLS)
select c.relname from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity = false;

-- (c) auth trigger that creates a profile on signup → expect 1 row
select tgname from pg_trigger
where tgrelid = 'auth.users'::regclass and not tgisinternal;            -- on_auth_user_created

-- (d) 10 enums
select typname from pg_type
where typtype = 'e' and typnamespace = 'public'::regnamespace
order by typname;
-- absence_reason, announcement_priority, announcement_target, attendance_status,
-- event_type, membership_status, rsvp_status, sponsor_category, sponsor_level, user_role

-- (e) club-admin trigger present → expect on_club_created
select tgname from pg_trigger
where tgrelid = 'public.clubs'::regclass and not tgisinternal;
```

## 6. Generate DB types (optional but recommended)

After linking:

```bash
npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

This needs the linked project (a live DB). The hand-written `src/lib/types.ts`
remains the app's domain types; the generated file can be layered into the
Supabase clients (`createServerClient<Database>`) as a follow-up. Run
`npm run lint && npm run build` after any type change.

## 7. Local real test

```bash
npm run dev      # http://localhost:3000
```

Expected with env configured:

- `/` opens (landing).
- `/login` shows the **magic-link form** (not the "not configured" state).
- `/app` (while signed out) redirects to `/login`.
- After signing in with the magic link, `/app` redirects to `/app/onboarding`
  (no club yet).

## 8. Real onboarding verification checklist

Use **your own real test account** and **real test data** (no fake/demo records):

- [ ] Request a magic link on `/login`, open it → lands authenticated on `/app`.
- [ ] Redirected to `/app/onboarding` (no club yet).
- [ ] **Step 1** — create your Verein (name, sport, city, country, description).
- [ ] **Step 2** — create your first team (name, age group, season).
- [ ] **Step 3** — add one roster member (first name + optional details).
- [ ] **Step 4** — create the first training (title, date, times).
- [ ] **Step 5** — finish → "Zum Dashboard".
- [ ] `/app` dashboard shows the next training + real counts (no setup checklist).
- [ ] `/app/teams` shows the team; open it → the roster member is listed.
- [ ] `/app/events` shows the training.
- [ ] `/app/attendance` → pick the training → the roster member appears; save.
- [ ] **Refresh every page** → all data persists (it's in Postgres, not memory).
- [ ] Sign out (sidebar / "Mehr") → `/app` redirects to `/login` again.

## Notes

- All access is enforced by **RLS**; the creator becomes `club_admin` via the
  `on_club_created` trigger. No membership is inserted from the client.
- If `db push` reports "already applied", the schema is already current.
- To reset a **local** shadow DB you'd use `npx supabase db reset`; never run a
  destructive reset against a project holding real data.
