"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { PageToolbar } from "@/components/design/PageToolbar";
import { api } from "@/lib/api-client";
import { Icon } from "@/components/ui/Icon";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function AppHeader() {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const initial = user?.name?.[0]?.toUpperCase() ?? "?";
  const [unread, setUnread] = useState(0);

  const isDashboard = pathname === "/dashboard";

  useEffect(() => {
    api
      .getNotifications()
      .then((r) => setUnread(r.unreadCount))
      .catch(() => {});
  }, []);

  if (isDashboard) {
    return (
      <header className="glass-header sticky top-0 z-40 lg:static">
        <div className="page-container !py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-display">
                {getGreeting()}, Hello, {firstName}{" "}
                <span aria-hidden>👋</span>
              </h1>
              <p className="text-subtitle mt-0.5">
                You&apos;re doing great today. Keep building your streak.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <PageToolbar unread={unread} />
              <Link
                href="/profile"
                className="flex h-9 w-9 items-center justify-center rounded-xl sky-gradient-bg text-xs font-bold text-white shadow-sm lg:hidden"
                aria-label="Profile"
              >
                {initial}
              </Link>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="glass-header sticky top-0 z-40 lg:hidden">
      <div className="flex h-12 items-center justify-between gap-3 px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg sky-gradient-bg">
            <Icon name="cloud" size={16} className="text-white" />
          </div>
          <span className="text-sm font-bold sky-gradient-text">SkyHabit</span>
        </Link>
        <PageToolbar unread={unread} />
      </div>
    </header>
  );
}
