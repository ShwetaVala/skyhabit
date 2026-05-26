"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Icon } from "@/components/ui/Icon";

export function PageToolbar({
  unread = 0,
}: {
  unread?: number;
}) {
  const today = format(new Date(), "EEE, d MMM yyyy");

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" className="icon-btn" aria-label="Search">
        <Icon name="search" size={18} />
      </button>
      <Link href="/profile" className="icon-btn relative" aria-label="Notifications">
        <Icon name="notifications" size={18} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>
      <div className="hidden items-center gap-1.5 rounded-xl border border-outline-variant bg-surface-elevated px-3 py-2 text-xs font-medium text-on-surface-variant sm:flex">
        <Icon name="calendar_month" size={16} className="text-primary" />
        {today}
      </div>
    </div>
  );
}
