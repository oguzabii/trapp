import type { Metadata } from "next";
import { getAbsences, getEvents, getTeamMembers, getTeams } from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { PageHeader } from "@/components/ui/page-header";
import { AbsencesScreen } from "@/components/screens/absences-screen";

export const metadata: Metadata = { title: "Absenzen" };

export default async function AbsencesPage() {
  await requireClubContext();
  const [absences, members, teams, events] = await Promise.all([
    getAbsences(),
    getTeamMembers(),
    getTeams(),
    getEvents(),
  ]);
  return (
    <>
      <PageHeader
        title="Absenzen"
        description="Privatsphäre-freundliche Abmeldungen – Grund als Kategorie, Notiz optional."
      />
      <AbsencesScreen
        absences={absences}
        members={members}
        teams={teams}
        events={events}
      />
    </>
  );
}
