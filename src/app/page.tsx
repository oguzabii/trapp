import Link from "next/link";
import { Logo } from "@/components/brand";
import { buttonClasses } from "@/components/ui/button";
import {
  CalendarIcon,
  ChartIcon,
  ChecklistIcon,
  HeartIcon,
  MegaphoneIcon,
  ShieldIcon,
  UserMinusIcon,
  UsersIcon,
} from "@/components/icons";

const FEATURES = [
  {
    Icon: CalendarIcon,
    title: "Termine",
    text: "Trainings, Spiele, Turniere und Lager – alle wissen sofort, wann und wo.",
  },
  {
    Icon: UserMinusIcon,
    title: "Absenzen",
    text: "Abmeldungen privatsphäre-freundlich: Grund als Kategorie, Notiz optional.",
  },
  {
    Icon: ChecklistIcon,
    title: "Anwesenheit",
    text: "Schnelle Trainer-Checkliste mit Status pro Person – in Sekunden erledigt.",
  },
  {
    Icon: MegaphoneIcon,
    title: "Mitteilungen",
    text: "Wichtige Infos zentral an Verein, Team oder Termin statt verstreut im Chat.",
  },
  {
    Icon: HeartIcon,
    title: "Sponsoren",
    text: "Eine saubere Sponsorentafel – lokale Partner sichtbar platziert.",
  },
  {
    Icon: ChartIcon,
    title: "Berichte",
    text: "Anwesenheitsquoten und Auswertungen – ausschliesslich aus echten Daten.",
  },
];

const AUDIENCES = [
  {
    title: "Für Trainer:innen",
    points: [
      "Anwesenheit in Sekunden erfassen",
      "Sehen, wer zu- oder abgesagt hat",
      "Termine und Infos an einem Ort",
    ],
  },
  {
    title: "Für Eltern & Spieler:innen",
    points: [
      "Alle Termine übersichtlich",
      "Schnell ab- oder zusagen",
      "Keine zehn WhatsApp-Gruppen mehr",
    ],
  },
  {
    title: "Für Vereine",
    points: [
      "Mehrere Teams unter einem Dach",
      "Klare Rollen und Mandantentrennung",
      "Dank Sponsoren kostenlos nutzbar",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header className="safe-top sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <Link href="/preview" className={buttonClasses("ghost", "md")}>
              Preview
            </Link>
            <Link href="/app" className={buttonClasses("primary", "md")}>
              App öffnen
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50/70 to-white" />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 ring-1 ring-inset ring-brand-600/20">
                Die Team-App für Sportvereine
              </span>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Schluss mit WhatsApp-Chaos im Verein.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
                TRAPP organisiert Termine, Absenzen, Anwesenheit und Sponsoren –
                einfach, mobil und an einem Ort. Für Schweizer Sportvereine.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/app"
                  className={buttonClasses("primary", "lg", "w-full sm:w-auto")}
                >
                  Jetzt starten
                </Link>
                <Link
                  href="/preview"
                  className={buttonClasses(
                    "secondary",
                    "lg",
                    "w-full sm:w-auto",
                  )}
                >
                  Live Preview ansehen
                </Link>
                <Link
                  href="#features"
                  className={buttonClasses("subtle", "lg", "w-full sm:w-auto")}
                >
                  Funktionen ansehen
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
                <span>Mobile-first PWA</span>
                <span aria-hidden>·</span>
                <span>Datenschutz-freundlich</span>
                <span aria-hidden>·</span>
                <span>Dank Sponsoren kostenlos</span>
              </div>
            </div>
          </div>
        </section>

        {/* Problem */}
        <section className="border-y border-slate-100 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="grid items-center gap-8 lg:grid-cols-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Vereinsorganisation ist heute verstreut
                </h2>
                <p className="mt-4 text-slate-600">
                  Termine in der einen Gruppe, Absenzen in der anderen, Infos
                  gehen unter. Niemand weiss verlässlich, wer am Samstag dabei
                  ist. Trainer:innen verlieren Zeit, Eltern den Überblick.
                </p>
              </div>
              <ul className="space-y-3">
                {[
                  "Wichtige Nachrichten verschwinden im Chat-Verlauf",
                  "Ab- und Zusagen sind nicht nachvollziehbar",
                  "Anwesenheit wird auf Papier oder gar nicht erfasst",
                  "Sponsoren werden nirgends sauber sichtbar gemacht",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl bg-white p-4 text-sm text-slate-700 ring-1 ring-slate-100"
                  >
                    <span className="mt-0.5 text-brand-600">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Alles für den Vereinsalltag
              </h2>
              <p className="mt-3 text-slate-600">
                Eine App statt fünf Tools. Klar, schnell und auf dem Handy
                gemacht.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Audiences */}
        <section className="border-y border-slate-100 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="grid gap-4 lg:grid-cols-3">
              {AUDIENCES.map((aud) => (
                <div
                  key={aud.title}
                  className="rounded-2xl bg-white p-6 ring-1 ring-slate-100"
                >
                  <h3 className="font-semibold text-slate-900">{aud.title}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {aud.points.map((p) => (
                      <li
                        key={p}
                        className="flex items-start gap-2.5 text-sm text-slate-600"
                      >
                        <span className="mt-0.5 text-brand-600">✓</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sponsor model */}
        <section>
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center sm:px-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white">
                <HeartIcon className="h-6 w-6" />
              </div>
              <h2 className="mx-auto mt-5 max-w-2xl text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Kostenlos für Vereine – getragen von lokalen Sponsoren
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-slate-300">
                TRAPP finanziert sich über eine faire, übersichtliche
                Sponsorentafel. Lokale Partner – Physio, Garage, Restaurant,
                Versicherung – unterstützen den Verein und werden sichtbar. Kein
                Abo-Druck für Vereine.
              </p>
              <div className="mt-8">
                <Link href="/app" className={buttonClasses("primary", "lg")}>
                  Verein einrichten
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-slate-100 bg-brand-50/50">
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
            <ShieldIcon className="mx-auto h-8 w-8 text-brand-600" />
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Bereit, den Verein zu ordnen?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              Starte mit deinem Verein, lege Teams an und plane den ersten
              Termin – in wenigen Minuten.
            </p>
            <div className="mt-7">
              <Link href="/app" className={buttonClasses("primary", "lg")}>
                App öffnen
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <UsersIcon className="h-4 w-4" />
            TRAPP — Die Team-App für Sportvereine
          </div>
          <p className="text-sm text-slate-400">
            Made for Swiss Vereine · Foundation
          </p>
        </div>
      </footer>
    </div>
  );
}
