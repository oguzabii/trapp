import Link from "next/link";
import type { Metadata } from "next";
import { getDashboardSummary, getTeams } from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canCreateEvent, canManageTeam } from "@/lib/roles";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { buttonClasses } from "@/components/ui/button";
import { formatDateLong, formatTimeRange } from "@/lib/format";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  ChecklistIcon,
  HeartIcon,
  MegaphoneIcon,
  UserMinusIcon,
  UsersIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "Übersicht" };

export default async function DashboardPage() {
  // No club → first-run onboarding. Otherwise we have the user's role.
  const { role } = await requireClubContext();
  const [summary, teams] = await Promise.all([
    getDashboardSummary(),
    getTeams(),
  ]);

  const setupComplete =
    summary.teamsCount > 0 && summary.rosterCount > 0 && summary.hasAnyEvent;

  return (
    <>
      <PageHeader
        title="Übersicht"
        description="Dein Verein auf einen Blick – Termine, Absenzen, Anwesenheit und Sponsoren."
      />

      {!setupComplete ? (
        <SetupChecklist
          hasTeam={summary.teamsCount > 0}
          hasRoster={summary.rosterCount > 0}
          hasEvent={summary.hasAnyEvent}
          firstTeamId={teams[0]?.id}
          canManageTeam={canManageTeam(role)}
          canCreateEvent={canCreateEvent(role)}
        />
      ) : (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
            label="Kader"
            value={summary.rosterCount}
            href="/app/teams"
            Icon={UsersIcon}
            emptyHint="Noch niemand im Kader"
          />
          <StatTile
            label="Mitteilungen"
            value={summary.announcementsCount}
            href="/app/announcements"
            Icon={MegaphoneIcon}
            emptyHint="Noch keine Mitteilungen"
          />
          <StatTile
            label="Sponsoren"
            value={summary.sponsorsCount}
            href="/app/sponsors"
            Icon={HeartIcon}
            emptyHint="Sponsorentafel ist leer"
          />
        </section>
      )}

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

function SetupChecklist({
  hasTeam,
  hasRoster,
  hasEvent,
  firstTeamId,
  canManageTeam,
  canCreateEvent,
}: {
  hasTeam: boolean;
  hasRoster: boolean;
  hasEvent: boolean;
  firstTeamId?: string;
  canManageTeam: boolean;
  canCreateEvent: boolean;
}) {
  const steps = [
    { done: true, label: "Verein erstellt", href: undefined, cta: undefined, allowed: true },
    {
      done: hasTeam,
      label: "Erstes Team erstellen",
      href: "/app/teams",
      cta: "Team erstellen",
      allowed: canManageTeam,
    },
    {
      done: hasRoster,
      label: "Spieler hinzufügen",
      href: firstTeamId ? `/app/teams/${firstTeamId}` : "/app/teams",
      cta: "Spieler hinzufügen",
      allowed: canManageTeam,
    },
    {
      done: hasEvent,
      label: "Erstes Training erstellen",
      href: "/app/events",
      cta: "Training erstellen",
      allowed: canCreateEvent,
    },
  ];
  const next = steps.find((s) => !s.done);

  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold text-slate-900">
        Nächste Schritte
      </h2>
      <p className="mt-0.5 text-sm text-slate-500">
        Richte deinen Verein fertig ein, damit das Dashboard mit echten Daten
        arbeitet.
      </p>
      <ul className="mt-4 space-y-2.5">
        {steps.map((s) => (
          <li key={s.label} className="flex items-center gap-3">
            <span
              className={
                s.done
                  ? "flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
                  : "flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-transparent"
              }
            >
              <CheckIcon className="h-4 w-4" />
            </span>
            <span
              className={
                s.done ? "text-sm text-slate-400 line-through" : "text-sm font-medium text-slate-800"
              }
            >
              {s.label}
            </span>
          </li>
        ))}
      </ul>
      {next && next.href && (
        <div className="mt-5">
          {next.allowed ? (
            <Link href={next.href} className={buttonClasses("primary", "md")}>
              {next.cta}
            </Link>
          ) : (
            <p className="text-sm text-slate-500">
              Diese Schritte übernimmt ein:e Trainer:in oder Vereinsadmin.
            </p>
          )}
        </div>
      )}
    </Card>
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
