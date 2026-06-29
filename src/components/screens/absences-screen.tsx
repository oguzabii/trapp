"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { createAbsence, initialActionState } from "@/lib/actions";
import type { Absence, Event, Team, TeamMember } from "@/lib/types";
import { ABSENCE_REASON_LABELS, ABSENCE_REASONS } from "@/lib/constants";
import { formatDateRange, memberDisplayName } from "@/lib/format";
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
import { PlusIcon, UserMinusIcon } from "@/components/icons";

export function AbsencesScreen({
  absences,
  members,
  teams,
  events,
  canManage = true,
}: {
  absences: Absence[];
  members: TeamMember[];
  teams: Team[];
  events: Event[];
  /** Read-only when false (e.g. Preview-Modus). Defaults to true. */
  canManage?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const memberName = useMemo(
    () => new Map(members.map((m) => [m.id, memberDisplayName(m)])),
    [members],
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {absences.length === 0
            ? "Keine Absenzen erfasst"
            : `${absences.length} ${absences.length === 1 ? "Absenz" : "Absenzen"}`}
        </p>
        {canManage && !open && (
          <Button onClick={() => setOpen(true)}>
            <PlusIcon className="h-5 w-5" />
            Absenz erfassen
          </Button>
        )}
      </div>

      {open && (
        <FormCard
          title="Absenz erfassen"
          description="Privatsphäre-freundlich: Grund als Kategorie, Notiz optional."
          onClose={() => setOpen(false)}
        >
          <AbsenceForm
            members={members}
            teams={teams}
            events={events}
            onDone={() => setOpen(false)}
          />
        </FormCard>
      )}

      {absences.length > 0 ? (
        <Card className="divide-y divide-slate-100">
          {absences.map((absence) => (
            <div key={absence.id} className="px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-slate-900">
                  {memberName.get(absence.team_member_id) ?? "Unbekannt"}
                </p>
                <Badge tone="info">
                  {ABSENCE_REASON_LABELS[absence.reason]}
                </Badge>
              </div>
              <p className="mt-0.5 text-sm text-slate-500">
                {formatDateRange(absence.start_date, absence.end_date)}
              </p>
              {absence.note && (
                <p className="mt-1 text-sm text-slate-600">{absence.note}</p>
              )}
            </div>
          ))}
        </Card>
      ) : (
        !open && (
          <EmptyState
            icon={<UserMinusIcon className="h-6 w-6" />}
            title="Keine Absenzen"
            description="Erfasse Abmeldungen für Training oder Spiel. Trainer:innen sehen sofort, wer fehlt – ohne private Details."
            action={
              canManage ? (
                <Button onClick={() => setOpen(true)}>
                  <PlusIcon className="h-5 w-5" />
                  Erste Absenz erfassen
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </div>
  );
}

function AbsenceForm({
  members,
  teams,
  events,
  onDone,
}: {
  members: TeamMember[];
  teams: Team[];
  events: Event[];
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createAbsence,
    initialActionState,
  );
  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  if (members.length === 0) {
    return (
      <PrerequisiteNotice href="/app/teams" linkLabel="Kader aufbauen →">
        Füge zuerst Personen zu einem Team hinzu, dann kannst du Absenzen
        erfassen.
      </PrerequisiteNotice>
    );
  }

  const teamsById = new Map(teams.map((t) => [t.id, t]));
  const selectedMember = members.find((m) => m.id === memberId);
  const teamId = selectedMember?.team_id ?? "";
  const clubId = teamId ? (teamsById.get(teamId)?.club_id ?? "") : "";
  const teamEvents = events.filter((e) => e.team_id === teamId);

  // Group member options by team for a clearer picker.
  const grouped = teams
    .map((team) => ({
      team,
      members: members.filter((m) => m.team_id === team.id),
    }))
    .filter((g) => g.members.length > 0);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="team_id" value={teamId} />
      <input type="hidden" name="club_id" value={clubId} />
      <Field label="Person" htmlFor="team_member_id">
        <Select
          id="team_member_id"
          name="team_member_id"
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          required
        >
          {grouped.map((g) => (
            <optgroup key={g.team.id} label={g.team.name}>
              {g.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {memberDisplayName(m)}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </Field>
      <Field label="Grund" htmlFor="reason">
        <Select id="reason" name="reason" defaultValue="krankheit">
          {ABSENCE_REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Von" htmlFor="start_date">
          <Input id="start_date" name="start_date" type="date" required />
        </Field>
        <Field label="Bis" htmlFor="end_date" optional hint="Leer = nur ein Tag">
          <Input id="end_date" name="end_date" type="date" />
        </Field>
      </div>
      {teamEvents.length > 0 && (
        <Field label="Betrifft Termin" htmlFor="event_id" optional>
          <Select id="event_id" name="event_id" defaultValue="">
            <option value="">Kein bestimmter Termin</option>
            {teamEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Field
        label="Notiz"
        htmlFor="note"
        optional
        hint="Optional. Bitte keine medizinischen Details erfassen."
      >
        <Textarea id="note" name="note" />
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Absenz speichern</SubmitButton>
      </div>
    </form>
  );
}
