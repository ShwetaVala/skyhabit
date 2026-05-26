"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useAppStore } from "@/store/useAppStore";

export function AppHeader({ title }: { title?: string }) {
  const user = useAppStore((s) => s.user);
  const displayName = user?.name?.split(" ")[0] ?? "there";

  return (
    <header className="glass-header fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Link href="/profile" className="shrink-0">
          <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-primary-container">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary-container text-sm font-bold text-primary">
                {user?.name?.[0]?.toUpperCase() ?? "?"}
              </div>
            )}
          </div>
        </Link>
        <h1 className="truncate text-lg font-bold text-primary">
          {title ?? `Hello, ${displayName}`}
        </h1>
      </div>
      <Link
        href="/profile"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-primary/10"
        aria-label="Notifications and profile"
      >
        <Icon name="notifications" className="text-primary" />
      </Link>
    </header>
  );
}
