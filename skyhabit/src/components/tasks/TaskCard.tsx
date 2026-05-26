"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { TaskItem } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const priorityColors = {
  high: "border-l-red-400",
  medium: "border-l-amber-400",
  low: "border-l-primary-light",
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
        "surface-card flex items-center gap-3 border-l-[3px] p-3",
        priorityColors[task.priority as keyof typeof priorityColors] ??
          "border-l-primary-light"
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
            "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-colors",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
            task.completed
              ? "border-primary bg-primary"
              : "border-outline-variant bg-white hover:border-primary"
          )}
        >
          {task.completed && (
            <Icon name="check" size={16} className="text-white" />
          )}
        </label>
      </div>

      <div className="min-w-0 flex-1">
        <h3
          className={cn(
            "truncate text-sm font-semibold text-on-surface",
            task.completed && "line-through text-on-surface-variant"
          )}
        >
          {task.title}
        </h3>
        <p className="truncate text-[11px] text-on-surface-variant">
          {task.category}
          {task.dueDate ? ` · ${task.dueDate}` : ""}
        </p>
      </div>
    </motion.article>
  );
}
