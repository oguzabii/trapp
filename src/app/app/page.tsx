import Link from "next/link";
import type { Metadata } from "next";
import { getDashboardSummary } from "@/lib/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { formatDateLong, formatTimeRange } from "@/lib/format";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChartIcon,
  ChecklistIcon,
  HeartIcon,
  MegaphoneIcon,
  ShieldIcon,
  UserMinusIcon,
  UsersIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "Übersicht" };

const QUICK_ACTIONS = [
  {
    href: "/app/settings",
    title: "Verein einrichten",
    description: "Starte deinen Verein",
    Icon: ShieldIcon,
  },
  {
    href: "/app/teams",
    title: "Team erstellen",
    description: "Mannschaft anlegen",
    Icon: UsersIcon,
  },
  {
    href: "/app/events",
    title: "Training erstellen",
    description: "Termin planen",
    Icon: CalendarIcon,
  },
  {
    href: "/app/sponsors",
    title: "Sponsor hinzufügen",
    description: "Partner aufnehmen",
    Icon: HeartIcon,
  },
];

export default async function DashboardPage() {
  const summary = await getDashboardSummary();

  return (
    <>
      <PageHeader
        title="Übersicht"
        description="Dein Verein auf einen Blick – Termine, Absenzen, Anwesenheit und Sponsoren."
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Schnellstart
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {QUICK_ACTIONS.map(({ href, title, description, Icon }) => (
            <Link key={href} href={href}>
              <Card className="h-full p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-3 font-semibold text-slate-900">{title}</p>
                <p className="text-sm text-slate-500">{description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Aktueller Stand
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <NextEventTile
            title={summary.upcomingEvent?.title ?? null}
            date={summary.upcomingEvent?.event_date ?? null}
            time={formatTimeRange(
              summary.upcomingEvent?.start_time,
              summary.upcomingEvent?.end_time,
            )}
            count={summary.upcomingEventsCount}
          />
          <AttendanceTile
            present={summary.latestAttendance?.present ?? null}
            recorded={summary.latestAttendance?.recorded ?? null}
            eventTitle={summary.latestAttendance?.event.title ?? null}
          />
          <StatTile
            label="Offene Absenzen"
            value={summary.openAbsencesCount}
            href="/app/absences"
            Icon={UserMinusIcon}
            emptyHint="Keine offenen Absenzen"
          />
          <StatTile
            label="Mitteilungen"
            value={summary.announcementsCount}
            href="/app/announcements"
            Icon={MegaphoneIcon}
            emptyHint="Noch keine Mitteilungen"
          />
          <StatTile
            label="Teams"
            value={summary.teamsCount}
            href="/app/teams"
            Icon={UsersIcon}
            emptyHint="Noch keine Teams"
          />
          <StatTile
            label="Sponsoren"
            value={summary.sponsorsCount}
            href="/app/sponsors"
            Icon={HeartIcon}
            emptyHint="Sponsorentafel ist leer"
          />
        </div>
      </section>

      <Link href="/app/reports" className="block">
        <Card className="flex items-center justify-between p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <ChartIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Berichte</p>
              <p className="text-sm text-slate-500">
                Anwesenheit & Auswertungen aus echten Daten
              </p>
            </div>
          </div>
          <ArrowRightIcon className="h-5 w-5 text-slate-400" />
        </Card>
      </Link>
    </>
  );
}

function NextEventTile({
  title,
  date,
  time,
  count,
}: {
  title: string | null;
  date: string | null;
  time: string;
  count: number;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <CalendarIcon className="h-4 w-4 text-slate-400" />
        Nächster Termin
      </div>
      {title ? (
        <>
          <p className="mt-2 font-semibold text-slate-900">{title}</p>
          <p className="text-sm text-slate-500">
            {date ? formatDateLong(date) : ""}
            {time ? ` · ${time}` : ""}
          </p>
          {count > 1 && (
            <p className="mt-1 text-xs text-slate-400">
              +{count - 1} weitere geplant
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-400">Kein Termin geplant</p>
      )}
    </Card>
  );
}

function AttendanceTile({
  present,
  recorded,
  eventTitle,
}: {
  present: number | null;
  recorded: number | null;
  eventTitle: string | null;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <ChecklistIcon className="h-4 w-4 text-slate-400" />
        Anwesenheit
      </div>
      {present != null && recorded != null && recorded > 0 ? (
        <>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {present}/{recorded}
          </p>
          <p className="truncate text-sm text-slate-500">
            anwesend · {eventTitle}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-400">Noch nicht erfasst</p>
      )}
    </Card>
  );
}

function StatTile({
  label,
  value,
  href,
  Icon,
  emptyHint,
}: {
  label: string;
  value: number;
  href: string;
  Icon: (p: { className?: string }) => React.ReactElement;
  emptyHint: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/40">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Icon className="h-4 w-4 text-slate-400" />
          {label}
        </div>
        {value > 0 ? (
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
        ) : (
          <p className="mt-2 text-sm text-slate-400">{emptyHint}</p>
        )}
      </Card>
    </Link>
  );
}
