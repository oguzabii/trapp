/**
 * Public environment access.
 *
 * Only NEXT_PUBLIC_* values live here — they are safe to expose to the browser.
 * The Supabase service-role key must NEVER appear in the frontend bundle and is
 * therefore intentionally absent from this file.
 *
 * The whole app is designed to run with these UNSET: in that case data layers
 * return empty results and the UI shows real empty states.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
}
