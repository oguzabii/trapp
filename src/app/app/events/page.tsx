import type { Metadata } from "next";
import { getSplitEvents, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/ui/page-header";
import { EventsScreen } from "@/components/screens/events-screen";

export const metadata: Metadata = { title: "Termine" };

export default async function EventsPage() {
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
      <EventsScreen upcoming={upcoming} past={past} teams={teams} />
    </>
  );
}
