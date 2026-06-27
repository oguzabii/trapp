"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { createEvent, initialActionState } from "@/lib/actions";
import type { Event, Team } from "@/lib/types";
import {
  EVENT_TYPE_LABELS,
  EVENT_TYPE_TONES,
  EVENT_TYPES,
} from "@/lib/constants";
import { formatDateLong, formatTime, formatTimeRange } from "@/lib/format";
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
import { CalendarIcon, ClockIcon, MapPinIcon, PlusIcon } from "@/components/icons";

export function EventsScreen({
  upcoming,
  past,
  teams,
  canManage,
}: {
  upcoming: Event[];
  past: Event[];
  teams: Team[];
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);
  const teamName = useMemo(
    () => new Map(teams.map((t) => [t.id, t.name])),
    [teams],
  );

  const hasAny = upcoming.length > 0 || past.length > 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {upcoming.length > 0
            ? `${upcoming.length} kommende ${upcoming.length === 1 ? "Termin" : "Termine"}`
            : "Keine kommenden Termine"}
        </p>
        {canManage && !open && (
          <Button onClick={() => setOpen(true)}>
            <PlusIcon className="h-5 w-5" />
            Termin erstellen
          </Button>
        )}
      </div>

      {open && (
        <FormCard
          title="Neuer Termin"
          description="Training, Spiel, Turnier, Sitzung oder Lager."
          onClose={() => setOpen(false)}
        >
          <EventForm teams={teams} onDone={() => setOpen(false)} />
        </FormCard>
      )}

      {hasAny ? (
        <div className="space-y-6">
          {upcoming.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-700">Kommend</h2>
              <div className="space-y-3">
                {upcoming.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    teamName={teamName.get(event.team_id)}
                  />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-700">
                Vergangen
              </h2>
              <div className="space-y-3 opacity-80">
                {past.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    teamName={teamName.get(event.team_id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        !open && (
          <EmptyState
            icon={<CalendarIcon className="h-6 w-6" />}
            title="Noch keine Termine"
            description="Plane Trainings, Spiele und Anlässe. Alle im Team sehen sofort, wann und wo es losgeht."
            action={
              canManage ? (
                <Button onClick={() => setOpen(true)}>
                  <PlusIcon className="h-5 w-5" />
                  Ersten Termin erstellen
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </div>
  );
}

function EventCard({
  event,
  teamName,
}: {
  event: Event;
  teamName?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {formatDateLong(event.event_date)}
          </p>
          <h3 className="mt-0.5 truncate font-semibold text-slate-900">
            {event.title}
          </h3>
          {teamName && (
            <p className="mt-0.5 text-sm text-slate-500">{teamName}</p>
          )}
        </div>
        <Badge tone={EVENT_TYPE_TONES[event.type]}>
          {EVENT_TYPE_LABELS[event.type]}
        </Badge>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        {(event.start_time || event.end_time) && (
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-4 w-4 text-slate-400" />
            {formatTimeRange(event.start_time, event.end_time)}
          </span>
        )}
        {event.meet_time && (
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-4 w-4 text-slate-400" />
            Besammlung {formatTime(event.meet_time)}
          </span>
        )}
        {event.location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon className="h-4 w-4 text-slate-400" />
            {event.location}
          </span>
        )}
      </div>
      {event.notes && (
        <p className="mt-2 text-sm text-slate-500">{event.notes}</p>
      )}
    </Card>
  );
}

function EventForm({ teams, onDone }: { teams: Team[]; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(
    createEvent,
    initialActionState,
  );
  const [teamId, setTeamId] = useState(teams[0]?.id ?? "");
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  if (teams.length === 0) {
    return (
      <PrerequisiteNotice href="/app/teams" linkLabel="Team erstellen →">
        Erstelle zuerst ein Team, dann kannst du Termine planen.
      </PrerequisiteNotice>
    );
  }

  const clubId = teams.find((t) => t.id === teamId)?.club_id ?? "";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="club_id" value={clubId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Team" htmlFor="team_id">
          <Select
            id="team_id"
            name="team_id"
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            required
          >
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Art" htmlFor="type">
          <Select id="type" name="type" defaultValue="training">
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Titel" htmlFor="title">
        <Input id="title" name="title" placeholder="z. B. Training Halle / Auswärtsspiel" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Datum" htmlFor="event_date">
          <Input id="event_date" name="event_date" type="date" required />
        </Field>
        <Field label="Besammlung" htmlFor="meet_time" optional>
          <Input id="meet_time" name="meet_time" type="time" />
        </Field>
        <Field label="Beginn" htmlFor="start_time" optional>
          <Input id="start_time" name="start_time" type="time" />
        </Field>
        <Field label="Ende" htmlFor="end_time" optional>
          <Input id="end_time" name="end_time" type="time" />
        </Field>
      </div>
      <Field label="Ort" htmlFor="location" optional>
        <Input id="location" name="location" placeholder="z. B. Sporthalle Wiesental" />
      </Field>
      <Field label="Notizen" htmlFor="notes" optional>
        <Textarea id="notes" name="notes" placeholder="Material, Treffpunkt, Hinweise …" />
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Termin erstellen</SubmitButton>
      </div>
    </form>
  );
}
