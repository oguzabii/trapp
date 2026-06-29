/**
 * PREVIEW-ONLY static data for /preview.
 *
 * This is NOT real data, is NEVER written to a database, and is NEVER used by the
 * authenticated app (`/app`). It exists solely so the public Preview-Modus can
 * show the TRAPP interface populated, without Supabase. Example/placeholder
 * content only — see docs/preview-mode.md.
 */
import type {
  Absence,
  AttendanceRecord,
  Announcement,
  Club,
  Event,
  Sponsor,
  SponsorPlacement,
  Team,
  TeamMember,
} from "@/lib/types";

const T = "2026-06-01T08:00:00.000Z";

export const previewClub: Club = {
  id: "preview-club",
  name: "FC Beispielstadt",
  slug: "fc-beispielstadt",
  sport: "football",
  city: "Beispielstadt",
  canton: "BE",
  country: "CH",
  contact_email: "info@fc-beispielstadt.example",
  description: "Beispielverein – nur für den Preview-Modus.",
  logo_url: null,
  created_at: T,
  updated_at: T,
};

export const previewClubs: Club[] = [previewClub];

export const previewTeams: Team[] = [
  {
    id: "preview-team-1",
    club_id: previewClub.id,
    name: "Herren 1",
    sport: "football",
    age_group: "Aktive",
    season: "2025/26",
    description: "1. Mannschaft",
    created_at: T,
    updated_at: T,
  },
  {
    id: "preview-team-2",
    club_id: previewClub.id,
    name: "Junioren D",
    sport: "football",
    age_group: "U13",
    season: "2025/26",
    description: null,
    created_at: T,
    updated_at: T,
  },
];

const team1 = previewTeams[0].id;

function member(
  id: string,
  first: string,
  last: string,
  role: TeamMember["role"],
  jersey: number | null,
  dob: string | null,
): TeamMember {
  return {
    id,
    team_id: team1,
    profile_id: null,
    first_name: first,
    last_name: last,
    date_of_birth: dob,
    role,
    jersey_number: jersey,
    created_at: T,
    updated_at: T,
  };
}

export const previewMembers: TeamMember[] = [
  member("pm1", "Luca", "Meier", "player", 9, "2007-04-12"),
  member("pm2", "Jonas", "Keller", "player", 4, "2007-09-01"),
  member("pm3", "Elias", "Brunner", "player", 7, "2006-12-20"),
  member("pm4", "Marco", "Stalder", "coach", null, null),
];

export const previewUpcomingEvents: Event[] = [
  {
    id: "pe1",
    club_id: previewClub.id,
    team_id: team1,
    title: "Training Halle",
    type: "training",
    event_date: "2026-07-02",
    start_time: "19:00:00",
    end_time: "20:30:00",
    location: "Sporthalle Nord",
    meet_time: null,
    notes: null,
    created_at: T,
    updated_at: T,
  },
  {
    id: "pe2",
    club_id: previewClub.id,
    team_id: team1,
    title: "Meisterschaftsspiel vs. FC Muster",
    type: "match",
    event_date: "2026-07-05",
    start_time: "15:00:00",
    end_time: "17:00:00",
    location: "Sportplatz Au",
    meet_time: "14:15:00",
    notes: "Treffpunkt beim Sportplatz.",
    created_at: T,
    updated_at: T,
  },
];

export const previewPastEvents: Event[] = [
  {
    id: "pe3",
    club_id: previewClub.id,
    team_id: team1,
    title: "Training",
    type: "training",
    event_date: "2026-06-18",
    start_time: "19:00:00",
    end_time: "20:30:00",
    location: "Sporthalle Nord",
    meet_time: null,
    notes: null,
    created_at: T,
    updated_at: T,
  },
];

export const previewAttendanceEvent = previewPastEvents[0];

export const previewAbsences: Absence[] = [
  {
    id: "pa1",
    club_id: previewClub.id,
    team_id: team1,
    team_member_id: "pm2",
    event_id: "pe1",
    reason: "krankheit",
    note: null,
    start_date: "2026-07-02",
    end_date: null,
    created_at: T,
    updated_at: T,
  },
  {
    id: "pa2",
    club_id: previewClub.id,
    team_id: team1,
    team_member_id: "pm3",
    event_id: null,
    reason: "ferien",
    note: "bis Ende Juli",
    start_date: "2026-07-10",
    end_date: "2026-07-24",
    created_at: T,
    updated_at: T,
  },
];

function record(
  id: string,
  memberId: string,
  status: AttendanceRecord["status"],
): AttendanceRecord {
  return {
    id,
    club_id: previewClub.id,
    event_id: previewAttendanceEvent.id,
    team_member_id: memberId,
    status,
    note: null,
    recorded_at: T,
    created_at: T,
    updated_at: T,
  };
}

export const previewAttendanceRecords: AttendanceRecord[] = [
  record("pr1", "pm1", "present"),
  record("pr2", "pm2", "absent_excused"),
  record("pr3", "pm3", "present"),
  record("pr4", "pm4", "present"),
];

export const previewAnnouncements: Announcement[] = [
  {
    id: "pan1",
    club_id: previewClub.id,
    team_id: null,
    event_id: null,
    target: "club",
    title: "Saisonstart 2025/26",
    body: "Trainingsbeginn ab 1. August. Weitere Details folgen.",
    priority: "important",
    published_at: T,
    created_at: T,
    updated_at: T,
  },
  {
    id: "pan2",
    club_id: previewClub.id,
    team_id: team1,
    event_id: null,
    target: "team",
    title: "Auswärtsspiel am Samstag",
    body: "Treffpunkt 14:15 Uhr beim Sportplatz Au.",
    priority: "normal",
    published_at: T,
    created_at: T,
    updated_at: T,
  },
];

export const previewSponsors: Sponsor[] = [
  sponsor("ps1", "Physio Aktiv", "physio"),
  sponsor("ps2", "Sportshop Müller", "sportshop"),
  sponsor("ps3", "Restaurant Sonne", "restaurant"),
];

function sponsor(
  id: string,
  name: string,
  category: Sponsor["category"],
): Sponsor {
  return {
    id,
    club_id: previewClub.id,
    name,
    category,
    website_url: "https://example.ch",
    logo_url: null,
    contact_name: null,
    contact_email: null,
    contact_phone: null,
    description: null,
    is_active: true,
    created_at: T,
    updated_at: T,
  };
}

export const previewSponsorPlacements: SponsorPlacement[] = [
  {
    id: "pp1",
    sponsor_id: "ps1",
    club_id: previewClub.id,
    level: "club",
    team_id: null,
    event_id: null,
    category: null,
    priority: 1,
    starts_on: null,
    ends_on: null,
    is_active: true,
    created_at: T,
    updated_at: T,
  },
  {
    id: "pp2",
    sponsor_id: "ps2",
    club_id: previewClub.id,
    level: "team",
    team_id: team1,
    event_id: null,
    category: null,
    priority: 1,
    starts_on: null,
    ends_on: null,
    is_active: true,
    created_at: T,
    updated_at: T,
  },
];

/** Pre-computed dashboard/report figures derived from the static data above. */
export const previewStats = {
  teamsCount: previewTeams.length,
  rosterCount: previewMembers.length,
  upcomingEventsCount: previewUpcomingEvents.length,
  openAbsencesCount: previewAbsences.length,
  announcementsCount: previewAnnouncements.length,
  sponsorsCount: previewSponsors.length,
  attendancePresent: previewAttendanceRecords.filter(
    (r) => r.status === "present" || r.status === "late",
  ).length,
  attendanceRecorded: previewAttendanceRecords.length,
};
