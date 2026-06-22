import Link from "next/link";
import { cn } from "@/lib/cn";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { XIcon } from "@/components/icons";
import type { ActionState } from "@/lib/actions";

/** Shown inside a form when a required parent record does not exist yet. */
export function PrerequisiteNotice({
  children,
  href,
  linkLabel,
}: {
  children: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
      {children}
      {href && linkLabel && (
        <Link
          href={href}
          className="ml-1 font-medium text-brand-700 hover:underline"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function FormCard({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-slate-500">{description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Schliessen"
          className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>
      {children}
    </Card>
  );
}

const FEEDBACK_TONES = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-red-200 bg-red-50 text-red-800",
  info: "border-sky-200 bg-sky-50 text-sky-800",
} as const;

export function FormFeedback({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;
  const tone =
    state.status === "success"
      ? "success"
      : state.status === "not_configured"
        ? "info"
        : "error";
  return (
    <p
      role="status"
      className={cn(
        "rounded-xl border px-3 py-2 text-sm",
        FEEDBACK_TONES[tone],
      )}
    >
      {state.message}
    </p>
  );
}

export function SubmitButton({
  pending,
  children = "Speichern",
  className,
}: {
  pending: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={buttonClasses("primary", "md", className)}
    >
      {pending && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="3"
            className="opacity-25"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )}
      {pending ? "Wird gespeichert…" : children}
    </button>
  );
}
