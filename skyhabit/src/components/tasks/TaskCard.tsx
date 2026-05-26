"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { TaskItem } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const priorityColors = {
  high: "border-l-red-400",
  medium: "border-l-amber-400",
  low: "border-l-primary-container",
};

export function TaskCard({
  task,
  onToggle,
}: {
  task: TaskItem;
  onToggle: () => void;
}) {
  const checkboxId = `task-${task.id}`;

  return (
    <motion.article
      layout
      className={cn(
        "glass-card flex min-h-[4.5rem] items-center gap-3 rounded-2xl border-l-4 p-4",
        priorityColors[task.priority as keyof typeof priorityColors] ??
          "border-l-primary-container"
      )}
    >
      <div className="flex shrink-0 items-center">
        <input
          type="checkbox"
          id={checkboxId}
          checked={task.completed}
          onChange={onToggle}
          className="peer sr-only"
          aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
        />
        <label
          htmlFor={checkboxId}
          className={cn(
            "flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 transition-colors",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
            task.completed
              ? "border-primary bg-primary"
              : "border-outline-variant hover:border-primary"
          )}
        >
          {task.completed && (
            <Icon name="check" className="text-base text-white" aria-hidden />
          )}
        </label>
      </div>

      <div className="min-w-0 flex-1 overflow-hidden">
        <h3
          className={cn(
            "truncate text-base font-semibold leading-snug text-on-surface",
            task.completed && "line-through opacity-50"
          )}
        >
          {task.title}
        </h3>
        <p className="mt-0.5 truncate text-xs text-on-surface-variant">
          {task.category}
          {task.dueDate ? ` · Due ${task.dueDate}` : ""}
        </p>
      </div>
    </motion.article>
  );
}
