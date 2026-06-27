import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Absence,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  Club,
  Event,
  Sponsor,
  SponsorPlacement,
  Team,
  TeamMember,
} from "@/lib/types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function client() {
  return createSupabaseServerClient();
}

export async function getClubs(): Promise<Club[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("clubs")
    .select("*")
    .order("name", { ascending: true });
  if (error) {
    console.error("getClubs", error.message);
    return [];
  }
  return (data ?? []) as Club[];
}

export async function getTeams(): Promise<Team[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getTeams", error.message);
    return [];
  }
  return (data ?? []) as Team[];
}

export async function getTeamById(teamId: string): Promise<Team | null> {
  const supabase = await client();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .eq("id", teamId)
    .maybeSingle();
  if (error) {
    console.error("getTeamById", error.message);
    return null;
  }
  return (data as Team) ?? null;
}

export async function getTeamMembers(teamId?: string): Promise<TeamMember[]> {
  const supabase = await client();
  if (!supabase) return [];
  let query = supabase.from("team_members").select("*");
  if (teamId) query = query.eq("team_id", teamId);
  const { data, error } = await query.order("last_name", { ascending: true });
  if (error) {
    console.error("getTeamMembers", error.message);
    return [];
  }
  return (data ?? []) as TeamMember[];
}

export async function getEvents(): Promise<Event[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true });
  if (error) {
    console.error("getEvents", error.message);
    return [];
  }
  return (data ?? []) as Event[];
}

export interface SplitEvents {
  upcoming: Event[];
  past: Event[];
}

export async function getSplitEvents(): Promise<SplitEvents> {
  const events = await getEvents();
  const t = today();
  const upcoming = events.filter((e) => e.event_date >= t);
  const past = events
    .filter((e) => e.event_date < t)
    .sort((a, b) => (a.event_date < b.event_date ? 1 : -1));
  return { upcoming, past };
}

export async function getAbsences(): Promise<Absence[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("absences")
    .select("*")
    .order("start_date", { ascending: false });
  if (error) {
    console.error("getAbsences", error.message);
    return [];
  }
  return (data ?? []) as Absence[];
}

export async function getAttendanceForEvent(
  eventId: string,
): Promise<AttendanceRecord[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("attendance_records")
    .select("*")
    .eq("event_id", eventId);
  if (error) {
    console.error("getAttendanceForEvent", error.message);
    return [];
  }
  return (data ?? []) as AttendanceRecord[];
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getAnnouncements", error.message);
    return [];
  }
  return (data ?? []) as Announcement[];
}

export async function getSponsors(): Promise<Sponsor[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("sponsors")
    .select("*")
    .order("name", { ascending: true });
  if (error) {
    console.error("getSponsors", error.message);
    return [];
  }
  return (data ?? []) as Sponsor[];
}

export async function getSponsorPlacements(): Promise<SponsorPlacement[]> {
  const supabase = await client();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("sponsor_placements")
    .select("*")
    .eq("is_active", true)
    .order("priority", { ascending: false });
  if (error) {
    console.error("getSponsorPlacements", error.message);
    return [];
  }
  return (data ?? []) as SponsorPlacement[];
}

export interface DashboardSummary {
  hasClub: boolean;
  teamsCount: number;
  rosterCount: number;
  hasAnyEvent: boolean;
  upcomingEvent: Event | null;
  upcomingEventsCount: number;
  openAbsencesCount: number;
  announcementsCount: number;
  sponsorsCount: number;
  latestAttendance: {
    event: Event;
    present: number;
    recorded: number;
  } | null;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const empty: DashboardSummary = {
    hasClub: false,
    teamsCount: 0,
    rosterCount: 0,
    hasAnyEvent: false,
    upcomingEvent: null,
    upcomingEventsCount: 0,
    openAbsencesCount: 0,
    announcementsCount: 0,
    sponsorsCount: 0,
    latestAttendance: null,
  };

  const supabase = await client();
  if (!supabase) return empty;

  const [clubs, teams, members, { upcoming, past }, absences, announcements, sponsors] =
    await Promise.all([
      getClubs(),
      getTeams(),
      getTeamMembers(),
      getSplitEvents(),
      getAbsences(),
      getAnnouncements(),
      getSponsors(),
    ]);

  const t = today();
  let latestAttendance: DashboardSummary["latestAttendance"] = null;
  const lastPlayed = past[0];
  if (lastPlayed) {
    const records = await getAttendanceForEvent(lastPlayed.id);
    if (records.length > 0) {
      latestAttendance = {
        event: lastPlayed,
        present: records.filter(
          (r) => r.status === "present" || r.status === "late",
        ).length,
        recorded: records.length,
      };
    }
  }

  return {
    hasClub: clubs.length > 0,
    teamsCount: teams.length,
    rosterCount: members.length,
    hasAnyEvent: upcoming.length + past.length > 0,
    upcomingEvent: upcoming[0] ?? null,
    upcomingEventsCount: upcoming.length,
    openAbsencesCount: absences.filter(
      (a) => (a.end_date ?? a.start_date) >= t,
    ).length,
    announcementsCount: announcements.length,
    sponsorsCount: sponsors.length,
    latestAttendance,
  };
}

export interface PlayerAttendanceRow {
  memberId: string;
  name: string;
  counts: Record<AttendanceStatus, number>;
  accountable: number;
  attended: number;
  rate: number;
}

export interface AttendanceReport {
  hasData: boolean;
  eventCount: number;
  totals: Record<AttendanceStatus, number>;
  attendanceRate: number;
  excusedVsUnexcused: { excused: number; unexcused: number };
  players: PlayerAttendanceRow[];
}

const ZERO_COUNTS = (): Record<AttendanceStatus, number> => ({
  present: 0,
  absent_excused: 0,
  absent_unexcused: 0,
  late: 0,
  injured: 0,
  unknown: 0,
});

/**
 * Computes an attendance report from real attendance rows only.
 * "Attended" = present + late. "Accountable" excludes `unknown`.
 */
export async function getAttendanceReport(): Promise<AttendanceReport> {
  const supabase = await client();
  const base: AttendanceReport = {
    hasData: false,
    eventCount: 0,
    totals: ZERO_COUNTS(),
    attendanceRate: 0,
    excusedVsUnexcused: { excused: 0, unexcused: 0 },
    players: [],
  };
  if (!supabase) return base;

  const [events, members] = await Promise.all([getEvents(), getTeamMembers()]);
  if (events.length === 0) return base;

  const { data, error } = await supabase
    .from("attendance_records")
    .select("*");
  if (error) {
    console.error("getAttendanceReport", error.message);
    return base;
  }
  const records = (data ?? []) as AttendanceRecord[];
  if (records.length === 0) return base;

  const nameById = new Map(
    members.map((m) => [
      m.id,
      [m.first_name, m.last_name].filter(Boolean).join(" ").trim() ||
        "Unbenannt",
    ]),
  );

  const totals = ZERO_COUNTS();
  const perPlayer = new Map<string, Record<AttendanceStatus, number>>();
  const eventIds = new Set<string>();

  for (const r of records) {
    totals[r.status] += 1;
    eventIds.add(r.event_id);
    const counts = perPlayer.get(r.team_member_id) ?? ZERO_COUNTS();
    counts[r.status] += 1;
    perPlayer.set(r.team_member_id, counts);
  }

  const accountable =
    totals.present +
    totals.late +
    totals.absent_excused +
    totals.absent_unexcused +
    totals.injured;
  const attended = totals.present + totals.late;

  const players: PlayerAttendanceRow[] = [...perPlayer.entries()]
    .map(([memberId, counts]) => {
      const acc =
        counts.present +
        counts.late +
        counts.absent_excused +
        counts.absent_unexcused +
        counts.injured;
      const att = counts.present + counts.late;
      return {
        memberId,
        name: nameById.get(memberId) ?? "Unbekannt",
        counts,
        accountable: acc,
        attended: att,
        rate: acc > 0 ? att / acc : 0,
      };
    })
    .sort((a, b) => b.rate - a.rate);

  return {
    hasData: true,
    eventCount: eventIds.size,
    totals,
    attendanceRate: accountable > 0 ? attended / accountable : 0,
    excusedVsUnexcused: {
      excused: totals.absent_excused,
      unexcused: totals.absent_unexcused,
    },
    players,
  };
}
