"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { BottomNav } from "./BottomNav";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { UNAUTHORIZED_EVENT, api } from "@/lib/api-client";
import { useAppStore } from "@/store/useAppStore";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, fetchMe, clearSession } = useAppStore();

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  useEffect(() => {
    async function checkOnboarding() {
      if (!user || pathname === "/onboarding") return;
      try {
        const status = await api.getOnboardingStatus();
        if (!status.onboardingCompleted) {
          router.replace("/onboarding");
        }
      } catch {
        /* ignore */
      }
    }
    checkOnboarding();
  }, [user, pathname, router]);

  useEffect(() => {
    function onUnauthorized() {
      clearSession();
      toast.error("Session expired. Please sign in again.");
      router.replace("/login?session=expired");
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [clearSession, router]);

  return (
    <div className="app-shell">
      <AppSidebar />
      <div className="app-main">
        <AppHeader />
        <main className="flex-1 pb-[calc(var(--nav-h)+1rem)] lg:pb-8">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
        <BottomNav />
      </div>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2800,
          style: {
            background: "#fff",
            border: "1px solid rgba(197, 211, 220, 0.6)",
            borderRadius: "12px",
            padding: "10px 14px",
            boxShadow: "var(--shadow-md)",
            color: "#0f1720",
            fontSize: "0.875rem",
            fontWeight: 500,
          },
        }}
      />
    </div>
  );
}
