"use client";

import { useActionState, useEffect, useState } from "react";
import { createTeamMember, initialActionState } from "@/lib/actions";
import type { TeamMember } from "@/lib/types";
import { USER_ROLE_LABELS } from "@/lib/constants";
import { memberDisplayName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select } from "@/components/ui/form";
import { FormCard, FormFeedback, SubmitButton } from "@/components/app/form-kit";
import { PlusIcon, UsersIcon } from "@/components/icons";

const ROSTER_ROLES = ["player", "coach", "assistant_coach"] as const;

export function TeamDetailScreen({
  teamId,
  members,
}: {
  teamId: string;
  members: TeamMember[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {members.length === 0
            ? "Kader ist leer"
            : `${members.length} im Kader`}
        </p>
        {!open && (
          <Button onClick={() => setOpen(true)}>
            <PlusIcon className="h-5 w-5" />
            Person hinzufügen
          </Button>
        )}
      </div>

      {open && (
        <FormCard
          title="Person zum Kader hinzufügen"
          description="Spieler:innen ohne eigenes Login werden als verwaltete Mitglieder geführt."
          onClose={() => setOpen(false)}
        >
          <MemberForm teamId={teamId} onDone={() => setOpen(false)} />
        </FormCard>
      )}

      {members.length > 0 ? (
        <Card className="divide-y divide-slate-100">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                {member.jersey_number != null && (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-700">
                    {member.jersey_number}
                  </span>
                )}
                <div>
                  <p className="font-medium text-slate-900">
                    {memberDisplayName(member)}
                  </p>
                  {member.birth_year && (
                    <p className="text-xs text-slate-500">
                      Jahrgang {member.birth_year}
                    </p>
                  )}
                </div>
              </div>
              <Badge tone={member.role === "player" ? "neutral" : "brand"}>
                {USER_ROLE_LABELS[member.role]}
              </Badge>
            </div>
          ))}
        </Card>
      ) : (
        !open && (
          <EmptyState
            icon={<UsersIcon className="h-6 w-6" />}
            title="Noch niemand im Kader"
            description="Füge Spieler:innen und Trainer:innen hinzu. Sie erscheinen dann in Anwesenheit und Absenzen."
            action={
              <Button onClick={() => setOpen(true)}>
                <PlusIcon className="h-5 w-5" />
                Erste Person hinzufügen
              </Button>
            }
          />
        )
      )}
    </div>
  );
}

function MemberForm({
  teamId,
  onDone,
}: {
  teamId: string;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createTeamMember,
    initialActionState,
  );
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="team_id" value={teamId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Vorname" htmlFor="first_name">
          <Input id="first_name" name="first_name" required />
        </Field>
        <Field label="Nachname" htmlFor="last_name" optional>
          <Input id="last_name" name="last_name" />
        </Field>
        <Field label="Rolle" htmlFor="role">
          <Select id="role" name="role" defaultValue="player">
            {ROSTER_ROLES.map((role) => (
              <option key={role} value={role}>
                {USER_ROLE_LABELS[role]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Rückennummer" htmlFor="jersey_number" optional>
          <Input
            id="jersey_number"
            name="jersey_number"
            type="number"
            min={0}
            inputMode="numeric"
          />
        </Field>
      </div>
      <Field label="Jahrgang" htmlFor="birth_year" optional>
        <Input
          id="birth_year"
          name="birth_year"
          type="number"
          min={1900}
          max={2100}
          inputMode="numeric"
          placeholder="z. B. 2012"
        />
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Hinzufügen</SubmitButton>
      </div>
    </form>
  );
}
