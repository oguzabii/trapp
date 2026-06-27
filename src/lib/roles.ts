import type { UserRole } from "@/lib/types";

/**
 * Role-aware UI helpers. These mirror the database RLS policies (see
 * supabase/migrations/*_rls.sql) so the UI hides actions the server would
 * reject anyway. The database remains the source of truth — these helpers are
 * UX only, never a security boundary.
 *
 * Pure functions (type-only import) → safe to use in client components.
 */

export const STAFF_ROLES: UserRole[] = [
  "platform_owner",
  "club_admin",
  "coach",
  "assistant_coach",
];

type Role = UserRole | null | undefined;

/** Coaching staff / admins — can manage most club content (matches is_club_staff). */
export function isClubStaff(role: Role): boolean {
  return !!role && STAFF_ROLES.includes(role);
}

/** Club settings, memberships (matches clubs_update policy). */
export function canManageClub(role: Role): boolean {
  return role === "club_admin" || role === "platform_owner";
}

/** Create/edit teams and roster. */
export function canManageTeam(role: Role): boolean {
  return isClubStaff(role);
}

/** Create/edit events. */
export function canCreateEvent(role: Role): boolean {
  return isClubStaff(role);
}

/** Record attendance for an event. */
export function canRecordAttendance(role: Role): boolean {
  return isClubStaff(role);
}

/** Manage sponsors and placements (matches sponsors_write policy). */
export function canManageSponsors(role: Role): boolean {
  return isClubStaff(role);
}
