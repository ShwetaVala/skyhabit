import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SkyHabit — Habit & Productivity Tracker",
    template: "%s | SkyHabit",
  },
  description:
    "A calm, sky-blue habit tracker and productivity platform. Build custom routines for study, work, wellness, fitness, and daily life.",
  keywords: [
    "habit tracker",
    "productivity",
    "planner",
    "wellness",
    "streaks",
  ],
  authors: [{ name: "SkyHabit" }],
  openGraph: {
    title: "SkyHabit",
    description: "Modern habit tracking for any lifestyle",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#006686",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
