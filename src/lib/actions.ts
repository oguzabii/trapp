"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ActionStatus = "idle" | "success" | "error" | "not_configured";

export interface ActionState {
  status: ActionStatus;
  message?: string;
  /** Id of the row created by the action (used to chain onboarding steps). */
  id?: string;
}

export const initialActionState: ActionState = { status: "idle" };

const NOT_CONFIGURED: ActionState = {
  status: "not_configured",
  message:
    "Supabase ist noch nicht verbunden. Hinterlege die Umgebungsvariablen, um Daten zu speichern.",
};

const AUTH_REQUIRED: ActionState = {
  status: "error",
  message:
    "Zum Speichern ist eine Anmeldung nötig. Login & Authentifizierung folgen im nächsten Schritt.",
};

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

function opt(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  return v.length > 0 ? v : null;
}

function num(fd: FormData, key: string): number | null {
  const v = str(fd, key);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function slugify(value: string): string | null {
  const slug = value
    .toLowerCase()
    .normalize("NFD")
    .replace(new RegExp("[\\u0300-\\u036f]", "g"), "") // strip diacritics
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug.length > 0 ? slug : null;
}

type ServerClient = NonNullable<
  Awaited<ReturnType<typeof createSupabaseServerClient>>
>;

type AuthContext =
  | { ok: false; error: ActionState }
  | { ok: true; supabase: ServerClient };

/** Resolves an authenticated Supabase client, or an early-return state. */
async function authed(): Promise<AuthContext> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: AUTH_REQUIRED };
  return { ok: true, supabase };
}

export async function createClub(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const name = str(fd, "name");
  if (!name) return { status: "error", message: "Vereinsname ist erforderlich." };

  const { data, error } = await ctx.supabase
    .from("clubs")
    .insert({
      name,
      slug: slugify(name),
      sport: opt(fd, "sport"),
      city: opt(fd, "city"),
      canton: opt(fd, "canton"),
      country: str(fd, "country") || "CH",
      contact_email: opt(fd, "contact_email"),
      description: opt(fd, "description"),
    })
    .select("id")
    .single();
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app");
  revalidatePath("/app/settings");
  return {
    status: "success",
    id: data?.id as string | undefined,
    message: `Verein „${name}" wurde erstellt.`,
  };
}

export async function createTeam(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const name = str(fd, "name");
  const clubId = str(fd, "club_id");
  if (!clubId) return { status: "error", message: "Bitte einen Verein wählen." };
  if (!name) return { status: "error", message: "Teamname ist erforderlich." };

  const { data, error } = await ctx.supabase
    .from("teams")
    .insert({
      club_id: clubId,
      name,
      sport: opt(fd, "sport"),
      age_group: opt(fd, "age_group"),
      season: opt(fd, "season"),
      description: opt(fd, "description"),
    })
    .select("id")
    .single();
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/teams");
  revalidatePath("/app");
  return {
    status: "success",
    id: data?.id as string | undefined,
    message: `Team „${name}" wurde erstellt.`,
  };
}

export async function createTeamMember(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const teamId = str(fd, "team_id");
  const firstName = str(fd, "first_name");
  const lastName = str(fd, "last_name");
  if (!teamId) return { status: "error", message: "Kein Team gewählt." };
  if (!firstName && !lastName)
    return { status: "error", message: "Bitte einen Namen erfassen." };

  const { data, error } = await ctx.supabase
    .from("team_members")
    .insert({
      team_id: teamId,
      first_name: firstName || null,
      last_name: lastName || null,
      role: str(fd, "role") || "player",
      jersey_number: num(fd, "jersey_number"),
      date_of_birth: opt(fd, "date_of_birth"),
    })
    .select("id")
    .single();
  if (error) return { status: "error", message: error.message };

  revalidatePath(`/app/teams/${teamId}`);
  revalidatePath("/app");
  return {
    status: "success",
    id: data?.id as string | undefined,
    message: "Person wurde zum Kader hinzugefügt.",
  };
}

export async function createEvent(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const teamId = str(fd, "team_id");
  const clubId = str(fd, "club_id");
  const title = str(fd, "title");
  const eventDate = str(fd, "event_date");
  if (!teamId) return { status: "error", message: "Bitte ein Team wählen." };
  if (!title) return { status: "error", message: "Titel ist erforderlich." };
  if (!eventDate) return { status: "error", message: "Datum ist erforderlich." };

  const { data, error } = await ctx.supabase
    .from("events")
    .insert({
      club_id: clubId || null,
      team_id: teamId,
      title,
      type: str(fd, "type") || "training",
      event_date: eventDate,
      start_time: opt(fd, "start_time"),
      end_time: opt(fd, "end_time"),
      location: opt(fd, "location"),
      meet_time: opt(fd, "meet_time"),
      notes: opt(fd, "notes"),
    })
    .select("id")
    .single();
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/events");
  revalidatePath("/app");
  return {
    status: "success",
    id: data?.id as string | undefined,
    message: "Termin wurde erstellt.",
  };
}

export async function createAbsence(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const memberId = str(fd, "team_member_id");
  const startDate = str(fd, "start_date");
  if (!memberId)
    return { status: "error", message: "Bitte eine Person wählen." };
  if (!startDate)
    return { status: "error", message: "Startdatum ist erforderlich." };

  const { error } = await ctx.supabase.from("absences").insert({
    club_id: opt(fd, "club_id"),
    team_id: opt(fd, "team_id"),
    team_member_id: memberId,
    event_id: opt(fd, "event_id"),
    reason: str(fd, "reason") || "anderes",
    note: opt(fd, "note"), // optional by design — no medical detail requested
    start_date: startDate,
    end_date: opt(fd, "end_date"),
  });
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/absences");
  revalidatePath("/app");
  return { status: "success", message: "Absenz wurde erfasst." };
}

export async function createAnnouncement(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const clubId = str(fd, "club_id");
  const title = str(fd, "title");
  const body = str(fd, "body");
  if (!clubId) return { status: "error", message: "Bitte einen Verein wählen." };
  if (!title) return { status: "error", message: "Titel ist erforderlich." };
  if (!body) return { status: "error", message: "Inhalt ist erforderlich." };

  const { error } = await ctx.supabase.from("announcements").insert({
    club_id: clubId,
    team_id: opt(fd, "team_id"),
    event_id: opt(fd, "event_id"),
    target: str(fd, "target") || "club",
    title,
    body,
    priority: str(fd, "priority") || "normal",
    published_at: new Date().toISOString(),
  });
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/announcements");
  revalidatePath("/app");
  return { status: "success", message: "Mitteilung wurde veröffentlicht." };
}

export async function createSponsor(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const clubId = str(fd, "club_id");
  const name = str(fd, "name");
  if (!clubId) return { status: "error", message: "Bitte einen Verein wählen." };
  if (!name) return { status: "error", message: "Sponsorname ist erforderlich." };

  const { error } = await ctx.supabase.from("sponsors").insert({
    club_id: clubId,
    name,
    category: str(fd, "category") || "anderes",
    website_url: opt(fd, "website_url"),
    contact_name: opt(fd, "contact_name"),
    contact_email: opt(fd, "contact_email"),
    contact_phone: opt(fd, "contact_phone"),
    description: opt(fd, "description"),
  });
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/sponsors");
  revalidatePath("/app");
  return { status: "success", message: `Sponsor „${name}" wurde hinzugefügt.` };
}

export async function createSponsorPlacement(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const sponsorId = str(fd, "sponsor_id");
  const level = str(fd, "level");
  if (!sponsorId) return { status: "error", message: "Bitte einen Sponsor wählen." };
  if (!level) return { status: "error", message: "Bitte eine Ebene wählen." };

  const { error } = await ctx.supabase.from("sponsor_placements").insert({
    sponsor_id: sponsorId,
    club_id: opt(fd, "club_id"),
    level,
    team_id: level === "team" ? opt(fd, "team_id") : null,
    event_id: level === "event" ? opt(fd, "event_id") : null,
    category: level === "category" ? opt(fd, "category") : null,
    priority: num(fd, "priority") ?? 0,
  });
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/sponsors");
  return { status: "success", message: "Platzierung wurde gespeichert." };
}

export async function saveAttendance(
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  const ctx = await authed();
  if (!ctx.ok) return ctx.error;

  const eventId = str(fd, "event_id");
  if (!eventId) return { status: "error", message: "Kein Termin gewählt." };

  const { data: event } = await ctx.supabase
    .from("events")
    .select("id, club_id")
    .eq("id", eventId)
    .single();
  if (!event) return { status: "error", message: "Termin nicht gefunden." };

  const rows: {
    event_id: string;
    team_member_id: string;
    club_id: string | null;
    status: string;
  }[] = [];
  for (const [key, value] of fd.entries()) {
    if (key.startsWith("status:") && typeof value === "string" && value) {
      rows.push({
        event_id: eventId,
        team_member_id: key.slice("status:".length),
        club_id: (event as { club_id: string | null }).club_id,
        status: value,
      });
    }
  }
  if (rows.length === 0)
    return { status: "error", message: "Keine Einträge zum Speichern." };

  const { error } = await ctx.supabase
    .from("attendance_records")
    .upsert(rows, { onConflict: "event_id,team_member_id" });
  if (error) return { status: "error", message: error.message };

  revalidatePath("/app/attendance");
  revalidatePath("/app/reports");
  return {
    status: "success",
    message: `Anwesenheit für ${rows.length} Personen gespeichert.`,
  };
}
