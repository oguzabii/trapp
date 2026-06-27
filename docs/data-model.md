# TRAPP — Data Model

All tables live in `public` and are defined in
`supabase/migrations/20260622090000_init.sql`. RLS is in
`supabase/migrations/20260622090100_rls.sql`. The v0.3 migration
`supabase/migrations/20260622090200_onboarding_fields.sql` adds `clubs.country`
(default `CH`) and `clubs.description`, and replaces `team_members.birth_year`
with an optional `team_members.date_of_birth`.

## Tenancy

`clubs` is the tenant root. Domain rows are scoped to a club either directly
(`club_id`) or through a parent (e.g. `team_members` → `teams.club_id`).

## Entities

| Table | Purpose | Key columns |
|---|---|---|
| `profiles` | App profile, 1:1 with `auth.users` | `id` (=auth uid), `is_platform_owner` |
| `clubs` | Tenant root | `name`, `slug`, `sport`, `city`, `canton`, `country`, `description`, `created_by` |
| `club_memberships` | User ↔ club with role | `club_id`, `profile_id`, `role`, `status` |
| `teams` | Mannschaft / Riege / Gruppe | `club_id`, `name`, `sport`, `age_group`, `season` |
| `team_members` | Roster entry | `team_id`, `profile_id?`, `first_name`, `last_name`, `role`, `jersey_number`, `date_of_birth?` |
| `guardians` | Parent / legal guardian | `club_id`, `profile_id?`, `full_name`, contact |
| `player_guardians` | Player ↔ guardian | `player_team_member_id`, `guardian_id`, `relationship` |
| `events` | Termine | `club_id`, `team_id`, `type`, `event_date`, `start_time`, `end_time`, `location`, `meet_time` |
| `event_responses` | RSVP | `event_id`, `team_member_id`, `status` |
| `absences` | Abmeldungen | `team_member_id`, `reason`, `note?`, `start_date`, `end_date?` |
| `attendance_records` | Anwesenheit per event/member | `event_id`, `team_member_id`, `status`, `recorded_by` |
| `announcements` | Mitteilungen | `club_id`, `target`, `title`, `body`, `priority` |
| `announcement_reads` | Read tracking | `announcement_id`, `profile_id`, `read_at` |
| `sponsors` | Sponsor records | `club_id`, `name`, `category`, contact |
| `sponsor_placements` | Where a sponsor is shown | `sponsor_id`, `level`, `team_id?`, `event_id?`, `category?`, `priority` |
| `audit_logs` | Append-only audit trail | `club_id?`, `actor_profile_id?`, `action`, `metadata` |

## Roles (`user_role`)

`platform_owner`, `club_admin`, `coach`, `assistant_coach`, `guardian`,
`player`, `sponsor_contact`.

- `platform_owner` is a global super-admin (`profiles.is_platform_owner`).
- All other roles are **club-scoped** via `club_memberships`.

## Enumerations

- **event types**: training, match, tournament, meeting, camp, other
- **absence reasons**: krankheit, verletzung, schule, familie, ferien, arbeit, anderes
- **attendance statuses**: present, absent_excused, absent_unexcused, late, injured, unknown
- **announcement priority**: normal, important, urgent
- **announcement target**: club, team, event
- **rsvp status**: yes, no, maybe, unknown
- **sponsor levels**: club, team, event, category
- **sponsor categories**: physio, sportshop, restaurant, garage, versicherung, zahnarzt, fahrschule, reinigung, immobilien, lokalunternehmen, anderes

## Modelling decisions

- **Players without a login.** Youth players often have no account. A player is a
  `team_members` row; `profile_id` is nullable. When null, `first_name` /
  `last_name` / `date_of_birth` describe a "managed player" (`date_of_birth` is
  optional and shown only as a birth year). Adults (coaches, parents) link a
  `profile_id`.
- **Guardians.** `player_guardians` links a guardian to a **player's team_members
  row**, so accountless minors can still have guardians. (Simplification: the
  link is per team membership; a club-level player entity could be introduced
  later if a player belongs to multiple teams.)
- **Attendance vs. RSVP.** `event_responses` is the planned/expected reply
  (yes/no/maybe). `attendance_records` is the actual coach-recorded state.
  Reports are computed from `attendance_records` only.
- **Denormalised `club_id`** on `events`, `absences`, `attendance_records`,
  `sponsor_placements` keeps RLS checks fast and simple.

## Automatic behaviour (triggers)

- `set_updated_at()` — maintains `updated_at` on update for all mutable tables.
- `handle_new_user()` — creates a `profiles` row when an `auth.users` row is added.
- `handle_new_club()` — makes the creator a `club_admin` membership for a new club.
- `created_by` / `recorded_by` default to `auth.uid()`.

## Reporting

`getAttendanceReport()` aggregates `attendance_records` in the read layer:

- **Attended** = `present` + `late`.
- **Accountable** = all statuses except `unknown`.
- **Rate** = attended / accountable, per player and overall.

No estimates or demo values are ever produced — an empty dataset yields an empty
report.
