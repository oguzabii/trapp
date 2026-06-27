"use client";

import { useActionState, useEffect, useState } from "react";
import { createClub, initialActionState } from "@/lib/actions";
import { Field, Input, Textarea } from "@/components/ui/form";
import { FormFeedback, SubmitButton } from "@/components/app/form-kit";

export function CreateClubStep({
  onCreated,
}: {
  onCreated: (club: { id: string; name: string }) => void;
}) {
  const [state, formAction, pending] = useActionState(
    createClub,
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
      <Field label="Vereinsname" htmlFor="name">
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="z. B. FC Beispielstadt"
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sportart" htmlFor="sport">
          <Input id="sport" name="sport" defaultValue="football" />
        </Field>
        <Field label="Ort" htmlFor="city" optional>
          <Input id="city" name="city" placeholder="z. B. Bern" />
        </Field>
      </div>
      <Field label="Land" htmlFor="country">
        <Input id="country" name="country" defaultValue="CH" />
      </Field>
      <Field label="Beschreibung" htmlFor="description" optional>
        <Textarea id="description" name="description" />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton pending={pending} className="w-full">
        Verein erstellen
      </SubmitButton>
    </form>
  );
}
