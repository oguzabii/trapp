-- TRAPP — Row Level Security
-- Strategy: every table is club-scoped. Membership in club_memberships decides
-- access. Helper functions are SECURITY DEFINER so checking membership does not
-- recurse into the policies of club_memberships itself.

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create or replace function public.is_platform_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_platform_owner
  );
$$;

create or replace function public.is_club_member(target_club uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_owner() or exists (
    select 1 from public.club_memberships m
    where m.club_id = target_club
      and m.profile_id = auth.uid()
      and m.status = 'active'
  );
$$;

create or replace function public.has_club_role(target_club uuid, roles user_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_owner() or exists (
    select 1 from public.club_memberships m
    where m.club_id = target_club
      and m.profile_id = auth.uid()
      and m.status = 'active'
      and m.role = any (roles)
  );
$$;

-- Staff = can manage club content (admin / coaching staff).
create or replace function public.is_club_staff(target_club uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_club_role(
    target_club,
    array['club_admin', 'coach', 'assistant_coach']::user_role[]
  );
$$;

grant execute on function public.is_platform_owner() to authenticated;
grant execute on function public.is_club_member(uuid) to authenticated;
grant execute on function public.has_club_role(uuid, user_role[]) to authenticated;
grant execute on function public.is_club_staff(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_memberships enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.guardians enable row level security;
alter table public.player_guardians enable row level security;
alter table public.events enable row level security;
alter table public.event_responses enable row level security;
alter table public.absences enable row level security;
alter table public.attendance_records enable row level security;
alter table public.announcements enable row level security;
alter table public.announcement_reads enable row level security;
alter table public.sponsors enable row level security;
alter table public.sponsor_placements enable row level security;
alter table public.audit_logs enable row level security;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create policy profiles_select_self on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_platform_owner());

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- Clubs
-- ---------------------------------------------------------------------------
create policy clubs_select on public.clubs
  for select to authenticated
  using (public.is_club_member(id));

create policy clubs_insert on public.clubs
  for insert to authenticated
  with check (auth.uid() is not null);

create policy clubs_update on public.clubs
  for update to authenticated
  using (public.has_club_role(id, array['club_admin']::user_role[]))
  with check (public.has_club_role(id, array['club_admin']::user_role[]));

create policy clubs_delete on public.clubs
  for delete to authenticated
  using (public.has_club_role(id, array['club_admin']::user_role[]));

-- ---------------------------------------------------------------------------
-- Club memberships
-- ---------------------------------------------------------------------------
create policy memberships_select on public.club_memberships
  for select to authenticated
  using (public.is_club_member(club_id));

create policy memberships_write on public.club_memberships
  for all to authenticated
  using (public.has_club_role(club_id, array['club_admin']::user_role[]))
  with check (public.has_club_role(club_id, array['club_admin']::user_role[]));

-- ---------------------------------------------------------------------------
-- Teams
-- ---------------------------------------------------------------------------
create policy teams_select on public.teams
  for select to authenticated
  using (public.is_club_member(club_id));

create policy teams_write on public.teams
  for all to authenticated
  using (public.is_club_staff(club_id))
  with check (public.is_club_staff(club_id));

-- ---------------------------------------------------------------------------
-- Team members
-- ---------------------------------------------------------------------------
create policy team_members_select on public.team_members
  for select to authenticated
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id and public.is_club_member(t.club_id)
    )
  );

create policy team_members_write on public.team_members
  for all to authenticated
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id and public.is_club_staff(t.club_id)
    )
  )
  with check (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id and public.is_club_staff(t.club_id)
    )
  );

-- ---------------------------------------------------------------------------
-- Guardians + player_guardians
-- ---------------------------------------------------------------------------
create policy guardians_select on public.guardians
  for select to authenticated
  using (public.is_club_member(club_id));

create policy guardians_write on public.guardians
  for all to authenticated
  using (public.is_club_staff(club_id))
  with check (public.is_club_staff(club_id));

create policy player_guardians_select on public.player_guardians
  for select to authenticated
  using (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.id = player_guardians.player_team_member_id
        and public.is_club_member(t.club_id)
    )
  );

create policy player_guardians_write on public.player_guardians
  for all to authenticated
  using (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.id = player_guardians.player_team_member_id
        and public.is_club_staff(t.club_id)
    )
  )
  with check (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.id = player_guardians.player_team_member_id
        and public.is_club_staff(t.club_id)
    )
  );

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
create policy events_select on public.events
  for select to authenticated
  using (public.is_club_member(club_id));

create policy events_write on public.events
  for all to authenticated
  using (public.is_club_staff(club_id))
  with check (public.is_club_staff(club_id));

-- ---------------------------------------------------------------------------
-- Event responses: members read; staff manage; a user manages own response.
-- ---------------------------------------------------------------------------
create policy event_responses_select on public.event_responses
  for select to authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_responses.event_id and public.is_club_member(e.club_id)
    )
  );

create policy event_responses_write on public.event_responses
  for all to authenticated
  using (
    profile_id = auth.uid()
    or exists (
      select 1 from public.events e
      where e.id = event_responses.event_id and public.is_club_staff(e.club_id)
    )
  )
  with check (
    profile_id = auth.uid()
    or exists (
      select 1 from public.events e
      where e.id = event_responses.event_id and public.is_club_staff(e.club_id)
    )
  );

-- ---------------------------------------------------------------------------
-- Absences: members read; staff or the creator manage.
-- ---------------------------------------------------------------------------
create policy absences_select on public.absences
  for select to authenticated
  using (club_id is not null and public.is_club_member(club_id));

create policy absences_write on public.absences
  for all to authenticated
  using (
    created_by = auth.uid()
    or (club_id is not null and public.is_club_staff(club_id))
  )
  with check (
    created_by = auth.uid()
    or (club_id is not null and public.is_club_staff(club_id))
  );

-- ---------------------------------------------------------------------------
-- Attendance records
-- ---------------------------------------------------------------------------
create policy attendance_select on public.attendance_records
  for select to authenticated
  using (club_id is not null and public.is_club_member(club_id));

create policy attendance_write on public.attendance_records
  for all to authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = attendance_records.event_id and public.is_club_staff(e.club_id)
    )
  )
  with check (
    exists (
      select 1 from public.events e
      where e.id = attendance_records.event_id and public.is_club_staff(e.club_id)
    )
  );

-- ---------------------------------------------------------------------------
-- Announcements + reads
-- ---------------------------------------------------------------------------
create policy announcements_select on public.announcements
  for select to authenticated
  using (public.is_club_member(club_id));

create policy announcements_write on public.announcements
  for all to authenticated
  using (public.is_club_staff(club_id))
  with check (public.is_club_staff(club_id));

create policy announcement_reads_select on public.announcement_reads
  for select to authenticated
  using (profile_id = auth.uid());

create policy announcement_reads_insert on public.announcement_reads
  for insert to authenticated
  with check (profile_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Sponsors + placements
-- ---------------------------------------------------------------------------
create policy sponsors_select on public.sponsors
  for select to authenticated
  using (public.is_club_member(club_id));

create policy sponsors_write on public.sponsors
  for all to authenticated
  using (public.is_club_staff(club_id))
  with check (public.is_club_staff(club_id));

create policy sponsor_placements_select on public.sponsor_placements
  for select to authenticated
  using (club_id is not null and public.is_club_member(club_id));

create policy sponsor_placements_write on public.sponsor_placements
  for all to authenticated
  using (club_id is not null and public.is_club_staff(club_id))
  with check (club_id is not null and public.is_club_staff(club_id));

-- ---------------------------------------------------------------------------
-- Audit logs (read-only for admins; writes happen via SECURITY DEFINER paths)
-- ---------------------------------------------------------------------------
create policy audit_logs_select on public.audit_logs
  for select to authenticated
  using (
    public.is_platform_owner()
    or (club_id is not null and public.has_club_role(club_id, array['club_admin']::user_role[]))
  );
