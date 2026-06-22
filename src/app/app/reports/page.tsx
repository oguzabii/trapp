import Link from "next/link";
import type { Metadata } from "next";
import { getAttendanceReport } from "@/lib/queries";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Banner } from "@/components/ui/banner";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { formatPercent } from "@/lib/format";
import { ChartIcon, ChecklistIcon, InfoIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Berichte" };

export default async function ReportsPage() {
  const report = await getAttendanceReport();

  return (
    <>
      <PageHeader
        title="Berichte"
        description="Auswertungen ausschliesslich aus echten Anwesenheitsdaten."
      />

      {!report.hasData ? (
        <EmptyState
          icon={<ChartIcon className="h-6 w-6" />}
          title="Noch keine Auswertungen"
          description="Sobald Anwesenheiten erfasst sind, erscheinen hier Quote, Spielertabelle und Trends."
          action={
            <Link href="/app/attendance" className={buttonClasses()}>
              <ChecklistIcon className="h-5 w-5" />
              Anwesenheit erfassen
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <MetricCard
              label="Anwesenheitsquote"
              value={formatPercent(report.attendanceRate)}
              sub="anwesend inkl. verspätet"
            />
            <MetricCard
              label="Ausgewertete Termine"
              value={String(report.eventCount)}
              sub="mit Einträgen"
            />
            <MetricCard
              label="Entsch. / Unentsch."
              value={`${report.excusedVsUnexcused.excused} / ${report.excusedVsUnexcused.unexcused}`}
              sub="Absenzen total"
            />
          </div>

          <SectionCard
            title="Anwesenheit pro Person"
            description="Quote = anwesend + verspätet, geteilt durch erfasste Termine."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-2.5 font-medium">Person</th>
                    <th className="px-3 py-2.5 font-medium">Quote</th>
                    <th className="px-3 py-2.5 font-medium">Anw.</th>
                    <th className="px-3 py-2.5 font-medium">Spät</th>
                    <th className="px-3 py-2.5 font-medium">Entsch.</th>
                    <th className="px-3 py-2.5 font-medium">Unentsch.</th>
                    <th className="px-3 py-2.5 font-medium">Verl.</th>
                  </tr>
                </thead>
                <tbody>
                  {report.players.map((p) => (
                    <tr
                      key={p.memberId}
                      className="border-b border-slate-50 last:border-0"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {p.name}
                      </td>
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
                      <td className="px-3 py-3 tabular-nums">{p.counts.present}</td>
                      <td className="px-3 py-3 tabular-nums">{p.counts.late}</td>
                      <td className="px-3 py-3 tabular-nums">
                        {p.counts.absent_excused}
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        {p.counts.absent_unexcused}
                      </td>
                      <td className="px-3 py-3 tabular-nums">{p.counts.injured}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="flex flex-col justify-between p-5">
              <div>
                <p className="font-semibold text-slate-900">Trend</p>
                <p className="mt-1 text-sm text-slate-500">
                  Verlauf der Anwesenheit über die Saison.
                </p>
              </div>
              <div className="mt-4 flex h-24 items-end gap-1.5 rounded-xl bg-slate-50 p-3 text-slate-300">
                {[40, 55, 48, 70, 62, 80].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-slate-200"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Trend-Diagramm folgt – Platzhalter.
              </p>
            </Card>

            <Card className="flex flex-col justify-between p-5">
              <div>
                <p className="font-semibold text-slate-900">Export</p>
                <p className="mt-1 text-sm text-slate-500">
                  Generischer CSV-Export der Anwesenheitsdaten.
                </p>
              </div>
              <button
                type="button"
                disabled
                className={buttonClasses("secondary", "md", "mt-4 w-full")}
              >
                CSV exportieren (bald verfügbar)
              </button>
              <p className="mt-3 text-xs text-slate-400">
                Kein J+S/NDS-Export in diesem Schritt.
              </p>
            </Card>
          </div>

          <Banner tone="info" icon={<InfoIcon className="h-5 w-5" />}>
            Alle Zahlen stammen ausschliesslich aus erfassten Anwesenheits-Zeilen.
            Es gibt keine Demo- oder Schätzwerte.
          </Banner>
        </div>
      )}
    </>
  );
}

function MetricCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-400">{sub}</p>
    </Card>
  );
}
