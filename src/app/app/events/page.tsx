import type { Metadata } from "next";
import { getSplitEvents, getTeams } from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canCreateEvent } from "@/lib/roles";
import { PageHeader } from "@/components/ui/page-header";
import { EventsScreen } from "@/components/screens/events-screen";

export const metadata: Metadata = { title: "Termine" };

export default async function EventsPage() {
  const { role } = await requireClubContext();
  const [{ upcoming, past }, teams] = await Promise.all([
    getSplitEvents(),
    getTeams(),
  ]);
  return (
    <>
      <PageHeader
        title="Termine"
        description="Trainings, Spiele, Turniere, Sitzungen und Lager."
      />
      <EventsScreen
        upcoming={upcoming}
        past={past}
        teams={teams}
        canManage={canCreateEvent(role)}
      />
    </>
  );
}
