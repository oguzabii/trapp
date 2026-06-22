import { isSupabaseConfigured } from "@/lib/env";
import { Banner } from "@/components/ui/banner";
import { InfoIcon } from "@/components/icons";

/**
 * Surfaced on every app page while Supabase is not configured, so the empty
 * states are clearly "not connected yet" rather than "something is broken".
 */
export function SupabaseStatusBanner() {
  if (isSupabaseConfigured()) return null;
  return (
    <Banner
      tone="brand"
      icon={<InfoIcon className="h-5 w-5" />}
      title="Foundation-Modus – Supabase noch nicht verbunden"
    >
      <p>
        Hinterlege <code className="rounded bg-white/60 px-1">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
        und <code className="rounded bg-white/60 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
        und spiele die Migrationen ein, um echte Daten zu speichern. Bis dahin
        siehst du echte Leerzustände – ohne erfundene Demo-Daten.
      </p>
    </Banner>
  );
}
