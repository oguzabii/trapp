# TRAPP — First-Run Onboarding & Roles (v0.3)

After a real user signs in, TRAPP guides them from an empty account to a usable,
real-data dashboard: **Verein → Team → Kader → erstes Training**. No demo data is
ever created — every step writes the user's own rows through the existing,
RLS-protected server actions.

## Routing & gates

| Where | Logic |
|---|---|
| `/app` layout | Auth gate — no user → `/login` (unchanged from v0.2) |
| Each main page (`/app`, `/app/teams`, …) | `requireClubContext()` — signed-in user **without a club** → `/app/onboarding` |
| `/app/onboarding` | If the user **already has a club** → `/app`; otherwise render the wizard |

All gating is server-side. `getClubContext()` (in `src/lib/membership.ts`) reads
the user's primary `club_memberships` row (RLS-scoped to their own rows).

```
sign in ──▶ has club? ──no──▶ /app/onboarding ──▶ create club ──▶ … ──▶ /app
              │yes
              └──────────────────────────────────▶ /app (dashboard)
```

## The wizard

`src/components/onboarding/OnboardingShell.tsx` is a client wizard. Each step
submits an existing server action; the action now returns the new row's `id`
(`ActionState.id`), which the wizard uses to chain to the next step — no page
reloads, no client-held secrets.

| Step | Component | Action | Fields |
|---|---|---|---|
| 1 Verein | `CreateClubStep` | `createClub` | name, sport (default `football`), city?, country (default `CH`), description? |
| 2 Team | `CreateTeamStep` | `createTeam` | name, sport, age_group?, season?, description? |
| 3 Kader | `AddRosterStep` | `createTeamMember` | first_name, last_name?, role (default `player`), jersey_number?, date_of_birth? |
| 4 Training | `CreateEventStep` | `createEvent` (type `training`) | title, date, start/end time?, location?, notes? |
| 5 Fertig | `FinishStep` | — | summary + CTAs: Zum Dashboard · Anwesenheit erfassen · Weitere Spieler |

The club's membership (and therefore the creator's `club_admin` role) is created
by the existing `handle_new_club` database trigger — the wizard never inserts a
membership directly.

**Interruptions are safe.** Step 3 (Kader) can be skipped. If the user reloads
mid-wizard after the club exists, `/app/onboarding` redirects to `/app`, where the
dashboard's setup checklist resumes the remaining steps. Nothing is lost.

## Progressive dashboard

`/app` derives a setup state from real counts (`getDashboardSummary`):

- no team → **Erstes Team erstellen**
- team, no roster → **Spieler hinzufügen**
- roster, no event → **Training erstellen**
- has event → the real-data dashboard (next event, attendance snapshot, stats)

The "no club" case never reaches the dashboard — `requireClubContext()` already
routed it to onboarding.

## Role-aware UI

`src/lib/roles.ts` provides pure helpers that **mirror the RLS policies** (UX
only, never the security boundary — the database stays authoritative):

| Helper | True for | Gates |
|---|---|---|
| `canManageClub` | club_admin, platform_owner | Club settings create |
| `canManageTeam` | club staff | Team create, roster add, dashboard CTAs |
| `canCreateEvent` | club staff | Event create |
| `canRecordAttendance` | club staff | Attendance save (else read-only list) |
| `canManageSponsors` | club staff | Sponsor / placement create |

"Club staff" = platform_owner, club_admin, coach, assistant_coach. Pages read the
role from `requireClubContext()` and pass a single boolean to each screen, which
hides the relevant create CTA (and shows a read-only empty state) when not
allowed. Absenzen and Mitteilungen creation stays visible to all members and is
enforced server-side by RLS — a deliberately small footprint for now.

## What is real / excluded

- **Real:** every onboarding row is the user's own data, written via RLS-checked
  server actions; the dashboard and reports compute only from those rows.
- **Excluded (unchanged):** no demo/seed data, no guardians UI yet (architecture
  is ready — `player_guardians` exists), no J+S/NDS, no payments, no real
  email/SMS/WhatsApp/push.
