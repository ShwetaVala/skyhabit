"use client";

import { TaskItem } from "@/lib/api-client";
import { TaskCard } from "./TaskCard";

export function TaskList({
  tasks,
  onToggle,
  label = "Daily tasks",
}: {
  tasks: TaskItem[];
  onToggle: (id: string, completed: boolean) => void;
  label?: string;
}) {
  return (
    <section aria-label={label}>
      <ul className="m-0 list-none space-y-3 p-0">
        {tasks.map((task) => (
          <li key={task.id} className="m-0 p-0">
            <TaskCard
              task={task}
              onToggle={() => onToggle(task.id, !task.completed)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
