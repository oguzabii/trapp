/**
 * Domain types for TRAPP.
 *
 * These mirror the database schema in `supabase/migrations`. For production you
 * can replace/augment these with generated types via:
 *   supabase gen types typescript --linked > src/lib/supabase/database.types.ts
 */

export type UserRole =
  | "platform_owner"
  | "club_admin"
  | "coach"
  | "assistant_coach"
  | "guardian"
  | "player"
  | "sponsor_contact";

export type EventType =
  | "training"
  | "match"
  | "tournament"
  | "meeting"
  | "camp"
  | "other";

export type AbsenceReason =
  | "krankheit"
  | "verletzung"
  | "schule"
  | "familie"
  | "ferien"
  | "arbeit"
  | "anderes";

export type AttendanceStatus =
  | "present"
  | "absent_excused"
  | "absent_unexcused"
  | "late"
  | "injured"
  | "unknown";

export type SponsorLevel = "club" | "team" | "event" | "category";

export type SponsorCategory =
  | "physio"
  | "sportshop"
  | "restaurant"
  | "garage"
  | "versicherung"
  | "zahnarzt"
  | "fahrschule"
  | "reinigung"
  | "immobilien"
  | "lokalunternehmen"
  | "anderes";

export type AnnouncementPriority = "normal" | "important" | "urgent";
export type AnnouncementTarget = "club" | "team" | "event";
export type RsvpStatus = "yes" | "no" | "maybe" | "unknown";
export type MembershipStatus = "active" | "invited" | "inactive";

export interface Club {
  id: string;
  name: string;
  slug: string | null;
  sport: string | null;
  city: string | null;
  canton: string | null;
  country: string;
  contact_email: string | null;
  description: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  locale: string;
  is_platform_owner: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClubMembership {
  id: string;
  club_id: string;
  profile_id: string;
  role: UserRole;
  status: MembershipStatus;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  club_id: string;
  name: string;
  sport: string | null;
  age_group: string | null;
  season: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  profile_id: string | null;
  /** Used for managed players (typically minors) without their own login. */
  first_name: string | null;
  last_name: string | null;
  date_of_birth: string | null;
  role: UserRole;
  jersey_number: number | null;
  created_at: string;
  updated_at: string;
}

export interface Guardian {
  id: string;
  club_id: string;
  profile_id: string | null;
  full_name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlayerGuardian {
  id: string;
  player_team_member_id: string;
  guardian_id: string;
  relationship: string | null;
  created_at: string;
}

export interface Event {
  id: string;
  club_id: string;
  team_id: string;
  title: string;
  type: EventType;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  meet_time: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventResponse {
  id: string;
  event_id: string;
  team_member_id: string;
  profile_id: string | null;
  status: RsvpStatus;
  note: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Absence {
  id: string;
  club_id: string;
  team_id: string | null;
  team_member_id: string;
  event_id: string | null;
  reason: AbsenceReason;
  /** Optional by design — never required, never asks for medical detail. */
  note: string | null;
  start_date: string;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface AttendanceRecord {
  id: string;
  club_id: string;
  event_id: string;
  team_member_id: string;
  status: AttendanceStatus;
  note: string | null;
  recorded_at: string;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  club_id: string;
  team_id: string | null;
  event_id: string | null;
  target: AnnouncementTarget;
  title: string;
  body: string;
  priority: AnnouncementPriority;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementRead {
  id: string;
  announcement_id: string;
  profile_id: string;
  read_at: string;
}

export interface Sponsor {
  id: string;
  club_id: string;
  name: string;
  category: SponsorCategory;
  website_url: string | null;
  logo_url: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SponsorPlacement {
  id: string;
  sponsor_id: string;
  club_id: string;
  level: SponsorLevel;
  team_id: string | null;
  event_id: string | null;
  category: SponsorCategory | null;
  priority: number;
  starts_on: string | null;
  ends_on: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  club_id: string | null;
  actor_profile_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
