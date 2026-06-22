/**
 * Deterministic Swiss-German formatting helpers.
 *
 * We avoid `Intl` + runtime time zones for date-only values to prevent
 * off-by-one-day bugs and SSR/CSR hydration mismatches.
 */

const WEEKDAYS_SHORT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"] as const;
const MONTHS = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
] as const;

function parseDateParts(isoDate: string): [number, number, number] | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** "2026-06-22" → "22.06.2026" */
export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const parts = parseDateParts(isoDate);
  if (!parts) return isoDate;
  const [y, m, d] = parts;
  return `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`;
}

/** "2026-06-22" → "Mo, 22. Juni 2026" */
export function formatDateLong(isoDate: string | null | undefined): string {
  if (!isoDate) return "";
  const parts = parseDateParts(isoDate);
  if (!parts) return isoDate;
  const [y, m, d] = parts;
  const weekday = WEEKDAYS_SHORT[new Date(y, m - 1, d).getDay()];
  return `${weekday}, ${d}. ${MONTHS[m - 1]} ${y}`;
}

/** "18:30:00" → "18:30" */
export function formatTime(time: string | null | undefined): string {
  if (!time) return "";
  return time.slice(0, 5);
}

/** Compact time range, e.g. "18:30–20:00" or "18:30". */
export function formatTimeRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  const s = formatTime(start);
  const e = formatTime(end);
  if (s && e) return `${s}–${e}`;
  return s || e;
}

/** Date range for absences: single day or "22.06.2026 – 26.06.2026". */
export function formatDateRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  const s = formatDate(start);
  if (!end || end === start) return s;
  return `${s} – ${formatDate(end)}`;
}

/** 0.732 → "73 %" (Swiss spacing). */
export function formatPercent(ratio: number, fractionDigits = 0): string {
  if (!Number.isFinite(ratio)) return "–";
  return `${(ratio * 100).toFixed(fractionDigits)} %`;
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function memberDisplayName(member: {
  first_name: string | null;
  last_name: string | null;
}): string {
  const name = [member.first_name, member.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();
  return name || "Unbenannt";
}
