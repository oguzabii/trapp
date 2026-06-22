-- TRAPP — initial schema
-- Multi-tenant foundation for Swiss sports clubs (Vereine).
-- Tenant root = clubs. Every domain row is scoped to a club for RLS.
-- No seed / demo data is created here. See supabase/seed.sql.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type user_role as enum (
  'platform_owner',
  'club_admin',
  'coach',
  'assistant_coach',
  'guardian',
  'player',
  'sponsor_contact'
);

create type membership_status as enum ('active', 'invited', 'inactive');

create type event_type as enum (
  'training',
  'match',
  'tournament',
  'meeting',
  'camp',
  'other'
);

create type rsvp_status as enum ('yes', 'no', 'maybe', 'unknown');

create type absence_reason as enum (
  'krankheit',
  'verletzung',
  'schule',
  'familie',
  'ferien',
  'arbeit',
  'anderes'
);

create type attendance_status as enum (
  'present',
  'absent_excused',
  'absent_unexcused',
  'late',
  'injured',
  'unknown'
);

create type announcement_priority as enum ('normal', 'important', 'urgent');
create type announcement_target as enum ('club', 'team', 'event');

create type sponsor_level as enum ('club', 'team', 'event', 'category');

create type sponsor_category as enum (
  'physio',
  'sportshop',
  'restaurant',
  'garage',
  'versicherung',
  'zahnarzt',
  'fahrschule',
  'reinigung',
  'immobilien',
  'lokalunternehmen',
  'anderes'
);

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  display_name text,
  email text,
  phone text,
  avatar_url text,
  locale text not null default 'de-CH',
  is_platform_owner boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Application profile per auth user.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile automatically when an auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Clubs (tenant root)
-- ---------------------------------------------------------------------------
create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  sport text,
  city text,
  canton text,
  contact_email text,
  logo_url text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.clubs is 'Tenant root. All domain data is scoped to a club.';

create trigger clubs_set_updated_at
  before update on public.clubs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Club memberships (user <-> club with role)
-- ---------------------------------------------------------------------------
create table public.club_memberships (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  role user_role not null,
  status membership_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (club_id, profile_id, role)
);
create index club_memberships_club_id_idx on public.club_memberships (club_id);
create index club_memberships_profile_id_idx on public.club_memberships (profile_id);

create trigger club_memberships_set_updated_at
  before update on public.club_memberships
  for each row execute function public.set_updated_at();

-- When a club is created, make the creator its admin.
create or replace function public.handle_new_club()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null then
    insert into public.club_memberships (club_id, profile_id, role, status)
    values (new.id, auth.uid(), 'club_admin', 'active')
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger on_club_created
  after insert on public.clubs
  for each row execute function public.handle_new_club();

-- ---------------------------------------------------------------------------
-- Teams
-- ---------------------------------------------------------------------------
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  name text not null,
  sport text,
  age_group text,
  season text,
  description text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index teams_club_id_idx on public.teams (club_id);

create trigger teams_set_updated_at
  before update on public.teams
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Team members (roster). profile_id null => managed player (e.g. a minor).
-- ---------------------------------------------------------------------------
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete set null,
  first_name text,
  last_name text,
  birth_year int,
  role user_role not null default 'player',
  jersey_number int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index team_members_team_id_idx on public.team_members (team_id);
create index team_members_profile_id_idx on public.team_members (profile_id);

create trigger team_members_set_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Guardians (parents / legal guardians), scoped to a club.
-- ---------------------------------------------------------------------------
create table public.guardians (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete set null,
  full_name text not null,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index guardians_club_id_idx on public.guardians (club_id);

create trigger guardians_set_updated_at
  before update on public.guardians
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Player <-> guardian links (player = a team_members row).
-- ---------------------------------------------------------------------------
create table public.player_guardians (
  id uuid primary key default gen_random_uuid(),
  player_team_member_id uuid not null references public.team_members (id) on delete cascade,
  guardian_id uuid not null references public.guardians (id) on delete cascade,
  relationship text,
  created_at timestamptz not null default now(),
  unique (player_team_member_id, guardian_id)
);
create index player_guardians_player_idx on public.player_guardians (player_team_member_id);
create index player_guardians_guardian_idx on public.player_guardians (guardian_id);

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  team_id uuid not null references public.teams (id) on delete cascade,
  title text not null,
  type event_type not null default 'training',
  event_date date not null,
  start_time time,
  end_time time,
  location text,
  meet_time time,
  notes text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_team_id_idx on public.events (team_id);
create index events_club_id_idx on public.events (club_id);
create index events_event_date_idx on public.events (event_date);

create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Event responses (RSVP)
-- ---------------------------------------------------------------------------
create table public.event_responses (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete set null,
  status rsvp_status not null default 'unknown',
  note text,
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, team_member_id)
);
create index event_responses_event_id_idx on public.event_responses (event_id);
create index event_responses_member_idx on public.event_responses (team_member_id);

create trigger event_responses_set_updated_at
  before update on public.event_responses
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Absences (privacy-friendly: reason is a category, note is optional)
-- ---------------------------------------------------------------------------
create table public.absences (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs (id) on delete cascade,
  team_id uuid references public.teams (id) on delete cascade,
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  event_id uuid references public.events (id) on delete set null,
  reason absence_reason not null default 'anderes',
  note text,
  start_date date not null,
  end_date date,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);
create index absences_member_idx on public.absences (team_member_id);
create index absences_club_id_idx on public.absences (club_id);
create index absences_team_id_idx on public.absences (team_id);

create trigger absences_set_updated_at
  before update on public.absences
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Attendance records (one row per member per event)
-- ---------------------------------------------------------------------------
create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  status attendance_status not null default 'unknown',
  note text,
  recorded_by uuid references public.profiles (id) on delete set null default auth.uid(),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, team_member_id)
);
create index attendance_event_idx on public.attendance_records (event_id);
create index attendance_member_idx on public.attendance_records (team_member_id);
create index attendance_club_idx on public.attendance_records (club_id);

create trigger attendance_set_updated_at
  before update on public.attendance_records
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Announcements + read tracking
-- ---------------------------------------------------------------------------
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  team_id uuid references public.teams (id) on delete cascade,
  event_id uuid references public.events (id) on delete cascade,
  target announcement_target not null default 'club',
  title text not null,
  body text not null,
  priority announcement_priority not null default 'normal',
  published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index announcements_club_id_idx on public.announcements (club_id);
create index announcements_team_id_idx on public.announcements (team_id);

create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

create table public.announcement_reads (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  read_at timestamptz not null default now(),
  unique (announcement_id, profile_id)
);
create index announcement_reads_announcement_idx on public.announcement_reads (announcement_id);
create index announcement_reads_profile_idx on public.announcement_reads (profile_id);

-- ---------------------------------------------------------------------------
-- Sponsors + placements
-- ---------------------------------------------------------------------------
create table public.sponsors (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  name text not null,
  category sponsor_category not null default 'anderes',
  website_url text,
  logo_url text,
  contact_name text,
  contact_email text,
  contact_phone text,
  description text,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sponsors_club_id_idx on public.sponsors (club_id);

create trigger sponsors_set_updated_at
  before update on public.sponsors
  for each row execute function public.set_updated_at();

create table public.sponsor_placements (
  id uuid primary key default gen_random_uuid(),
  sponsor_id uuid not null references public.sponsors (id) on delete cascade,
  club_id uuid references public.clubs (id) on delete cascade,
  level sponsor_level not null,
  team_id uuid references public.teams (id) on delete cascade,
  event_id uuid references public.events (id) on delete cascade,
  category sponsor_category,
  priority int not null default 0,
  starts_on date,
  ends_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sponsor_placements_sponsor_idx on public.sponsor_placements (sponsor_id);
create index sponsor_placements_club_idx on public.sponsor_placements (club_id);
create index sponsor_placements_level_idx on public.sponsor_placements (level);

create trigger sponsor_placements_set_updated_at
  before update on public.sponsor_placements
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Audit logs
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs (id) on delete set null,
  actor_profile_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_club_idx on public.audit_logs (club_id);
create index audit_logs_created_at_idx on public.audit_logs (created_at);
