"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createTeamMember,
  initialActionState,
  type ActionState,
} from "@/lib/actions";
import { USER_ROLE_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { FormFeedback, SubmitButton } from "@/components/app/form-kit";

const ROSTER_ROLES = ["player", "coach", "assistant_coach"] as const;

export function AddRosterStep({
  teamId,
  count,
  onAdded,
  onNext,
}: {
  teamId: string;
  count: number;
  onAdded: () => void;
  onNext: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createTeamMember,
    initialActionState,
  );
  const [formKey, setFormKey] = useState(0);
  const handled = useRef<ActionState | null>(null);

  useEffect(() => {
    if (state.status === "success" && handled.current !== state) {
      handled.current = state;
      onAdded();
      setFormKey((k) => k + 1); // remount form → clears inputs for the next person
    }
  }, [state, onAdded]);

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500">
        Füge Spieler:innen hinzu. Du kannst das jederzeit später ergänzen –
        Eltern/Guardians folgen in einem nächsten Schritt.
      </p>

      <form key={formKey} action={formAction} className="space-y-4">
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
              {ROSTER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {USER_ROLE_LABELS[r]}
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
        <Field label="Geburtsdatum" htmlFor="date_of_birth" optional>
          <Input id="date_of_birth" name="date_of_birth" type="date" />
        </Field>
        <FormFeedback state={state} />
        <SubmitButton pending={pending} className="w-full">
          Person hinzufügen
        </SubmitButton>
      </form>

      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-sm font-medium text-slate-600">
          {count === 0
            ? "Noch niemand im Kader"
            : `${count} ${count === 1 ? "Person" : "Personen"} hinzugefügt`}
        </span>
        <Button onClick={onNext}>{count === 0 ? "Überspringen" : "Weiter"}</Button>
      </div>
    </div>
  );
}
