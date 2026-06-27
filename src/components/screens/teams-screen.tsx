"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { createTeam, initialActionState } from "@/lib/actions";
import type { Club, Team } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import {
  FormCard,
  FormFeedback,
  PrerequisiteNotice,
  SubmitButton,
} from "@/components/app/form-kit";
import { PlusIcon, UsersIcon } from "@/components/icons";

export function TeamsScreen({
  teams,
  clubs,
  canManage,
}: {
  teams: Team[];
  clubs: Club[];
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {teams.length === 0
            ? "Noch keine Teams"
            : `${teams.length} ${teams.length === 1 ? "Team" : "Teams"}`}
        </p>
        {canManage && !open && (
          <Button onClick={() => setOpen(true)}>
            <PlusIcon className="h-5 w-5" />
            Team erstellen
          </Button>
        )}
      </div>

      {open && (
        <FormCard
          title="Neues Team"
          description="Lege eine Mannschaft, Riege oder Gruppe an."
          onClose={() => setOpen(false)}
        >
          <TeamForm clubs={clubs} onDone={() => setOpen(false)} />
        </FormCard>
      )}

      {teams.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {teams.map((team) => (
            <Link key={team.id} href={`/app/teams/${team.id}`} className="block">
              <Card className="p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/30">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{team.name}</h3>
                  {team.season && <Badge tone="brand">{team.season}</Badge>}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {team.sport && <Badge>{team.sport}</Badge>}
                  {team.age_group && (
                    <Badge tone="info">{team.age_group}</Badge>
                  )}
                </div>
                {team.description && (
                  <p className="mt-3 text-sm text-slate-500">
                    {team.description}
                  </p>
                )}
                <p className="mt-3 text-sm font-medium text-brand-700">
                  Kader & Details →
                </p>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        !open && (
          <EmptyState
            icon={<UsersIcon className="h-6 w-6" />}
            title="Noch keine Teams"
            description="Teams bündeln Spieler:innen, Trainer:innen und Termine. Erstelle dein erstes Team, um loszulegen."
            action={
              canManage ? (
                <Button onClick={() => setOpen(true)}>
                  <PlusIcon className="h-5 w-5" />
                  Erstes Team erstellen
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </div>
  );
}

function TeamForm({ clubs, onDone }: { clubs: Club[]; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(
    createTeam,
    initialActionState,
  );
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  if (clubs.length === 0) {
    return (
      <PrerequisiteNotice href="/app/settings" linkLabel="Verein einrichten →">
        Erstelle zuerst einen Verein, dann kannst du Teams anlegen.
      </PrerequisiteNotice>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Verein" htmlFor="club_id">
        <Select id="club_id" name="club_id" defaultValue={clubs[0]?.id} required>
          {clubs.map((club) => (
            <option key={club.id} value={club.id}>
              {club.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Teamname" htmlFor="name">
        <Input id="name" name="name" placeholder="z. B. Herren 1, Junioren D" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sportart" htmlFor="sport" optional>
          <Input id="sport" name="sport" placeholder="z. B. Fussball" />
        </Field>
        <Field label="Altersklasse" htmlFor="age_group" optional>
          <Input id="age_group" name="age_group" placeholder="z. B. U15" />
        </Field>
      </div>
      <Field label="Saison" htmlFor="season" optional>
        <Input id="season" name="season" placeholder="z. B. 2025/26" />
      </Field>
      <Field label="Beschreibung" htmlFor="description" optional>
        <Textarea id="description" name="description" />
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Team erstellen</SubmitButton>
      </div>
    </form>
  );
}
