"use client";

import { cn } from "@/lib/utils";
import { CategoryItem } from "@/lib/api-client";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export function CategoryChips({
  categories,
  active,
  onChange,
  loading,
}: {
  categories: CategoryItem[];
  active: string;
  onChange: (cat: string) => void;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="mb-4 flex gap-2">
        <div className="skeleton h-8 w-16 rounded-full" />
        <div className="skeleton h-8 w-20 rounded-full" />
        <div className="skeleton h-8 w-24 rounded-full" />
      </div>
    );
  }

  const names = ["all", ...categories.map((c) => c.name)];

  return (
    <div
      className="mb-4 flex gap-2 overflow-x-auto pb-1"
      role="tablist"
      aria-label="Filter by category"
    >
      {names.map((cat) => (
        <button
          key={cat}
          type="button"
          role="tab"
          aria-selected={active === cat}
          onClick={() => onChange(cat)}
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-all",
            active === cat
              ? "bg-primary text-white shadow-md shadow-primary/20"
              : "glass-card text-on-surface-variant hover:bg-white/80"
          )}
        >
          {cat === "all" ? "All" : cat}
        </button>
      ))}
    </div>
  );
}
