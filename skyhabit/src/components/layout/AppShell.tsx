"use client";

import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAppStore } from "@/store/useAppStore";

export function AppShell({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const fetchMe = useAppStore((s) => s.fetchMe);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <div className="flex min-h-dvh flex-col pb-28">
      <AppHeader title={title} />
      <main className="mx-auto mt-20 w-full max-w-2xl flex-1 px-5">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <BottomNav />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: "rgba(255,255,255,0.95)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.4)",
            color: "#191c1e",
          },
        }}
      />
    </div>
  );
}
