# TRAPP — Security & Privacy

## Privacy by design

TRAPP handles youth sports data, so privacy is part of the foundation:

- **No medical detail.** Absence reasons are coarse categories (krankheit,
  verletzung, schule, familie, ferien, arbeit, anderes). The app never asks for
  diagnoses or health details.
- **Optional notes only.** The absence `note` is optional and free-text; the UI
  explicitly asks users not to enter medical detail.
- **Health data not requested by default.** No dedicated health fields exist.
- **Data minimisation.** Managed players store only what's needed (name, optional
  date of birth, jersey number). Date of birth is optional and shown only as a
  birth year in the UI.
- **Tenant isolation.** All data is scoped to a club; users only see their club(s).

## Secrets handling

- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are used by
  the app. Both are public by design and safe in the browser.
- **The Supabase service-role key is never used in the frontend** and must never
  be placed in any `NEXT_PUBLIC_*` variable. There is no service-role code path
  in the app runtime.
- Data isolation relies on **Row Level Security**, not on hiding keys.

## RLS plan

RLS is **enabled on every table**. Access is decided by membership in
`club_memberships`, evaluated through `SECURITY DEFINER` helper functions so that
membership checks do not recurse into the policies of `club_memberships` itself.

### Helper functions

| Function | Returns true when |
|---|---|
| `is_platform_owner()` | the current user has `profiles.is_platform_owner` |
| `is_club_member(club)` | platform owner, or an active membership in `club` |
| `has_club_role(club, roles[])` | platform owner, or active membership with a role in `roles` |
| `is_club_staff(club)` | `has_club_role(club, {club_admin, coach, assistant_coach})` |

### Policy summary

| Table | Read | Write |
|---|---|---|
| `profiles` | self or platform owner | self (update) |
| `clubs` | club members | insert: any authenticated (creator becomes admin via trigger); update/delete: club_admin |
| `club_memberships` | club members | club_admin |
| `teams` | club members | club staff |
| `team_members` | members of the team's club | staff of the team's club |
| `guardians` | club members | club staff |
| `player_guardians` | members of the player's club | staff of the player's club |
| `events` | club members | club staff |
| `event_responses` | club members | staff, or the responding user (own row) |
| `absences` | club members | staff, or the creator |
| `attendance_records` | club members | club staff (via event's club) |
| `announcements` | club members | club staff |
| `announcement_reads` | own rows | own rows (insert) |
| `sponsors` | club members | club staff |
| `sponsor_placements` | club members | club staff |
| `audit_logs` | platform owner or club_admin | written via `SECURITY DEFINER` paths only |

### Roles → capability (intended)

- **platform_owner** — global oversight (support/operations).
- **club_admin** — full control within a club.
- **coach / assistant_coach** — manage teams, events, attendance, absences,
  announcements, sponsors of their club.
- **guardian** — (future) respond for their child, see relevant info.
- **player** — (future) see own schedule, respond to events.
- **sponsor_contact** — (future) manage own sponsor profile.

## Authentication (implemented in v0.2)

TRAPP ships **real Supabase authentication** — email **magic link** as the primary
method. Details in [`auth-foundation.md`](./auth-foundation.md).

- **Authorization uses `getUser()`** (token validated server-side), never
  `getSession()`, for any access decision.
- **`/app` is gated server-side** in its layout: no user → redirect to `/login`.
- **Session refresh** runs in `src/proxy.ts` (Next.js 16 renamed the `middleware`
  convention to `proxy`) via the official `@supabase/ssr` pattern; it no-ops when
  Supabase is not configured.
- **No fake sessions, no hardcoded users.** New users are created on first
  magic-link sign-in; the `handle_new_user` trigger creates their profile.
- Unconfigured state is honest: `/login` shows "not configured" and `/app`
  redirects there — nothing is faked.

Remaining auth work (not security-blocking): additional providers (password/OAuth),
branded email templates, account management UI.

## Onboarding & role-aware UI (v0.3)

- First-run onboarding creates the user's **own** club; the `handle_new_club`
  trigger makes them `club_admin`. No membership is ever inserted from the client.
- Each `/app` page calls `requireClubContext()`; a signed-in user without a club is
  routed to `/app/onboarding`.
- `src/lib/roles.ts` provides UI helpers (`canManageClub`, `canManageTeam`,
  `canCreateEvent`, `canRecordAttendance`, `canManageSponsors`) that **mirror** the
  RLS policies above. They hide or disable actions in the UI but are **never** the
  security boundary — RLS stays authoritative. Absenzen/Mitteilungen creation is
  intentionally left visible to all members and enforced server-side by RLS.

## Operational notes

- Apply migrations before using real data: `supabase db push` (or `supabase db reset`
  locally). RLS is part of the migrations.
- Audit logging table exists; wire domain events to it via `SECURITY DEFINER`
  functions or trusted server code as the audit requirements firm up.
- Consider enabling Supabase Auth captcha, rate limits and email confirmations
  for production.
