import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/types";

export interface ClubContext {
  clubId: string;
  role: UserRole;
}

/**
 * The current user's primary club membership (earliest joined), or null.
 * Null means: not configured, not signed in, or signed in without any club —
 * the caller decides what to do (the app gate sends "no club" users to
 * onboarding). RLS already scopes club_memberships to the user's own rows.
 */
export async function getClubContext(): Promise<ClubContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("club_memberships")
    .select("club_id, role")
    .eq("profile_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!data) return null;
  return { clubId: data.club_id as string, role: data.role as UserRole };
}

/**
 * Used by the main app pages: a signed-in user without a club is sent to
 * first-run onboarding. (Auth itself is enforced by the /app layout.)
 */
export async function requireClubContext(): Promise<ClubContext> {
  const ctx = await getClubContext();
  if (!ctx) redirect("/app/onboarding");
  return ctx;
}
