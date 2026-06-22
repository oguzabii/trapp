import type { Metadata, Viewport } from "next";
import "./globals.css";

const APP_NAME = "TRAPP";
const APP_DESCRIPTION =
  "Die Team-App für Sportvereine. Termine, Absenzen, Anwesenheit und Sponsoren einfach organisiert – Schluss mit WhatsApp-Chaos im Verein.";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: "TRAPP — Die Team-App für Sportvereine",
    template: "%s · TRAPP",
  },
  description: APP_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    title: "TRAPP — Die Team-App für Sportvereine",
    description: APP_DESCRIPTION,
    siteName: APP_NAME,
    locale: "de_CH",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#4f46e5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de-CH" className="h-full antialiased">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
