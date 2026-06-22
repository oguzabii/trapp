import type {
  AbsenceReason,
  AnnouncementPriority,
  AnnouncementTarget,
  AttendanceStatus,
  EventType,
  RsvpStatus,
  SponsorCategory,
  SponsorLevel,
  UserRole,
} from "@/lib/types";

/** Badge / chip colour tones used across the UI. */
export type Tone =
  | "neutral"
  | "brand"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "violet";

export interface Option<T extends string> {
  value: T;
  label: string;
  tone?: Tone;
  description?: string;
}

export const EVENT_TYPES: Option<EventType>[] = [
  { value: "training", label: "Training", tone: "info" },
  { value: "match", label: "Spiel", tone: "success" },
  { value: "tournament", label: "Turnier", tone: "violet" },
  { value: "meeting", label: "Sitzung", tone: "neutral" },
  { value: "camp", label: "Trainingslager", tone: "brand" },
  { value: "other", label: "Anderes", tone: "neutral" },
];

export const ABSENCE_REASONS: Option<AbsenceReason>[] = [
  { value: "krankheit", label: "Krankheit" },
  { value: "verletzung", label: "Verletzung" },
  { value: "schule", label: "Schule" },
  { value: "familie", label: "Familie" },
  { value: "ferien", label: "Ferien" },
  { value: "arbeit", label: "Arbeit" },
  { value: "anderes", label: "Anderes" },
];

export const ATTENDANCE_STATUSES: Option<AttendanceStatus>[] = [
  { value: "present", label: "Anwesend", tone: "success" },
  { value: "absent_excused", label: "Entschuldigt", tone: "info" },
  { value: "absent_unexcused", label: "Unentschuldigt", tone: "danger" },
  { value: "late", label: "Verspätet", tone: "warning" },
  { value: "injured", label: "Verletzt", tone: "violet" },
  { value: "unknown", label: "Offen", tone: "neutral" },
];

/** Statuses a coach can actively set in the checklist (excludes "unknown"). */
export const ATTENDANCE_INPUT_STATUSES = ATTENDANCE_STATUSES.filter(
  (s) => s.value !== "unknown",
);

export const SPONSOR_LEVELS: Option<SponsorLevel>[] = [
  { value: "club", label: "Verein", description: "Im ganzen Verein sichtbar" },
  { value: "team", label: "Team", description: "Nur bei einem Team" },
  { value: "event", label: "Anlass", description: "Bei einem Termin" },
  {
    value: "category",
    label: "Kategorie",
    description: "Gebündelt nach Branche",
  },
];

export const SPONSOR_CATEGORIES: Option<SponsorCategory>[] = [
  { value: "physio", label: "Physiotherapie" },
  { value: "sportshop", label: "Sportgeschäft" },
  { value: "restaurant", label: "Restaurant" },
  { value: "garage", label: "Garage" },
  { value: "versicherung", label: "Versicherung" },
  { value: "zahnarzt", label: "Zahnarzt" },
  { value: "fahrschule", label: "Fahrschule" },
  { value: "reinigung", label: "Reinigung" },
  { value: "immobilien", label: "Immobilien" },
  { value: "lokalunternehmen", label: "Lokalunternehmen" },
  { value: "anderes", label: "Anderes" },
];

export const ANNOUNCEMENT_PRIORITIES: Option<AnnouncementPriority>[] = [
  { value: "normal", label: "Normal", tone: "neutral" },
  { value: "important", label: "Wichtig", tone: "warning" },
  { value: "urgent", label: "Dringend", tone: "danger" },
];

export const ANNOUNCEMENT_TARGETS: Option<AnnouncementTarget>[] = [
  { value: "club", label: "Ganzer Verein" },
  { value: "team", label: "Team" },
  { value: "event", label: "Termin" },
];

export const RSVP_STATUSES: Option<RsvpStatus>[] = [
  { value: "yes", label: "Zusage", tone: "success" },
  { value: "no", label: "Absage", tone: "danger" },
  { value: "maybe", label: "Vielleicht", tone: "warning" },
  { value: "unknown", label: "Offen", tone: "neutral" },
];

export const USER_ROLES: Option<UserRole>[] = [
  { value: "platform_owner", label: "Plattform-Owner" },
  { value: "club_admin", label: "Vereinsadmin" },
  { value: "coach", label: "Trainer:in" },
  { value: "assistant_coach", label: "Assistenztrainer:in" },
  { value: "guardian", label: "Elternteil" },
  { value: "player", label: "Spieler:in" },
  { value: "sponsor_contact", label: "Sponsor-Kontakt" },
];

/** Generic label lookup helper. */
function toLabelMap<T extends string>(options: Option<T>[]): Record<T, string> {
  return options.reduce(
    (acc, o) => {
      acc[o.value] = o.label;
      return acc;
    },
    {} as Record<T, string>,
  );
}

function toToneMap<T extends string>(options: Option<T>[]): Record<T, Tone> {
  return options.reduce(
    (acc, o) => {
      acc[o.value] = o.tone ?? "neutral";
      return acc;
    },
    {} as Record<T, Tone>,
  );
}

export const EVENT_TYPE_LABELS = toLabelMap(EVENT_TYPES);
export const ABSENCE_REASON_LABELS = toLabelMap(ABSENCE_REASONS);
export const ATTENDANCE_STATUS_LABELS = toLabelMap(ATTENDANCE_STATUSES);
export const ATTENDANCE_STATUS_TONES = toToneMap(ATTENDANCE_STATUSES);
export const SPONSOR_LEVEL_LABELS = toLabelMap(SPONSOR_LEVELS);
export const SPONSOR_CATEGORY_LABELS = toLabelMap(SPONSOR_CATEGORIES);
export const ANNOUNCEMENT_PRIORITY_LABELS = toLabelMap(ANNOUNCEMENT_PRIORITIES);
export const ANNOUNCEMENT_PRIORITY_TONES = toToneMap(ANNOUNCEMENT_PRIORITIES);
export const ANNOUNCEMENT_TARGET_LABELS = toLabelMap(ANNOUNCEMENT_TARGETS);
export const RSVP_STATUS_LABELS = toLabelMap(RSVP_STATUSES);
export const EVENT_TYPE_TONES = toToneMap(EVENT_TYPES);
export const USER_ROLE_LABELS = toLabelMap(USER_ROLES);

/** Swiss cantons — used for the optional club location field. */
export const SWISS_CANTONS = [
  "AG", "AI", "AR", "BE", "BL", "BS", "FR", "GE", "GL", "GR", "JU", "LU",
  "NE", "NW", "OW", "SG", "SH", "SO", "SZ", "TG", "TI", "UR", "VD", "VS",
  "ZG", "ZH",
] as const;

/** Navigation icon keys — resolved to components in the nav UI. */
export type NavIcon =
  | "home"
  | "users"
  | "calendar"
  | "userMinus"
  | "checklist"
  | "megaphone"
  | "heart"
  | "chart"
  | "settings";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
}

/** Full navigation — used in the desktop sidebar and the mobile "Mehr" sheet. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/app", label: "Übersicht", icon: "home" },
  { href: "/app/teams", label: "Teams", icon: "users" },
  { href: "/app/events", label: "Termine", icon: "calendar" },
  { href: "/app/absences", label: "Absenzen", icon: "userMinus" },
  { href: "/app/attendance", label: "Anwesenheit", icon: "checklist" },
  { href: "/app/announcements", label: "News", icon: "megaphone" },
  { href: "/app/sponsors", label: "Sponsoren", icon: "heart" },
  { href: "/app/reports", label: "Berichte", icon: "chart" },
  { href: "/app/settings", label: "Einstellungen", icon: "settings" },
];

/** Primary destinations shown directly in the mobile bottom bar. */
export const PRIMARY_NAV_HREFS = [
  "/app",
  "/app/events",
  "/app/attendance",
  "/app/announcements",
] as const;
