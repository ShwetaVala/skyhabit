"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", label: "Home", icon: "grid_view" },
  { href: "/habits", label: "Habits", icon: "check_circle" },
  { href: "/wellness", label: "Wellness", icon: "spa" },
  { href: "/planner", label: "Planner", icon: "calendar_month" },
  { href: "/analytics", label: "Stats", icon: "leaderboard" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="glass-card fixed bottom-0 left-0 right-0 z-40 mx-3 mb-3 flex items-center justify-around rounded-2xl px-2 py-2"
      aria-label="Main navigation"
    >
      {tabs.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 transition-all",
              active ? "text-primary" : "text-on-surface-variant"
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon
              name={tab.icon}
              filled={active}
              className={cn("text-xl", active && "text-primary")}
            />
            <span className="text-[10px] font-semibold">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
