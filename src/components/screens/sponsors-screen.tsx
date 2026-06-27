"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import {
  createSponsor,
  createSponsorPlacement,
  initialActionState,
} from "@/lib/actions";
import type {
  Club,
  Event,
  Sponsor,
  SponsorLevel,
  SponsorPlacement,
  Team,
} from "@/lib/types";
import {
  SPONSOR_CATEGORIES,
  SPONSOR_CATEGORY_LABELS,
  SPONSOR_LEVEL_LABELS,
  SPONSOR_LEVELS,
} from "@/lib/constants";
import { initials } from "@/lib/format";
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
import { HeartIcon, PlusIcon } from "@/components/icons";

type Mode = "none" | "sponsor" | "placement";

export function SponsorsScreen({
  sponsors,
  placements,
  clubs,
  teams,
  events,
  canManage,
}: {
  sponsors: Sponsor[];
  placements: SponsorPlacement[];
  clubs: Club[];
  teams: Team[];
  events: Event[];
  canManage: boolean;
}) {
  const [mode, setMode] = useState<Mode>("none");
  const sponsorName = useMemo(
    () => new Map(sponsors.map((s) => [s.id, s.name])),
    [sponsors],
  );
  const teamName = useMemo(
    () => new Map(teams.map((t) => [t.id, t.name])),
    [teams],
  );
  const eventTitle = useMemo(
    () => new Map(events.map((e) => [e.id, e.title])),
    [events],
  );

  function placementScope(p: SponsorPlacement): string {
    if (p.level === "team") return teamName.get(p.team_id ?? "") ?? "Team";
    if (p.level === "event") return eventTitle.get(p.event_id ?? "") ?? "Termin";
    if (p.level === "category")
      return p.category ? SPONSOR_CATEGORY_LABELS[p.category] : "Kategorie";
    return "Ganzer Verein";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">
          {sponsors.length === 0
            ? "Noch keine Sponsoren"
            : `${sponsors.length} ${sponsors.length === 1 ? "Sponsor" : "Sponsoren"}`}
        </p>
        {canManage && mode === "none" && (
          <div className="flex gap-2">
            {sponsors.length > 0 && (
              <Button variant="secondary" onClick={() => setMode("placement")}>
                Platzierung
              </Button>
            )}
            <Button onClick={() => setMode("sponsor")}>
              <PlusIcon className="h-5 w-5" />
              Sponsor hinzufügen
            </Button>
          </div>
        )}
      </div>

      {mode === "sponsor" && (
        <FormCard
          title="Sponsor hinzufügen"
          description="Lokale Partner, die den Verein unterstützen."
          onClose={() => setMode("none")}
        >
          <SponsorForm clubs={clubs} onDone={() => setMode("none")} />
        </FormCard>
      )}

      {mode === "placement" && (
        <FormCard
          title="Platzierung hinzufügen"
          description="Wo soll der Sponsor sichtbar sein?"
          onClose={() => setMode("none")}
        >
          <PlacementForm
            sponsors={sponsors}
            teams={teams}
            events={events}
            onDone={() => setMode("none")}
          />
        </FormCard>
      )}

      {sponsors.length > 0 ? (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-700">
              Sponsorentafel
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sponsors.map((sponsor) => (
                <Card key={sponsor.id} className="flex flex-col p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">
                      {initials(sponsor.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {sponsor.name}
                      </p>
                      <Badge>{SPONSOR_CATEGORY_LABELS[sponsor.category]}</Badge>
                    </div>
                  </div>
                  {sponsor.description && (
                    <p className="mt-3 text-sm text-slate-500">
                      {sponsor.description}
                    </p>
                  )}
                  {sponsor.website_url && (
                    <a
                      href={sponsor.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 text-sm font-medium text-brand-700 hover:underline"
                    >
                      Website →
                    </a>
                  )}
                </Card>
              ))}
            </div>
          </section>

          {placements.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-700">
                Platzierungen
              </h2>
              <Card className="divide-y divide-slate-100">
                {placements.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {sponsorName.get(p.sponsor_id) ?? "Sponsor"}
                      </p>
                      <p className="text-sm text-slate-500">
                        {placementScope(p)}
                      </p>
                    </div>
                    <Badge tone="brand">{SPONSOR_LEVEL_LABELS[p.level]}</Badge>
                  </div>
                ))}
              </Card>
            </section>
          )}
        </div>
      ) : (
        mode === "none" && (
          <EmptyState
            icon={<HeartIcon className="h-6 w-6" />}
            title="Sponsorentafel ist leer"
            description="Sponsoren ermöglichen die kostenlose Nutzung von TRAPP. Füge lokale Partner hinzu und platziere sie im Verein, bei Teams oder Anlässen."
            action={
              canManage ? (
                <Button onClick={() => setMode("sponsor")}>
                  <PlusIcon className="h-5 w-5" />
                  Ersten Sponsor hinzufügen
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </div>
  );
}

function SponsorForm({ clubs, onDone }: { clubs: Club[]; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(
    createSponsor,
    initialActionState,
  );
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  if (clubs.length === 0) {
    return (
      <PrerequisiteNotice href="/app/settings" linkLabel="Verein einrichten →">
        Erstelle zuerst einen Verein, dann kannst du Sponsoren hinzufügen.
      </PrerequisiteNotice>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Verein" htmlFor="club_id">
          <Select id="club_id" name="club_id" defaultValue={clubs[0]?.id} required>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Kategorie" htmlFor="category">
          <Select id="category" name="category" defaultValue="lokalunternehmen">
            {SPONSOR_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Name" htmlFor="name">
        <Input id="name" name="name" placeholder="z. B. Garage Müller AG" required />
      </Field>
      <Field label="Website" htmlFor="website_url" optional>
        <Input
          id="website_url"
          name="website_url"
          type="url"
          placeholder="https://…"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kontaktperson" htmlFor="contact_name" optional>
          <Input id="contact_name" name="contact_name" />
        </Field>
        <Field label="Kontakt E-Mail" htmlFor="contact_email" optional>
          <Input id="contact_email" name="contact_email" type="email" />
        </Field>
      </div>
      <Field label="Beschreibung" htmlFor="description" optional>
        <Textarea id="description" name="description" />
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Sponsor speichern</SubmitButton>
      </div>
    </form>
  );
}

function PlacementForm({
  sponsors,
  teams,
  events,
  onDone,
}: {
  sponsors: Sponsor[];
  teams: Team[];
  events: Event[];
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createSponsorPlacement,
    initialActionState,
  );
  const [sponsorId, setSponsorId] = useState(sponsors[0]?.id ?? "");
  const [level, setLevel] = useState<SponsorLevel>("club");
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  const clubId = sponsors.find((s) => s.id === sponsorId)?.club_id ?? "";
  const clubTeams = teams.filter((t) => t.club_id === clubId);
  const clubTeamIds = new Set(clubTeams.map((t) => t.id));
  const clubEvents = events.filter((e) => clubTeamIds.has(e.team_id));

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="club_id" value={clubId} />
      <Field label="Sponsor" htmlFor="sponsor_id">
        <Select
          id="sponsor_id"
          name="sponsor_id"
          value={sponsorId}
          onChange={(e) => setSponsorId(e.target.value)}
          required
        >
          {sponsors.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Ebene" htmlFor="level">
        <Select
          id="level"
          name="level"
          value={level}
          onChange={(e) => setLevel(e.target.value as SponsorLevel)}
        >
          {SPONSOR_LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label} — {l.description}
            </option>
          ))}
        </Select>
      </Field>

      {level === "team" && (
        <Field label="Team" htmlFor="team_id">
          <Select id="team_id" name="team_id" defaultValue="">
            <option value="" disabled>
              Team wählen …
            </option>
            {clubTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {level === "event" && (
        <Field label="Termin" htmlFor="event_id">
          <Select id="event_id" name="event_id" defaultValue="">
            <option value="" disabled>
              Termin wählen …
            </option>
            {clubEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {level === "category" && (
        <Field label="Kategorie" htmlFor="category">
          <Select id="category" name="category" defaultValue="lokalunternehmen">
            {SPONSOR_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
      )}

      <Field label="Reihenfolge" htmlFor="priority" optional hint="Höher = weiter oben">
        <Input
          id="priority"
          name="priority"
          type="number"
          defaultValue={0}
          inputMode="numeric"
        />
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Platzierung speichern</SubmitButton>
      </div>
    </form>
  );
}
