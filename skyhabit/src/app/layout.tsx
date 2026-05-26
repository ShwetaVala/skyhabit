import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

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
  themeColor: "#0a7ea4",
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
    <html lang="en" className={`h-full ${inter.variable}`}>
      <body className="min-h-full font-sans antialiased">{children}</body>
    </html>
  );
}
