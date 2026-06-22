import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, userDisplayName } from "@/lib/auth";
import { BottomNav, Sidebar } from "@/components/app/nav";
import { Logo } from "@/components/brand";
import { SettingsIcon } from "@/components/icons";

// App pages are per-user / per-club and read auth cookies — never statically cache.
export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Authoritative auth gate. Unauthenticated (or unconfigured) → login.
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const accountLabel = userDisplayName(user);

  return (
    <div className="min-h-dvh">
      <Sidebar accountLabel={accountLabel} />

      <div className="lg:pl-64">
        {/* Mobile top bar */}
        <header className="safe-top sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <Link href="/app" aria-label="TRAPP Startseite">
            <Logo />
          </Link>
          <Link
            href="/app/settings"
            aria-label="Einstellungen"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <SettingsIcon className="h-5 w-5" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-10">
          <div className="space-y-6">{children}</div>
        </main>
      </div>

      <BottomNav accountLabel={accountLabel} />
    </div>
  );
}
