"use client";

import { useActionState, useEffect, useState } from "react";
import { createEvent, initialActionState } from "@/lib/actions";
import { Field, Input, Textarea } from "@/components/ui/form";
import { FormFeedback, SubmitButton } from "@/components/app/form-kit";

export function CreateEventStep({
  teamId,
  clubId,
  onCreated,
}: {
  teamId: string;
  clubId: string;
  onCreated: (event: { id: string; title: string }) => void;
}) {
  const [state, formAction, pending] = useActionState(
    createEvent,
    initialActionState,
  );
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (state.status === "success" && state.id) {
      onCreated({ id: state.id, title });
    }
  }, [state, onCreated, title]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="team_id" value={teamId} />
      <input type="hidden" name="club_id" value={clubId} />
      <input type="hidden" name="type" value="training" />
      <Field label="Titel" htmlFor="title">
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="z. B. Training Halle"
          required
        />
      </Field>
      <Field label="Datum" htmlFor="event_date">
        <Input id="event_date" name="event_date" type="date" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Beginn" htmlFor="start_time" optional>
          <Input id="start_time" name="start_time" type="time" />
        </Field>
        <Field label="Ende" htmlFor="end_time" optional>
          <Input id="end_time" name="end_time" type="time" />
        </Field>
      </div>
      <Field label="Ort" htmlFor="location" optional>
        <Input id="location" name="location" placeholder="z. B. Sporthalle" />
      </Field>
      <Field label="Notizen" htmlFor="notes" optional>
        <Textarea id="notes" name="notes" />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton pending={pending} className="w-full">
        Training erstellen
      </SubmitButton>
    </form>
  );
}
