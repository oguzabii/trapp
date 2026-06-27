import type { Metadata } from "next";
import {
  getAnnouncements,
  getClubs,
  getEvents,
  getTeams,
} from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { PageHeader } from "@/components/ui/page-header";
import { AnnouncementsScreen } from "@/components/screens/announcements-screen";

export const metadata: Metadata = { title: "Mitteilungen" };

export default async function AnnouncementsPage() {
  await requireClubContext();
  const [announcements, clubs, teams, events] = await Promise.all([
    getAnnouncements(),
    getClubs(),
    getTeams(),
    getEvents(),
  ]);
  return (
    <>
      <PageHeader
        title="Mitteilungen"
        description="Zentrale Infos an Verein, Team oder zu einem Termin – statt WhatsApp-Chaos."
      />
      <AnnouncementsScreen
        announcements={announcements}
        clubs={clubs}
        teams={teams}
        events={events}
      />
    </>
  );
}
