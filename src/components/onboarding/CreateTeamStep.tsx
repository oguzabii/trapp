"use client";

import { useActionState, useEffect, useState } from "react";
import { createTeam, initialActionState } from "@/lib/actions";
import { Field, Input, Textarea } from "@/components/ui/form";
import { FormFeedback, SubmitButton } from "@/components/app/form-kit";

export function CreateTeamStep({
  clubId,
  onCreated,
}: {
  clubId: string;
  onCreated: (team: { id: string; name: string }) => void;
}) {
  const [state, formAction, pending] = useActionState(
    createTeam,
    initialActionState,
  );
  const [name, setName] = useState("");

  useEffect(() => {
    if (state.status === "success" && state.id) {
      onCreated({ id: state.id, name });
    }
  }, [state, onCreated, name]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="club_id" value={clubId} />
      <Field label="Teamname" htmlFor="name">
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="z. B. Herren 1, Junioren D"
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sportart" htmlFor="sport">
          <Input id="sport" name="sport" defaultValue="football" />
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
      <SubmitButton pending={pending} className="w-full">
        Team erstellen
      </SubmitButton>
    </form>
  );
}
