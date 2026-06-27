"use client";

import { useRouter } from "next/navigation";
import { useActionState, useMemo, useState } from "react";
import { initialActionState, saveAttendance } from "@/lib/actions";
import type { AttendanceRecord, AttendanceStatus, Event, TeamMember } from "@/lib/types";
import {
  ATTENDANCE_INPUT_STATUSES,
  ATTENDANCE_STATUS_LABELS,
  type Tone,
} from "@/lib/constants";
import { formatDateLong, memberDisplayName } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { FormFeedback, PrerequisiteNotice, SubmitButton } from "@/components/app/form-kit";

const ACTIVE_TONE: Record<Tone, string> = {
  neutral: "bg-slate-600 text-white",
  brand: "bg-brand-600 text-white",
  success: "bg-emerald-600 text-white",
  info: "bg-sky-600 text-white",
  warning: "bg-amber-500 text-white",
  danger: "bg-red-600 text-white",
  violet: "bg-violet-600 text-white",
};

export function AttendancePicker({
  events,
  selectedId,
  teamName,
}: {
  events: Event[];
  selectedId?: string;
  teamName: Map<string, string>;
}) {
  const router = useRouter();
  return (
    <Select
      aria-label="Termin wählen"
      value={selectedId ?? ""}
      onChange={(e) => {
        const id = e.target.value;
        router.push(id ? `/app/attendance?event=${id}` : "/app/attendance");
      }}
    >
      <option value="">Termin wählen …</option>
      {events.map((event) => (
        <option key={event.id} value={event.id}>
          {formatDateLong(event.event_date)} · {event.title}
          {teamName.get(event.team_id) ? ` (${teamName.get(event.team_id)})` : ""}
        </option>
      ))}
    </Select>
  );
}

export function AttendanceChecklist({
  event,
  members,
  records,
  canRecord,
}: {
  event: Event;
  members: TeamMember[];
  records: AttendanceRecord[];
  canRecord: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveAttendance,
    initialActionState,
  );

  const initial = useMemo(() => {
    const map: Record<string, AttendanceStatus | ""> = {};
    for (const m of members) map[m.id] = "";
    for (const r of records) map[r.team_member_id] = r.status;
    return map;
  }, [members, records]);

  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus | "">>(
    initial,
  );

  if (members.length === 0) {
    return (
      <PrerequisiteNotice
        href={`/app/teams/${event.team_id}`}
        linkLabel="Kader öffnen →"
      >
        Dieses Team hat noch keinen Kader. Füge Personen hinzu, um die
        Anwesenheit zu erfassen.
      </PrerequisiteNotice>
    );
  }

  // Read-only view for members without recording rights (matches RLS).
  if (!canRecord) {
    const recorded = new Map(records.map((r) => [r.team_member_id, r.status]));
    return (
      <Card className="divide-y divide-slate-100">
        <p className="px-4 py-3 text-sm text-slate-500">
          Nur Trainer:innen und Vereinsadmins können Anwesenheit erfassen.
        </p>
        {members.map((member) => {
          const status = recorded.get(member.id);
          return (
            <div
              key={member.id}
              className="flex items-center justify-between gap-2 px-4 py-3"
            >
              <span className="font-medium text-slate-900">
                {member.jersey_number != null && (
                  <span className="mr-2 text-slate-400">
                    #{member.jersey_number}
                  </span>
                )}
                {memberDisplayName(member)}
              </span>
              {status ? (
                <Badge tone="neutral">{ATTENDANCE_STATUS_LABELS[status]}</Badge>
              ) : (
                <span className="text-sm text-slate-400">—</span>
              )}
            </div>
          );
        })}
      </Card>
    );
  }

  const setAll = (value: AttendanceStatus | "") => {
    const next: Record<string, AttendanceStatus | ""> = {};
    for (const m of members) next[m.id] = value;
    setStatuses(next);
  };

  const counts = members.reduce(
    (acc, m) => {
      const s = statuses[m.id];
      if (s) acc.set += 1;
      return acc;
    },
    { set: 0 },
  );
  const open = members.length - counts.set;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="event_id" value={event.id} />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setAll("present")}>
          Alle anwesend
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setAll("")}>
          Zurücksetzen
        </Button>
        <span className="ml-auto text-sm text-slate-500">
          {open === 0 ? "Alle erfasst" : `${open} offen`}
        </span>
      </div>

      <Card className="divide-y divide-slate-100">
        {members.map((member) => (
          <div key={member.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-900">
                {member.jersey_number != null && (
                  <span className="mr-2 text-slate-400">
                    #{member.jersey_number}
                  </span>
                )}
                {memberDisplayName(member)}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ATTENDANCE_INPUT_STATUSES.map((opt) => {
                const active = statuses[member.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setStatuses((prev) => ({
                        ...prev,
                        [member.id]: active ? "" : opt.value,
                      }))
                    }
                    className={cn(
                      "h-9 rounded-lg px-3 text-xs font-medium ring-1 ring-inset transition-colors",
                      active
                        ? `${ACTIVE_TONE[opt.tone ?? "neutral"]} ring-transparent`
                        : "bg-white text-slate-600 ring-slate-300 hover:bg-slate-50",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {statuses[member.id] && (
              <input
                type="hidden"
                name={`status:${member.id}`}
                value={statuses[member.id]}
              />
            )}
          </div>
        ))}
      </Card>

      <FormFeedback state={state} />

      <div className="flex items-center justify-between">
        <AttendanceSummary statuses={statuses} />
        <SubmitButton pending={pending}>Anwesenheit speichern</SubmitButton>
      </div>
    </form>
  );
}

function AttendanceSummary({
  statuses,
}: {
  statuses: Record<string, AttendanceStatus | "">;
}) {
  const counts: Partial<Record<AttendanceStatus, number>> = {};
  for (const value of Object.values(statuses)) {
    if (value) counts[value] = (counts[value] ?? 0) + 1;
  }
  const entries = ATTENDANCE_INPUT_STATUSES.filter((s) => counts[s.value]);
  if (entries.length === 0) return <div className="text-sm text-slate-400">—</div>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map((s) => (
        <Badge key={s.value} tone={s.tone}>
          {ATTENDANCE_STATUS_LABELS[s.value]}: {counts[s.value]}
        </Badge>
      ))}
    </div>
  );
}
