# TRAPP — Sponsor Model

TRAPP is **free for clubs**. It is funded by local sponsors through a clean,
respectful **sponsor board** — not an ad network and not a marketplace.

## Principles

- **Local & relevant.** Sponsors are the club's real local partners: physio,
  sport shop, restaurant, garage, insurance, dentist, driving school, cleaning,
  real estate, other local businesses.
- **Tasteful, not intrusive.** A clean board and contextual placements — no
  pop-ups, no tracking-driven advertising, no auctions.
- **Club-owned.** Each club manages its own sponsors and placements. Sponsors are
  tenant-scoped data (`sponsors.club_id`).

## Concepts

### Sponsor (`sponsors`)

A local partner of one club: name, category, optional website, optional contact
details and description, and an `is_active` flag.

### Placement (`sponsor_placements`)

Where and at which level a sponsor is shown. Four **levels** (`sponsor_level`):

| Level | Meaning | Extra field |
|---|---|---|
| `club` | Visible across the whole club | – |
| `team` | Shown for one team | `team_id` |
| `event` | Shown at one event/anlass | `event_id` |
| `category` | Grouped by business category | `category` |

Placements carry a `priority` (higher = shown first), an optional active window
(`starts_on` / `ends_on`) and an `is_active` flag.

## Categories (`sponsor_category`)

`physio`, `sportshop`, `restaurant`, `garage`, `versicherung`, `zahnarzt`,
`fahrschule`, `reinigung`, `immobilien`, `lokalunternehmen`, `anderes`.

## In the app

- **Sponsoren** page renders the **Sponsorentafel** (board) of the club's
  sponsors plus a list of active placements.
- "Sponsor hinzufügen" and "Platzierung" flows create real records (when
  Supabase + Auth are connected). With no data, a real empty state explains the
  funding model and invites adding the first sponsor.

## Explicitly out of scope (for now)

- No payment, invoicing or contract handling.
- No public marketplace or cross-club sponsor directory.
- No impression/click tracking or programmatic advertising.

## Future ideas

- Public, shareable sponsor page per club.
- Placement scheduling using `starts_on` / `ends_on`.
- Sponsor-contact role (`sponsor_contact`) self-service profile.
