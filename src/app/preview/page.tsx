import type { Metadata } from "next";
import { PreviewShell } from "@/components/preview/preview-shell";

export const metadata: Metadata = {
  title: "Preview-Modus",
  description:
    "Visuelle Vorschau der TRAPP-App – ohne Supabase-Verbindung und ohne echte Daten.",
  // Temporary visual preview — keep it out of search indexes.
  robots: { index: false, follow: false },
};

// Fully static: no auth, no database, no Supabase required.
export default function PreviewPage() {
  return <PreviewShell />;
}
