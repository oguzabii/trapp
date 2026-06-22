# TRAPP — Product Foundation

**TRAPP — Die Team-App für Sportvereine.**
_Schluss mit WhatsApp-Chaos im Verein. Termine, Absenzen, Anwesenheit und Sponsoren einfach organisiert._

## What this is

TRAPP is a production-first, mobile-first PWA for Swiss sports clubs (Vereine).
It is positioned as the "Klapp for Sportvereine": one place for communication,
absences, attendance, team organisation and a sponsor board.

This repository is a **real product foundation** — not a demo and not a pilot.
There is no fake club, player, parent, sponsor or seeded data anywhere. When
there is no data, the app shows real empty states with clear calls to action.

## Problem

Vereinsorganisation today is scattered across many WhatsApp groups, spreadsheets
and paper lists:

- Important messages disappear in chat history.
- Yes/no replies for trainings and matches are not trackable.
- Attendance is recorded on paper, or not at all.
- Local sponsors who fund the club are never shown cleanly.

## Solution

One mobile-first app for the whole club:

- **Termine** — trainings, matches, tournaments, meetings, camps.
- **Absenzen** — privacy-friendly absences (category reason, optional note).
- **Anwesenheit** — fast coach checklist per event.
- **Mitteilungen** — targeted announcements (club / team / event) with priority.
- **Sponsoren** — a clean sponsor board with placements.
- **Berichte** — attendance reporting computed only from real data.

## Audiences

- **Trainer:innen** — take attendance in seconds, see who responded, all info in one place.
- **Eltern & Spieler:innen** — clear schedule, quick replies, no more ten WhatsApp groups.
- **Vereine** — multiple teams under one roof, clear roles, tenant isolation.

## Business model — sponsor-supported free use

TRAPP is **free for clubs**, funded through a fair, transparent **sponsor board**.
Local partners — physio, garage, restaurant, insurance, etc. — support the club
and become visible inside the app. No subscription pressure on clubs. See
[`sponsor-model.md`](./sponsor-model.md).

## Scope of this foundation

**Included now**

- Next.js (App Router) + TypeScript + Tailwind PWA, mobile-first app shell.
- Public landing page and the full `/app` surface (dashboard + 9 sections).
- Supabase-ready data layer, full schema migration and an RLS plan.
- Real create/list flows wired to server actions with graceful states.
- Roster management per team (so attendance/absences are meaningful).

**Intentionally excluded for now**

- Authentication UI / login flow (architecture is auth-ready; this is the next step).
- J+S / NDS integration and exports.
- Payment / billing integration.
- Native iOS/Android apps (PWA is app-ready for later wrapping).
- Real email / SMS / WhatsApp / push sending (in-app only; push is prepared).
- Scraping or any external data ingestion.

## Guiding principles

1. Production-grade decisions over demo shortcuts.
2. No fake data — ever. Real empty states instead.
3. Privacy by default — no medical detail, optional notes only.
4. Tenant isolation per club, enforced by RLS.
5. No secrets or service-role keys in the frontend.
