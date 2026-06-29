"use client";

import { useActionState, useEffect, useState } from "react";
import { createAnnouncement, initialActionState } from "@/lib/actions";
import type {
  Announcement,
  AnnouncementTarget,
  Club,
  Event,
  Team,
} from "@/lib/types";
import {
  ANNOUNCEMENT_PRIORITIES,
  ANNOUNCEMENT_PRIORITY_LABELS,
  ANNOUNCEMENT_PRIORITY_TONES,
  ANNOUNCEMENT_TARGETS,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Banner } from "@/components/ui/banner";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import {
  FormCard,
  FormFeedback,
  PrerequisiteNotice,
  SubmitButton,
} from "@/components/app/form-kit";
import { BellIcon, MegaphoneIcon, PlusIcon } from "@/components/icons";

export function AnnouncementsScreen({
  announcements,
  clubs,
  teams,
  events,
  canManage = true,
}: {
  announcements: Announcement[];
  clubs: Club[];
  teams: Team[];
  events: Event[];
  /** Read-only when false (e.g. Preview-Modus). Defaults to true. */
  canManage?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-5">
      <Banner
        tone="info"
        icon={<BellIcon className="h-5 w-5" />}
        title="Aktuell als In-App-Mitteilung"
      >
        Push-Benachrichtigungen (Web Push / später App) sind vorbereitet und
        folgen in einem nächsten Schritt. Eine Lesebestätigung pro Person ist im
        Datenmodell bereits angelegt.
      </Banner>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {announcements.length === 0
            ? "Keine Mitteilungen"
            : `${announcements.length} ${announcements.length === 1 ? "Mitteilung" : "Mitteilungen"}`}
        </p>
        {canManage && !open && (
          <Button onClick={() => setOpen(true)}>
            <PlusIcon className="h-5 w-5" />
            Mitteilung verfassen
          </Button>
        )}
      </div>

      {open && (
        <FormCard
          title="Neue Mitteilung"
          description="An den ganzen Verein, ein Team oder zu einem Termin."
          onClose={() => setOpen(false)}
        >
          <AnnouncementForm
            clubs={clubs}
            teams={teams}
            events={events}
            onDone={() => setOpen(false)}
          />
        </FormCard>
      )}

      {announcements.length > 0 ? (
        <div className="space-y-3">
          {announcements.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-slate-900">{a.title}</h3>
                <Badge tone={ANNOUNCEMENT_PRIORITY_TONES[a.priority]}>
                  {ANNOUNCEMENT_PRIORITY_LABELS[a.priority]}
                </Badge>
              </div>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-600">
                {a.body}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {a.published_at ? formatDate(a.published_at.slice(0, 10)) : ""}
              </p>
            </Card>
          ))}
        </div>
      ) : (
        !open && (
          <EmptyState
            icon={<MegaphoneIcon className="h-6 w-6" />}
            title="Noch keine Mitteilungen"
            description="Erreiche Eltern, Spieler:innen und das Trainerteam zentral – statt verstreut über mehrere WhatsApp-Gruppen."
            action={
              canManage ? (
                <Button onClick={() => setOpen(true)}>
                  <PlusIcon className="h-5 w-5" />
                  Erste Mitteilung verfassen
                </Button>
              ) : undefined
            }
          />
        )
      )}
    </div>
  );
}

function AnnouncementForm({
  clubs,
  teams,
  events,
  onDone,
}: {
  clubs: Club[];
  teams: Team[];
  events: Event[];
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createAnnouncement,
    initialActionState,
  );
  const [clubId, setClubId] = useState(clubs[0]?.id ?? "");
  const [target, setTarget] = useState<AnnouncementTarget>("club");
  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state.status, onDone]);

  if (clubs.length === 0) {
    return (
      <PrerequisiteNotice href="/app/settings" linkLabel="Verein einrichten →">
        Erstelle zuerst einen Verein, dann kannst du Mitteilungen senden.
      </PrerequisiteNotice>
    );
  }

  const clubTeams = teams.filter((t) => t.club_id === clubId);
  const clubTeamIds = new Set(clubTeams.map((t) => t.id));
  const clubEvents = events.filter((e) => clubTeamIds.has(e.team_id));

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Verein" htmlFor="club_id">
          <Select
            id="club_id"
            name="club_id"
            value={clubId}
            onChange={(e) => setClubId(e.target.value)}
            required
          >
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Empfänger" htmlFor="target">
          <Select
            id="target"
            name="target"
            value={target}
            onChange={(e) => setTarget(e.target.value as AnnouncementTarget)}
          >
            {ANNOUNCEMENT_TARGETS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {target === "team" && (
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
      {target === "event" && (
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

      <Field label="Titel" htmlFor="title">
        <Input id="title" name="title" required />
      </Field>
      <Field label="Inhalt" htmlFor="body">
        <Textarea id="body" name="body" required className="min-h-[120px]" />
      </Field>
      <Field label="Priorität" htmlFor="priority">
        <Select id="priority" name="priority" defaultValue="normal">
          {ANNOUNCEMENT_PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
      </Field>
      <FormFeedback state={state} />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          Abbrechen
        </Button>
        <SubmitButton pending={pending}>Veröffentlichen</SubmitButton>
      </div>
    </form>
  );
}
