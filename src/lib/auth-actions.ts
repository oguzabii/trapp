"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APP_URL } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthActionStatus = "idle" | "sent" | "error" | "not_configured";

export interface AuthActionState {
  status: AuthActionStatus;
  message?: string;
  email?: string;
}

export const initialAuthState: AuthActionState = { status: "idle" };

async function requestOrigin(): Promise<string> {
  if (APP_URL) return APP_URL;
  const h = await headers();
  const host =
    h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

/**
 * Primary auth method: email magic link (OTP).
 * `shouldCreateUser` is left at its default (true) so a magic link doubles as
 * sign-up; the database trigger then creates the profile. No fake sessions,
 * no hardcoded users.
 */
export async function requestMagicLink(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      status: "not_configured",
      message:
        "Supabase ist nicht konfiguriert. Hinterlege die Umgebungsvariablen, um die Anmeldung zu aktivieren.",
    };
  }

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email || !email.includes("@")) {
    return { status: "error", message: "Bitte eine gültige E-Mail eingeben." };
  }

  const origin = await requestOrigin();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) {
    return { status: "error", message: error.message, email };
  }

  return {
    status: "sent",
    email,
    message: `Wir haben dir einen Anmelde-Link an ${email} geschickt. Öffne ihn auf diesem Gerät.`,
  };
}

/** Sign the current user out and return to the login screen. */
export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}
