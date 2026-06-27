"use client";

import { useActionState, useEffect, useState } from "react";
import { createClub, initialActionState } from "@/lib/actions";
import type { Club } from "@/lib/types";
import { SWISS_CANTONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select } from "@/components/ui/form";
import { FormCard, FormFeedback, SubmitButton } from "@/components/app/form-kit";
import { PlusIcon, ShieldIcon } from "@/components/icons";

export function ClubSettings({
  clubs,
  canManage,
}: {
  clubs: Club[];
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Vereine</h2>
        {canManage && !open && clubs.length > 0 && (
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            <PlusIcon className="h-4 w-4" />
            Verein
          </Button>
        )}
      </div>

      {open && (
        <FormCard
          title="Verein einrichten"
          description="Der Verein ist die oberste Ebene (Mandant). Teams, Termine und Sponsoren gehören dazu."
          onClose={() => setOpen(false)}
        >
          <ClubForm onDone={() => setOpen(false)} />
        </FormCard>
      )}

      {clubs.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {clubs.map((club) => (
            <Card key={club.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-900">{club.name}</h3>
                {club.canton && <Badge tone="brand">{club.canton}</Badge>}
              </div>
              <div className="mt-2 space-y-0.5 text-sm text-slate-500">
                {club.sport && <p>{club.sport}</p>}
                {club.city && <p>{club.city}</p>}
                {club.contact_email && <p>{club.contact_email}</p>}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        !open && (
          <EmptyState
            icon={<ShieldIcon className="h-6 w-6" />}
            title="Noch kein Verein"
            description="Richte deinen Verein ein, um Teams, Termine, Absenzen und Sponsoren zu organisieren."
            action={
              canManage ? (
                <Button onClick={() => setOpen(true)}>
                  <PlusIcon className="h-5 w-5" />
                  Verein einrichten
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </div>
  );
}

function ClubForm({ onDone }: { onDone: () => void }) {
  const [state, formAction, pending] = useActionState(
    createClub,
    initialActionState,
  );
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Vereinsname" htmlFor="name">
        <Input id="name" name="name" placeholder="z. B. FC Beispielstadt" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sportart" htmlFor="sport" optional>
          <Input id="sport" name="sport" placeholder="z. B. Fussball" />
        </Field>
        <Field label="Ort" htmlFor="city" optional>
          <Input id="city" name="city" />
        </Field>
        <Field label="Kanton" htmlFor="canton" optional>
          <Select id="canton" name="canton" defaultValue="">
            <option value="">—</option>
            {SWISS_CANTONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Kontakt E-Mail" htmlFor="contact_email" optional>
          <Input id="contact_email" name="contact_email" type="email" />
        </Field>
      </div>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Verein erstellen</SubmitButton>
      </div>
    </form>
  );
}
