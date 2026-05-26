"use client";

import { Icon } from "@/components/ui/Icon";
import { HabitItem } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const categoryColors: Record<string, string> = {
  Personal: "bg-violet-100 text-violet-700",
  "Health & Fitness": "bg-emerald-100 text-emerald-700",
  "Study & Learning": "bg-sky-100 text-sky-700",
  "Work & Career": "bg-blue-100 text-blue-700",
  "Wellness & Mindfulness": "bg-purple-100 text-purple-700",
  "Daily Routine": "bg-amber-100 text-amber-700",
};

export function HabitRow({
  habit,
  onToggle,
  onEdit,
  onDelete,
}: {
  habit: HabitItem;
  onToggle: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const iconBg =
    categoryColors[habit.category] ?? "bg-primary-container text-primary";

  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b border-outline-variant/50 py-3 last:border-0",
        habit.completed && "opacity-90"
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          iconBg
        )}
      >
        <Icon name={habit.icon || "check_circle"} size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-semibold text-on-surface",
            habit.completed && "line-through text-on-surface-variant"
          )}
        >
          {habit.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-on-surface-variant">
          <span>{habit.category}</span>
          <span>· Daily</span>
          {habit.streak > 0 && (
            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
              <Icon name="local_fire_department" size={12} />
              {habit.streak} day streak
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {(onEdit || onDelete) && (
          <div className="relative hidden gap-0.5 sm:flex">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="icon-btn !h-8 !w-8"
                aria-label="Edit habit"
              >
                <Icon name="edit" size={14} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="icon-btn !h-8 !w-8 text-error"
                aria-label="Delete habit"
              >
                <Icon name="delete" size={14} />
              </button>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={habit.completed ? "Mark incomplete" : "Mark complete"}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all",
            habit.completed
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-outline-variant bg-white hover:border-primary"
          )}
        >
          {habit.completed && <Icon name="check" size={18} className="text-white" />}
        </button>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="icon-btn !h-8 !w-8 sm:hidden"
            aria-label="More"
          >
            <Icon name="more_vert" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
