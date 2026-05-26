"use client";

import { cn } from "@/lib/utils";

export function FilterTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="filter-tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "filter-tab",
            active === tab.id && "filter-tab-active"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
