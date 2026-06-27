import type { Metadata } from "next";
import { getClubs } from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canManageClub } from "@/lib/roles";
import { isSupabaseConfigured } from "@/lib/env";
import { USER_ROLES } from "@/lib/constants";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClubSettings } from "@/components/screens/settings-screen";

export const metadata: Metadata = { title: "Einstellungen" };

export default async function SettingsPage() {
  const { role } = await requireClubContext();
  const clubs = await getClubs();
  const connected = isSupabaseConfigured();

  return (
    <>
      <PageHeader
        title="Einstellungen"
        description="Verein, Datenschutz und Plattform-Status."
      />

      <ClubSettings clubs={clubs} canManage={canManageClub(role)} />

      <SectionCard
        title="Verbindung"
        description="Status der Datenanbindung (Supabase)."
      >
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-slate-600">Supabase</span>
          <Badge tone={connected ? "success" : "warning"}>
            {connected ? "Verbunden" : "Nicht verbunden"}
          </Badge>
        </div>
        {!connected && (
          <p className="px-5 pb-4 text-sm text-slate-500">
            Hinterlege <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            und <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            in <code className="rounded bg-slate-100 px-1">.env.local</code> und
            spiele die Migrationen ein.
          </p>
        )}
      </SectionCard>

      <SectionCard
        title="Datenschutz"
        description="Privatsphäre ist Teil des Fundaments."
      >
        <ul className="space-y-2 px-5 py-4 text-sm text-slate-600">
          <li>• Keine medizinischen Details – Absenzgründe sind Kategorien.</li>
          <li>• Notiz bei Absenzen ist optional und freiwillig.</li>
          <li>• Gesundheitsdaten werden standardmässig nicht erfragt.</li>
          <li>• Mandantentrennung: alle Daten sind einem Verein zugeordnet.</li>
          <li>• Zugriff wird über Row Level Security (RLS) pro Verein geschützt.</li>
        </ul>
      </SectionCard>

      <SectionCard
        title="Rollen"
        description="Rollenmodell für Vereine und Plattform."
      >
        <div className="flex flex-wrap gap-2 px-5 py-4">
          {USER_ROLES.map((role) => (
            <Badge key={role.value}>{role.label}</Badge>
          ))}
        </div>
      </SectionCard>
    </>
  );
}
