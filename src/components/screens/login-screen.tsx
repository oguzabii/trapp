"use client";

import Link from "next/link";
import { useActionState } from "react";
import { initialAuthState, requestMagicLink } from "@/lib/auth-actions";
import { Logo } from "@/components/brand";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/app/form-kit";
import { CheckIcon, InfoIcon, MailIcon } from "@/components/icons";

export function LoginScreen({ configured }: { configured: boolean }) {
  return (
    <div className="w-full max-w-md">
      <div className="mb-6 flex justify-center">
        <Link href="/" aria-label="TRAPP Startseite">
          <Logo markClassName="h-9 w-9" />
        </Link>
      </div>
      <Card className="p-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Bei TRAPP anmelden
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Die Team-App für Sportvereine.
        </p>
        <div className="mt-5">
          {configured ? <MagicLinkForm /> : <NotConfigured />}
        </div>
      </Card>
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/" className="font-medium text-brand-700 hover:underline">
          ← Zurück zur Startseite
        </Link>
      </p>
    </div>
  );
}

function MagicLinkForm() {
  const [state, formAction, pending] = useActionState(
    requestMagicLink,
    initialAuthState,
  );

  if (state.status === "sent") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center gap-2 text-emerald-800">
          <CheckIcon className="h-5 w-5" />
          <p className="font-semibold">E-Mail unterwegs</p>
        </div>
        <p className="mt-1 text-sm text-emerald-800">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <Field label="E-Mail" htmlFor="email">
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@verein.ch"
          required
        />
      </Field>
      {state.status === "error" && state.message && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {state.message}
        </p>
      )}
      <SubmitButton pending={pending} className="w-full">
        <MailIcon className="h-5 w-5" />
        Magic-Link senden
      </SubmitButton>
      <p className="text-center text-xs text-slate-400">
        Wir senden dir einen einmaligen Anmelde-Link – kein Passwort nötig.
      </p>
    </form>
  );
}

function NotConfigured() {
  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
      <div className="flex items-center gap-2">
        <InfoIcon className="h-5 w-5" />
        <p className="font-semibold">Supabase nicht konfiguriert</p>
      </div>
      <p className="mt-1.5">
        Die Anmeldung ist aktiv, sobald die Umgebungsvariablen gesetzt sind:
      </p>
      <ul className="mt-2 space-y-1 font-mono text-xs">
        <li>NEXT_PUBLIC_SUPABASE_URL</li>
        <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
      </ul>
      <p className="mt-2 text-xs text-sky-800/80">
        Siehe README und docs/auth-foundation.md.
      </p>
    </div>
  );
}
