import Link from "next/link";
import type { Metadata } from "next";
import {
  getAttendanceForEvent,
  getEvents,
  getTeamMembers,
  getTeams,
} from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canRecordAttendance } from "@/lib/roles";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { ChecklistIcon, PlusIcon } from "@/components/icons";
import {
  AttendanceChecklist,
  AttendancePicker,
} from "@/components/screens/attendance-screen";

export const metadata: Metadata = { title: "Anwesenheit" };

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const sp = await searchParams;
  const eventId = typeof sp.event === "string" ? sp.event : undefined;

  const { role } = await requireClubContext();
  const [events, teams] = await Promise.all([getEvents(), getTeams()]);
  const teamName = new Map(teams.map((t) => [t.id, t.name]));

  const selectedEvent = eventId
    ? (events.find((e) => e.id === eventId) ?? null)
    : null;
  const members = selectedEvent
    ? await getTeamMembers(selectedEvent.team_id)
    : [];
  const records = selectedEvent
    ? await getAttendanceForEvent(selectedEvent.id)
    : [];

  return (
    <>
      <PageHeader
        title="Anwesenheit"
        description="Schnelle Trainer-Checkliste. Die Auswertung entsteht nur aus echten Einträgen."
      />

      {events.length === 0 ? (
        <EmptyState
          icon={<ChecklistIcon className="h-6 w-6" />}
          title="Noch keine Termine"
          description="Anwesenheit wird pro Termin erfasst. Erstelle zuerst einen Termin."
          action={
            <Link href="/app/events" className={buttonClasses()}>
              <PlusIcon className="h-5 w-5" />
              Termin erstellen
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <AttendancePicker
            events={events}
            selectedId={eventId}
            teamName={teamName}
          />
          {selectedEvent ? (
            <AttendanceChecklist
              event={selectedEvent}
              members={members}
              records={records}
              canRecord={canRecordAttendance(role)}
            />
          ) : (
            <Card className="p-6 text-center text-sm text-slate-500">
              Wähle oben einen Termin, um die Anwesenheit zu erfassen.
            </Card>
          )}
        </div>
      )}
    </>
  );
}
