"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { HabitItem } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const defaultChip = "bg-primary-container/40 text-primary";

export function HabitCard({
  habit,
  onToggle,
}: {
  habit: HabitItem;
  onToggle: () => void;
}) {
  const checkboxId = `habit-${habit.id}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass-card flex items-center gap-4 rounded-2xl p-4",
        habit.completed && "opacity-85"
      )}
    >
      <div className="flex shrink-0 items-center">
        <input
          type="checkbox"
          id={checkboxId}
          checked={!!habit.completed}
          onChange={onToggle}
          className="peer sr-only"
          aria-label={`Mark "${habit.title}" complete`}
        />
        <label
          htmlFor={checkboxId}
          className={cn(
            "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 transition-all",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
            habit.completed
              ? "border-primary bg-primary text-white"
              : "border-outline-variant hover:border-primary"
          )}
        >
          {habit.completed && (
            <Icon name="check" className="text-white" aria-hidden />
          )}
        </label>
      </div>

      <div className="min-w-0 flex-1">
        <h3
          className={cn(
            "font-semibold leading-snug text-on-surface",
            habit.completed && "line-through opacity-60"
          )}
        >
          {habit.title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "max-w-full truncate rounded-full px-2 py-0.5 text-xs font-semibold",
              defaultChip
            )}
          >
            {habit.category}
          </span>
          {habit.streak > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-primary">
              <Icon name="local_fire_department" className="text-sm" aria-hidden />
              {habit.streak}d
            </span>
          )}
        </div>
      </div>

      {habit.icon && (
        <Icon
          name={habit.icon}
          className="shrink-0 text-2xl text-primary/50"
          aria-hidden
        />
      )}
    </motion.article>
  );
}
