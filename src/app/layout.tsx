import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://egna.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Egna (እኛ) — Ethiopia Accountability, Learning & Community Platform",
    template: "%s | Egna (እኛ)",
  },
  description:
    "Connect with peers, track daily habit routines with low-bandwidth proof check-ins, join 5–8 person Ethiopian micro-squads, and back verified local creator launches.",
  keywords: [
    "Egna",
    "Ethiopia",
    "Accountability",
    "Community",
    "Habits",
    "Programming Ethiopia",
    "Fitness Ethiopia",
    "Addis Ababa Tech",
    "Egna Launches",
  ],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Egna (እኛ)",
    title: "Egna (እኛ) — Ethiopia Accountability, Learning & Community Platform",
    description:
      "Daily accountability routines, local 5–8 person micro-squads, offline-first check-ins, and verified creator launches built for Ethiopia.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Egna (እኛ) — Ethiopia Accountability & Creator Launches",
    description:
      "Build consistent habits with Ethiopian micro-squads and discover verified local creator launches.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark font-sans antialiased">
      <body className="dark">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
