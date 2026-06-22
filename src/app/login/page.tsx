import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { getCurrentUser } from "@/lib/auth";
import { LoginScreen } from "@/components/screens/login-screen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anmelden" };

export default async function LoginPage() {
  const configured = isSupabaseConfigured();
  if (configured) {
    const user = await getCurrentUser();
    if (user) redirect("/app");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <LoginScreen configured={configured} />
    </main>
  );
}
