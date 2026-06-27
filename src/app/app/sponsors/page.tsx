import type { Metadata } from "next";
import {
  getClubs,
  getEvents,
  getSponsorPlacements,
  getSponsors,
  getTeams,
} from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canManageSponsors } from "@/lib/roles";
import { PageHeader } from "@/components/ui/page-header";
import { SponsorsScreen } from "@/components/screens/sponsors-screen";

export const metadata: Metadata = { title: "Sponsoren" };

export default async function SponsorsPage() {
  const { role } = await requireClubContext();
  const [sponsors, placements, clubs, teams, events] = await Promise.all([
    getSponsors(),
    getSponsorPlacements(),
    getClubs(),
    getTeams(),
    getEvents(),
  ]);
  return (
    <>
      <PageHeader
        title="Sponsoren"
        description="Die Sponsorentafel macht TRAPP für Vereine kostenlos – lokale Partner, klar platziert."
      />
      <SponsorsScreen
        sponsors={sponsors}
        placements={placements}
        clubs={clubs}
        teams={teams}
        events={events}
        canManage={canManageSponsors(role)}
      />
    </>
  );
}
