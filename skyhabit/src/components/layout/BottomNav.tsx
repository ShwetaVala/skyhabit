"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/today", label: "Today", icon: "today" },
  { href: "/habits", label: "Add", icon: "add", fab: true },
  { href: "/analytics", label: "Stats", icon: "leaderboard" },
  { href: "/profile", label: "Profile", icon: "person" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden"
      aria-label="Main navigation"
    >
      <div className="mx-auto max-w-lg px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        <div className="glass-nav flex items-end justify-around rounded-2xl px-2 py-2">
          {tabs.map((tab) => {
            if (tab.fab) {
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className="-mt-6 flex flex-col items-center"
                  aria-label="Add habit"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full sky-gradient-bg text-white shadow-lg">
                    <Icon name="add" size={28} className="text-white" />
                  </span>
                </Link>
              );
            }
            const active =
              pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5",
                  active ? "text-primary" : "text-on-surface-variant"
                )}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <motion.div
                    layoutId="nav-pill-mobile"
                    className="absolute inset-x-0.5 inset-y-0 rounded-xl bg-primary/10"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon
                  name={tab.icon}
                  filled={active}
                  size={22}
                  className={cn("relative z-10", active && "text-primary")}
                />
                <span
                  className={cn(
                    "relative z-10 text-[10px] font-semibold",
                    active && "text-primary"
                  )}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
