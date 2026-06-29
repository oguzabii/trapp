import Link from "next/link";
import { NAV_ITEMS } from "@/lib/constants";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChartIcon,
  ChecklistIcon,
  HeartIcon,
  InfoIcon,
  MegaphoneIcon,
  NAV_ICONS,
  UserMinusIcon,
  UsersIcon,
} from "@/components/icons";
import { Logo } from "@/components/brand";
import { Card, SectionCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { formatDateLong, formatPercent, formatTimeRange } from "@/lib/format";
import { TeamsScreen } from "@/components/screens/teams-screen";
import { EventsScreen } from "@/components/screens/events-screen";
import { AbsencesScreen } from "@/components/screens/absences-screen";
import { AttendanceChecklist } from "@/components/screens/attendance-screen";
import { AnnouncementsScreen } from "@/components/screens/announcements-screen";
import { SponsorsScreen } from "@/components/screens/sponsors-screen";
import { ClubSettings } from "@/components/screens/settings-screen";
import * as preview from "@/lib/preview-data";

function anchorId(href: string): string {
  return href === "/app" ? "dashboard" : href.split("/").pop()!;
}

const PreviewPill = () => (
  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
    Preview
  </span>
);

export function PreviewShell() {
  return (
    <div className="min-h-dvh">
      <PreviewSidebar />

      <div className="lg:pl-64">
        <PreviewTopbar />

        <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:px-6 lg:pt-10">
          <PreviewBanner />

          <p className="mt-4 text-center text-xs font-medium uppercase tracking-wide text-slate-400">
            Preview-Modus — keine echten Vereinsdaten
          </p>

          <div className="mt-6 space-y-12">
            <Section id="dashboard" title="Übersicht" description="Dein Verein auf einen Blick.">
              <PreviewDashboard />
            </Section>

            <Section id="teams" title="Teams" description="Mannschaften, Riegen und Gruppen.">
              <TeamsScreen
                teams={preview.previewTeams}
                clubs={preview.previewClubs}
                canManage={false}
              />
            </Section>

            <Section id="events" title="Termine" description="Trainings, Spiele, Turniere und Anlässe.">
              <EventsScreen
                upcoming={preview.previewUpcomingEvents}
                past={preview.previewPastEvents}
                teams={preview.previewTeams}
                canManage={false}
              />
            </Section>

            <Section id="absences" title="Absenzen" description="Privatsphäre-freundliche Abmeldungen.">
              <AbsencesScreen
                absences={preview.previewAbsences}
                members={preview.previewMembers}
                teams={preview.previewTeams}
                events={preview.previewUpcomingEvents}
                canManage={false}
              />
            </Section>

            <Section id="attendance" title="Anwesenheit" description="Trainer-Checkliste pro Termin.">
              <p className="mb-3 text-sm text-slate-500">
                {formatDateLong(preview.previewAttendanceEvent.event_date)} ·{" "}
                {preview.previewAttendanceEvent.title}
              </p>
              <AttendanceChecklist
                event={preview.previewAttendanceEvent}
                members={preview.previewMembers}
                records={preview.previewAttendanceRecords}
                canRecord={false}
              />
            </Section>

            <Section id="announcements" title="News" description="Mitteilungen an Verein, Team oder Anlass.">
              <AnnouncementsScreen
                announcements={preview.previewAnnouncements}
                clubs={preview.previewClubs}
                teams={preview.previewTeams}
                events={preview.previewUpcomingEvents}
                canManage={false}
              />
            </Section>

            <Section id="sponsors" title="Sponsoren" description="Die Sponsorentafel des Vereins.">
              <SponsorsScreen
                sponsors={preview.previewSponsors}
                placements={preview.previewSponsorPlacements}
                clubs={preview.previewClubs}
                teams={preview.previewTeams}
                events={preview.previewUpcomingEvents}
                canManage={false}
              />
            </Section>

            <Section id="reports" title="Berichte" description="Auswertungen aus Anwesenheitsdaten.">
              <PreviewReports />
            </Section>

            <Section id="settings" title="Einstellungen" description="Verein, Rollen und Konto.">
              <ClubSettings clubs={preview.previewClubs} canManage={false} />
            </Section>
          </div>

          <footer className="mt-12 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
            <p>Bereit, mit echten Daten zu starten?</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Link href="/" className={buttonClasses("secondary", "md")}>
                Zur Landing Page
              </Link>
              <Link href="/login" className={buttonClasses("primary", "md")}>
                App mit Supabase starten
              </Link>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

function PreviewSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-5">
        <Logo />
        <PreviewPill />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.icon];
          return (
            <a
              key={item.href}
              href={`#${anchorId(item.href)}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </a>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-slate-100 p-3">
        <Link href="/login" className={buttonClasses("primary", "md", "w-full")}>
          App mit Supabase starten
        </Link>
        <Link href="/" className={buttonClasses("secondary", "md", "w-full")}>
          Zur Landing Page
        </Link>
      </div>
    </aside>
  );
}

function PreviewTopbar() {
  return (
    <div className="safe-top sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Logo />
          <PreviewPill />
        </div>
        <Link href="/login" className={buttonClasses("primary", "sm")}>
          Anmelden
        </Link>
      </div>
      <nav className="flex gap-1.5 overflow-x-auto px-3 pb-2">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={`#${anchorId(item.href)}`}
            className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function PreviewBanner() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="space-y-3">
          <div>
            <p className="font-semibold text-amber-900">Preview-Modus</p>
            <p className="mt-0.5 text-sm text-amber-800">
              Diese Ansicht zeigt TRAPP ohne Supabase-Verbindung. Echte Anmeldung,
              Daten und Vereine werden später aktiviert.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className={buttonClasses("secondary", "sm")}>
              Zur Landing Page
            </Link>
            <Link href="/login" className={buttonClasses("primary", "sm")}>
              App mit Supabase starten
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        <Badge tone="warning">Beispieldaten</Badge>
      </div>
      {children}
    </section>
  );
}

function PreviewDashboard() {
  const s = preview.previewStats;
  const next = preview.previewUpcomingEvents[0];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Card className="p-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarIcon className="h-4 w-4 text-slate-400" />
          Nächster Termin
        </div>
        <p className="mt-2 font-semibold text-slate-900">{next.title}</p>
        <p className="text-sm text-slate-500">
          {formatDateLong(next.event_date)} ·{" "}
          {formatTimeRange(next.start_time, next.end_time)}
        </p>
      </Card>
      <Card className="p-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <ChecklistIcon className="h-4 w-4 text-slate-400" />
          Anwesenheit
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {s.attendancePresent}/{s.attendanceRecorded}
        </p>
        <p className="text-sm text-slate-500">anwesend · letztes Training</p>
      </Card>
      <DashTile label="Offene Absenzen" value={s.openAbsencesCount} Icon={UserMinusIcon} />
      <DashTile label="Kader" value={s.rosterCount} Icon={UsersIcon} />
      <DashTile label="Mitteilungen" value={s.announcementsCount} Icon={MegaphoneIcon} />
      <DashTile label="Sponsoren" value={s.sponsorsCount} Icon={HeartIcon} />
    </div>
  );
}

function DashTile({
  label,
  value,
  Icon,
}: {
  label: string;
  value: number;
  Icon: (p: { className?: string }) => React.ReactElement;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Icon className="h-4 w-4 text-slate-400" />
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </Card>
  );
}

function PreviewReports() {
  const players = [
    { name: "Luca Meier", rate: 0.92, present: 11, late: 1, excused: 1, unexcused: 0, injured: 0 },
    { name: "Jonas Keller", rate: 0.75, present: 8, late: 1, excused: 3, unexcused: 0, injured: 0 },
    { name: "Elias Brunner", rate: 0.67, present: 7, late: 1, excused: 2, unexcused: 2, injured: 0 },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-slate-500">Anwesenheitsquote</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{formatPercent(0.78)}</p>
          <p className="text-xs text-slate-400">anwesend inkl. verspätet</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Ausgewertete Termine</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">12</p>
          <p className="text-xs text-slate-400">mit Einträgen</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-500">Entsch. / Unentsch.</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">6 / 2</p>
          <p className="text-xs text-slate-400">Absenzen total</p>
        </Card>
      </div>

      <SectionCard
        title="Anwesenheit pro Person"
        description="Quote = anwesend + verspätet, geteilt durch erfasste Termine."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-2.5 font-medium">Person</th>
                <th className="px-3 py-2.5 font-medium">Quote</th>
                <th className="px-3 py-2.5 font-medium">Anw.</th>
                <th className="px-3 py-2.5 font-medium">Spät</th>
                <th className="px-3 py-2.5 font-medium">Entsch.</th>
                <th className="px-3 py-2.5 font-medium">Unentsch.</th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <tr key={p.name} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${Math.round(p.rate * 100)}%` }}
                        />
                      </div>
                      <span className="tabular-nums text-slate-600">
                        {formatPercent(p.rate)}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 tabular-nums">{p.present}</td>
                  <td className="px-3 py-3 tabular-nums">{p.late}</td>
                  <td className="px-3 py-3 tabular-nums">{p.excused}</td>
                  <td className="px-3 py-3 tabular-nums">{p.unexcused}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <Card className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <ChartIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">CSV-Export & Trend</p>
            <p className="text-sm text-slate-500">
              In der echten App verfügbar (kein J+S/NDS).
            </p>
          </div>
        </div>
        <ArrowRightIcon className="h-5 w-5 text-slate-300" />
      </Card>
    </div>
  );
}
