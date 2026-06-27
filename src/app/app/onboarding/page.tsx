import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getClubContext } from "@/lib/membership";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Einrichtung" };

export default async function OnboardingPage() {
  // Auth is enforced by the /app layout. If the user already belongs to a
  // club, onboarding is done → go to the dashboard.
  const ctx = await getClubContext();
  if (ctx) redirect("/app");

  return <OnboardingShell />;
}
