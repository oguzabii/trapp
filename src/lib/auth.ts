import "server-only";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * The authoritative way to read the current user on the server.
 * Uses `getUser()` (which validates the token) — never `getSession()` for authz.
 * Returns null when Supabase is not configured or no valid session exists.
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Best-effort display name for the app shell. */
export function userDisplayName(user: User | null): string {
  if (!user) return "";
  const meta = user.user_metadata as { full_name?: string } | undefined;
  return meta?.full_name || user.email || "Konto";
}
