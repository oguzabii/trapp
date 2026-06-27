"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/brand";
import { CreateClubStep } from "./CreateClubStep";
import { CreateTeamStep } from "./CreateTeamStep";
import { AddRosterStep } from "./AddRosterStep";
import { CreateEventStep } from "./CreateEventStep";
import { FinishStep } from "./FinishStep";

type Created = { id: string; name: string };

const STEPS = [
  "Verein erstellen",
  "Erstes Team erstellen",
  "Kader hinzufügen",
  "Erstes Training erstellen",
  "Fertig",
];

export function OnboardingShell() {
  const [step, setStep] = useState(1);
  const [club, setClub] = useState<Created | null>(null);
  const [team, setTeam] = useState<Created | null>(null);
  const [rosterCount, setRosterCount] = useState(0);
  const [event, setEvent] = useState<{ id: string; title: string } | null>(
    null,
  );

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-6 flex flex-col items-center">
        <Logo markClassName="h-9 w-9" />
        <p className="mt-3 text-sm font-medium text-slate-500">
          Schritt {Math.min(step, STEPS.length)} von {STEPS.length} ·{" "}
          {STEPS[step - 1]}
        </p>
        <div className="mt-3 flex w-full max-w-xs gap-1.5">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i < step ? "bg-brand-600" : "bg-slate-200",
              )}
            />
          ))}
        </div>
      </div>

      <Card className="p-6">
        <h1 className="mb-1 text-xl font-bold tracking-tight text-slate-900">
          {STEPS[step - 1]}
        </h1>
        <p className="mb-5 text-sm text-slate-500">{subtitle(step)}</p>

        {step === 1 && (
          <CreateClubStep
            onCreated={(c) => {
              setClub(c);
              setStep(2);
            }}
          />
        )}
        {step === 2 && club && (
          <CreateTeamStep
            clubId={club.id}
            onCreated={(t) => {
              setTeam(t);
              setStep(3);
            }}
          />
        )}
        {step === 3 && team && (
          <AddRosterStep
            teamId={team.id}
            count={rosterCount}
            onAdded={() => setRosterCount((c) => c + 1)}
            onNext={() => setStep(4)}
          />
        )}
        {step === 4 && team && club && (
          <CreateEventStep
            teamId={team.id}
            clubId={club.id}
            onCreated={(e) => {
              setEvent(e);
              setStep(5);
            }}
          />
        )}
        {step === 5 && club && team && (
          <FinishStep
            club={club}
            team={team}
            rosterCount={rosterCount}
            event={event}
            onAddMore={() => setStep(3)}
          />
        )}
      </Card>
    </div>
  );
}

function subtitle(step: number): string {
  switch (step) {
    case 1:
      return "Der Verein ist die oberste Ebene. Teams, Termine und Sponsoren gehören dazu.";
    case 2:
      return "Eine Mannschaft, Riege oder Gruppe in deinem Verein.";
    case 3:
      return "Spieler:innen und Trainer:innen für dieses Team.";
    case 4:
      return "Plane das erste Training – damit du gleich Anwesenheit erfassen kannst.";
    default:
      return "Alles bereit für den Vereinsalltag.";
  }
}
