-- TRAPP v0.3 — onboarding fields
-- Adds fields used by the first-run onboarding flow. No data changes.

-- Clubs: explicit country (Swiss-first default) and a free-text description.
alter table public.clubs add column if not exists country text not null default 'CH';
alter table public.clubs add column if not exists description text;

-- Team members: standardise on an optional date of birth (replaces birth_year).
-- date_of_birth stays optional — privacy-friendly, never required.
alter table public.team_members add column if not exists date_of_birth date;
alter table public.team_members drop column if exists birth_year;
