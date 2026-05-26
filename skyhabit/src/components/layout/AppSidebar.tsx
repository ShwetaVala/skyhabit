"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/today", label: "Today", icon: "today" },
  { href: "/habits", label: "Habits", icon: "check_circle" },
  { href: "/planner", label: "Planner", icon: "calendar_month" },
  { href: "/routines", label: "Routines", icon: "routines" },
  { href: "/wellness", label: "Wellness", icon: "spa" },
  { href: "/analytics", label: "Stats", icon: "leaderboard" },
  { href: "/profile", label: "Profile", icon: "person" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const initial = user?.name?.[0]?.toUpperCase() ?? "S";

  return (
    <aside
      className="glass-header sticky top-0 hidden h-dvh w-[var(--sidebar-w)] shrink-0 flex-col border-r border-outline-variant lg:flex"
      aria-label="Sidebar"
    >
      <div className="flex h-14 items-center gap-2.5 px-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl sky-gradient-bg shadow-sm">
          <Icon name="cloud" size={18} className="text-white" />
        </div>
        <span className="text-base font-bold tracking-tight sky-gradient-text">
          SkyHabit
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-2">
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              )}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-primary/10"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon
                name={item.icon}
                filled={active}
                size={20}
                className={cn("relative z-10", active && "text-primary")}
              />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 p-3">
        <Link
          href="/pro"
          className="pro-gradient-bg block rounded-xl p-4 text-white shadow-md transition-transform hover:scale-[1.01]"
        >
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
            <Icon name="crown" size={18} className="text-white" />
          </div>
          <p className="text-sm font-bold">Upgrade to Pro</p>
          <p className="mt-0.5 text-[11px] text-white/85">
            Unlock AI insights & unlimited habits
          </p>
          <span className="mt-3 inline-block rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-primary-dark">
            Upgrade Now
          </span>
        </Link>

        <Link
          href="/profile"
          className="ui-card flex items-center gap-3 !p-2.5 transition-shadow hover:shadow-md"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sky-gradient-bg text-xs font-bold text-white">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.name ?? "Account"}</p>
            <p className="truncate text-[11px] text-on-surface-variant">
              {user?.email}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
