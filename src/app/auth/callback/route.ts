import { NextResponse } from "next/server";
import { APP_URL } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Magic-link / OAuth callback. Exchanges the PKCE `code` for a session
 * (cookies are written by the server client) and redirects into the app.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/app";

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        // Prefer the configured app origin; behind a proxy (e.g. Vercel) fall
        // back to the forwarded host, then the request origin.
        const forwardedHost = request.headers.get("x-forwarded-host");
        const isLocalEnv = process.env.NODE_ENV === "development";
        const base =
          APP_URL ||
          (!isLocalEnv && forwardedHost ? `https://${forwardedHost}` : origin);
        return NextResponse.redirect(`${base}${next}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback`);
}
