"use client";

import Link from "next/link";
import { buttonClasses, Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/icons";

export function FinishStep({
  club,
  team,
  rosterCount,
  event,
  onAddMore,
}: {
  club: { id: string; name: string };
  team: { id: string; name: string };
  rosterCount: number;
  event: { id: string; title: string } | null;
  onAddMore: () => void;
}) {
  const rows = [
    { label: "Verein", value: club.name },
    { label: "Team", value: team.name },
    {
      label: "Kader",
      value:
        rosterCount === 0
          ? "Noch niemand"
          : `${rosterCount} ${rosterCount === 1 ? "Person" : "Personen"}`,
    },
    { label: "Erstes Training", value: event?.title ?? "Noch keins" },
  ];

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <CheckIcon className="h-7 w-7" />
      </div>
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Startklar!
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Dein Verein ist eingerichtet. Ab jetzt arbeitet TRAPP mit echten Daten.
        </p>
      </div>

      <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 text-left">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-3 px-4 py-3">
            <dt className="text-sm text-slate-500">{r.label}</dt>
            <dd className="text-sm font-medium text-slate-900">{r.value}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-2">
        <Link href="/app" className={buttonClasses("primary", "lg", "w-full")}>
          Zum Dashboard
        </Link>
        <Link
          href="/app/attendance"
          className={buttonClasses("secondary", "md", "w-full")}
        >
          Anwesenheit erfassen
        </Link>
        <Button variant="ghost" onClick={onAddMore} className="w-full">
          Weitere Spieler hinzufügen
        </Button>
      </div>
    </div>
  );
}
